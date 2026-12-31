// Worker threads for walking cards over recorded prices (two at a time, 5 seconds a run). A thread that runs over its time is ended and
// replaced; the requests that wait are answered in order and refused when too many wait. Every thread keeps all prices in memory
// (about 250 MB), so with `idleMs` a thread only begins when a question finds none free, and ends when nobody asked it for so long.
import { Worker } from 'node:worker_threads';
import type { Answer, Ask } from './worker.ts';
import type { Job } from './jobs.ts';
import type { LiveRead } from './live.ts';
import type { Activity, Habits, MarketSymbol } from '../../packages/strategy-engine/index.ts';

export type PoolError = 'busy' | 'too_slow' | 'no_data' | 'failed' | 'closed';
export class PoolFailure extends Error {
  override readonly name = 'PoolFailure';
  readonly reason: PoolError;
  readonly symbols: readonly MarketSymbol[];
  constructor(reason: PoolError, detail: string, symbols: readonly MarketSymbol[] = []) { super(detail); this.reason = reason; this.symbols = symbols; }
}
export interface PoolOptions { readonly dir: URL; readonly threads?: number; readonly runMs?: number; readonly loadMs?: number; readonly waiting?: number; readonly script?: URL; readonly idleMs?: number; /** How many threads there are now, each time that changes. */ readonly onThreads?: (count: number) => void }
export interface Pool {
  activity(job: Omit<Extract<Job, { kind: 'activity' }>, 'kind'>): Promise<Activity>;
  habits(job: Omit<Extract<Job, { kind: 'habits' }>, 'kind'>): Promise<Habits>;
  live(job: Omit<Extract<Job, { kind: 'live' }>, 'kind'>): Promise<readonly (LiveRead | null)[]>;
  /** Reads the files again in every thread, each when it is free. */
  reload(): void;
  close(): Promise<void>;
}
interface Task { readonly job: Job; readonly limit: number; readonly resolve: (x: unknown) => void; readonly reject: (err: PoolFailure) => void }
interface Thread { worker: Worker | null; busy: boolean; stale: boolean; askedAt: number; rest?: NodeJS.Timeout }

export function createPool(options: PoolOptions): Pool {
  const { dir, threads: count = 2, runMs = 5_000, loadMs = 60_000, waiting = 20, script = new URL('./worker.ts', import.meta.url), idleMs, onThreads } = options;
  const queue: Task[] = [], threads: Thread[] = [];
  let closed = false, nextId = 1;

  const tell = () => onThreads?.(threads.filter((t) => t.worker).length);
  const start = (thread: Thread): void => {
    const worker = new Worker(script, { workerData: { dir: dir.href }, env: {}, resourceLimits: { maxOldGenerationSizeMb: 1_024 } });
    // The next question's listeners tell the caller; a crash between questions only needs a new thread.
    worker.on('error', () => undefined);
    Object.assign(thread, { worker, stale: true });
  };
  /** One question to one thread. Whatever ends it early also replaces the thread. */
  const ask = (thread: Thread, job: Ask['job'], limit: number): Promise<Answer> => new Promise((resolve) => {
    const worker = thread.worker!, id = nextId++;
    let over = false;
    const end = (answer: Answer, replace: boolean) => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      worker.off('message', onMessage); worker.off('error', onError); worker.off('exit', onExit);
      if (replace && !closed) { void worker.terminate(); start(thread); }
      resolve(answer);
    };
    const onMessage = (x: Answer) => { if (x.id === id) end(x, false); };
    const onError = (err: Error) => end({ id, ok: false, error: 'failed', detail: err.message }, true);
    const onExit = () => end({ id, ok: false, error: 'failed', detail: 'the thread ended' }, true);
    const timer = setTimeout(() => end({ id, ok: false, error: 'failed', detail: 'too slow' }, true), limit);
    worker.on('message', onMessage); worker.on('error', onError); worker.on('exit', onExit);
    worker.postMessage({ id, job } satisfies Ask);
  });
  /** Ends a thread that nobody asked for `idleMs`. New prices do not count as a question. */
  const rest = (thread: Thread): void => {
    clearTimeout(thread.rest);
    if (idleMs === undefined || closed) return;
    thread.rest = setTimeout(() => {
      const { worker } = thread;
      // One that is busy comes back here when it is done.
      if (thread.busy || !worker) return;
      thread.worker = null;
      void worker.terminate();
      tell();
    }, Math.max(0, thread.askedAt + idleMs - Date.now()));
    thread.rest.unref();
  };
  const work = async (thread: Thread): Promise<void> => {
    if (thread.busy || closed) return;
    thread.busy = true;
    if (!thread.worker) { start(thread); thread.askedAt = Date.now(); tell(); }
    try {
      while (!closed) {
        if (thread.stale) {
          thread.stale = false;
          const loaded = await ask(thread, { kind: 'load' }, loadMs);
          if (!loaded.ok) {
            // One request pays for it; the next one tries to load again.
            thread.stale = true;
            const unlucky = queue.shift();
            if (!unlucky) break;
            unlucky.reject(new PoolFailure('failed', loaded.detail));
            continue;
          }
          // Told to read again while it was reading: what it has may be old.
          if (thread.stale) continue;
        }
        const task = queue.shift();
        if (!task) break;
        const answer = await ask(thread, task.job, task.limit);
        thread.askedAt = Date.now();
        if (answer.ok) task.resolve(answer.result);
        else task.reject(new PoolFailure(answer.error === 'no_data' ? 'no_data' : answer.detail === 'too slow' ? 'too_slow' : 'failed', answer.detail, answer.symbols));
      }
    } finally { thread.busy = false; rest(thread); }
  };
  const add = (job: Job, limit: number): Promise<unknown> => new Promise((resolve, reject) => {
    if (closed) return reject(new PoolFailure('closed', 'the service is stopping'));
    if (queue.length >= waiting) return reject(new PoolFailure('busy', 'too many runs are waiting'));
    queue.push({ job, limit, resolve, reject });
    // The busy ones look into the queue themselves. One that has the prices already comes before one that has to begin.
    const free = threads.filter((t) => !t.busy), next = free.find((t) => t.worker) ?? free[0];
    if (next) void work(next);
  });

  for (let i = 0; i < count; i++) threads.push({ worker: null, busy: false, stale: true, askedAt: 0 });
  if (idleMs === undefined) for (const t of threads) void work(t);
  return {
    activity: (job) => add({ kind: 'activity', ...job }, runMs) as Promise<Activity>,
    habits: (job) => add({ kind: 'habits', ...job }, runMs) as Promise<Habits>,
    live: (job) => add({ kind: 'live', ...job }, runMs * job.specs.length) as Promise<readonly (LiveRead | null)[]>,
    reload() { for (const t of threads) if (t.worker) { t.stale = true; void work(t); } },
    async close() {
      closed = true;
      for (const t of queue.splice(0)) t.reject(new PoolFailure('closed', 'the service is stopping'));
      for (const t of threads) clearTimeout(t.rest);
      await Promise.all(threads.map((t) => t.worker?.terminate()));
    },
  };
}
