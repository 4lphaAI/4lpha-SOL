// Stands in for src/lab/worker.ts: the card's name says how to behave.
import { parentPort, threadId } from 'node:worker_threads';

let loads = 0;
parentPort.on('message', ({ id, job }) => {
  if (job.kind === 'load') { loads++; parentPort.postMessage({ id, ok: true, result: null }); return; }
  const name = job.spec.name;
  if (name === 'hang') for (;;);
  if (name === 'crash') throw new Error('boom');
  if (name === 'exit') process.exit(3);
  const done = () => parentPort.postMessage({ id, ok: true, result: { threadId, loads, name } });
  if (name === 'slow') setTimeout(done, 150); else done();
});
