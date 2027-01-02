// What both stores promise: the one in memory, and the one in Postgres when TEST_LAB_DATABASE_URL names a disposable
// database.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import type { Spec, Trade } from '../../packages/strategy-engine/index.ts';
import pg from 'pg';
import { candidates, COINS, foldName, parseSpec, publicName, TEMPLATES } from '../../packages/strategy-engine/index.ts';
import { anyNickname, FULL_NAMES, HANDLES, NUMBERS } from '../../src/lab/nicknames.ts';
import { createPostgresLabStore } from '../../src/lab/store-postgres.ts';
import { createMemoryStore, isLive, LIMITS, newDoc, shownName, StoreRefused, strideOf, type Change, type LabStore, type Run } from '../../src/lab/store.ts';
import { card } from '../strategy-engine/support.ts';

const T = Date.UTC(2026, 5, 1), url = process.env.TEST_LAB_DATABASE_URL;
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
/** A new made-up owner for every test, so that they can share a database. */
const owner = () => Array.from({ length: 43 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
const save = (store: LabStore, who: string, spec: Spec = card(), more: Partial<Parameters<LabStore['save']>[0]> = {}) =>
  store.save({ owner: who, ref: 'chat:c1', strategy: null, version: 1, name: spec.name, spec, card: { a: [1, 'x'] }, private: null, at: T, ...more });
const refused = (reason: string) => (err: unknown) => err instanceof StoreRefused && err.reason === reason;
const trade = (n: number): Trade => ({ symbol: 'BTC', side: 'long', openedAt: T + n, closedAt: T + n + 1, entry: 0.1 + 0.2, exit: 1e-7, valueUsd: 1, margin: 1, pnl: -n - 0.5, fees: 0, slippage: 0, funding: 0, reason: 'stop' });
const change = (run: Run, more: Partial<Change> = {}): Change => ({ id: run.id, rev: run.rev, doc: run.doc, note: null, trades: [], equity: [], skips: [], events: [], ended: null, ...more });

function contract(name: string, create: () => Promise<LabStore>, skip: string | false) {
  describe(`lab store: ${name}`, { skip }, () => {
    let store: LabStore;
    it('opens', async () => { store = await create(); });
    it('adds versions to the strategy of a card, and finds the same one again', async () => {
      const me = owner(), first = await save(store, me), again = await save(store, me);
      assert.deepEqual(again, first); assert.equal(first.version, 1);
      const other = card({ timeframe: '1h' });
      assert.deepEqual(await save(store, me, other, { version: 5 }), { strategy: first.strategy, version: 5 }, 'the number the chat shows');
      assert.deepEqual(await save(store, me, card({ timeframe: '4h' }), { version: 2 }), { strategy: first.strategy, version: 6 }, 'never a number that was used');
      assert.equal((await save(store, me, { ...card(), name: 'Renamed' }, { version: 7 })).version, 7);
      const [s, ...rest] = await store.strategies(me);
      assert.deepEqual([rest.length, s!.name, s!.versions.map((v) => v.version)], [0, 'Renamed', [7, 6, 5, 1]]);
      assert.equal((await save(store, me, card(), { version: 8 })).version, 8, 'back to the first rules is a new version, never a lower number'); assert.equal((await save(store, me)).version, 1);
      assert.deepEqual([s!.versions.at(-1)!.spec, s!.versions.at(-1)!.card, s!.versions.at(-1)!.createdAt], [card(), { a: [1, 'x'] }, T]);
    });
    it('makes one strategy of two saves at the same moment', async () => {
      const me = owner(), got = await Promise.all([save(store, me), save(store, me), save(store, me)]);
      assert.equal(new Set(got.map((x) => x.strategy)).size, 1); assert.equal((await store.strategies(me))[0]!.versions.length, 1);
    });
    it('thins the accounts of several runs out at once, with the first and the last point', async () => {
      const me = owner(), a = await store.start(me, (await save(store, me)).strategy, T), b = await store.start(me, (await save(store, me, card({ timeframe: '4h' }), { ref: 'chat:c2' })).strategy, T), points = (n: number) => Array.from({ length: n }, (_, i) => ({ at: T + i * 1_000, usd: 1_000 + i, low: 1_000 }));
      assert.equal(await store.commit(change(a.run, { equity: points(100) })), true); assert.equal(await store.commit(change(b.run, { equity: points(3) })), true);
      const got = await store.trends([a.run.id, b.run.id, 'r_none'], 24), long = got.get(a.run.id)!;
      assert.ok(long.length <= 24 && long.length > 15, String(long.length)); assert.deepEqual([long[0], long.at(-1), long.every((x, i) => i === 0 || x > long[i - 1]!)], [1_000, 1_099, true]);
      assert.deepEqual([got.get(b.run.id), got.get('r_none')], [[1_000, 1_001, 1_002], []]); assert.equal((await store.trends([], 24)).size, 0);
      for (let n = 1; n < 400; n++) assert.ok(points(n).filter((_, i) => i % strideOf(n, 24) === 0 || i === n - 1).length <= 24, String(n));
    });
    it('shows nobody the work of another', async () => {
      const me = owner(), you = owner(), { strategy } = await save(store, me), { run } = await store.start(me, strategy, T);
      assert.deepEqual([await store.strategies(you), await store.runs(you), await store.run(you, run.id), await store.remove(you, strategy), await store.setPrivate(you, strategy, true)], [[], [], null, false, false]);
      await assert.rejects(store.start(you, strategy, T), refused('not_found'));
      const mine = await save(store, you, card(), { strategy });
      assert.notEqual(mine.strategy, strategy, 'the id of a stranger is no way into a strategy');
      assert.equal((await store.strategies(me))[0]!.versions.length, 1);
    });
    it('starts a strategy once, by its newest rules, ten for one owner', async () => {
      const me = owner(), first = await save(store, me); await save(store, me, card({ timeframe: '4h' }), { version: 2 });
      const got = await Promise.all([1, 2, 3].map(() => store.start(me, first.strategy, T)));
      assert.equal(new Set(got.map((x) => x.run.id)).size, 1); assert.equal(got.filter((x) => x.fresh).length, 1); assert.deepEqual([got[0]!.run.version, got[0]!.run.newest, got[0]!.run.spec.timeframe], [2, 2, '4h']);
      const more: string[] = [];
      assert.equal(LIMITS.runsPerOwner, 10); for (let i = 0; i <= LIMITS.runsPerOwner; i++) more.push((await save(store, me, card({ exit: { unit: 'price', takeProfit: i + 1 } }), { ref: `chat:m${i}` })).strategy);
      const tried = await Promise.allSettled(more.map((x) => store.start(me, x, T)));
      assert.equal(tried.filter((x) => x.status === 'fulfilled').length, LIMITS.runsPerOwner - 1);
      assert.ok(tried.every((x) => x.status === 'fulfilled' || refused('too_many_runs')(x.reason)));
      await assert.rejects(store.start(me, 's_none', T), refused('not_found'));
    });
    it('is over when it has ended: its strategy is neither changed nor started again', async () => {
      const me = owner(), { strategy } = await save(store, me), { run } = await store.start(me, strategy, T); assert.equal(await store.commit(change(run, { doc: { ...run.doc, equity: 770, state: { ...run.doc.state, ended: { reason: 'drawdown_stop', at: T + 9 } } }, ended: { reason: 'drawdown_stop', at: T + 9 } })), true);
      await assert.rejects(store.start(me, strategy, T + 50), refused('ended')); await assert.rejects(save(store, me, card({ timeframe: '4h' }), { strategy, version: 2 }), refused('ended')); await assert.rejects(save(store, me, card({ timeframe: '4h' }), { version: 2 }), refused('ended'), 'nor by the card it came from');
      assert.deepEqual([(await store.run(me, run.id))!.status, (await store.strategies(me))[0]!.versions.length], ['ended', 1]); const next = await save(store, me, card(), { ref: 'chat:c1:1' }), again = await store.start(me, next.strategy, T + 60); assert.deepEqual([again.fresh, again.run.doc.equity, again.run.id === run.id], [true, 1_000, false]);
    });
    it('is not changed by somebody who has not seen its newest rules', async () => {
      const me = owner(), { strategy } = await save(store, me), next = (timeframe: '1h' | '4h', version: number, after: number | null, more: object = {}) => save(store, me, card({ timeframe }), { strategy, version, after, ...more }); await next('1h', 2, 1);
      await assert.rejects(next('4h', 2, 1, { private: true }), refused('changed')); assert.deepEqual([(await store.strategies(me))[0]!.versions.length, (await store.strategies(me))[0]!.private], [2, false], 'nothing is left of a refusal');
      assert.deepEqual([await next('1h', 2, 1), await next('4h', 3, 2), await next('1h', 4, null)], [{ strategy, version: 2 }, { strategy, version: 3 }, { strategy, version: 4 }], 'the same rules again are no change');
      await assert.rejects(save(store, me, card(), { strategy, version: 1, after: 1 }), refused('changed'), 'an old card with the rules it always had');
      const got = await Promise.allSettled([1, 2].map((n) => save(store, me, card({ exit: { unit: 'price', takeProfit: n } }), { strategy, version: 5, after: 4 }))); assert.deepEqual(got.map((x) => x.status).sort(), ['fulfilled', 'rejected'], 'of two at once one lands');
    });
    it('changes the rules of a run in one write, and says which ones are the newest', async () => {
      const me = owner(), { strategy } = await save(store, me), { run } = await store.start(me, strategy, T); await save(store, me, card({ timeframe: '4h' }), { version: 2 });
      const row = async () => (await store.running()).find((r) => r.id === run.id)!; assert.deepEqual([(await row()).newest, (await store.run(me, run.id))!.version, (await store.run(me, run.id))!.spec.timeframe], [2, 1, '15m']);
      assert.deepEqual([(await store.rules(strategy, 2))?.timeframe, await store.rules(strategy, 3), await store.rules('s_none', 1)], ['4h', null, null]);
      assert.equal(await store.commit(change(run, { version: 2 })), true); const now = (await store.run(me, run.id))!; assert.deepEqual([now.version, now.spec.timeframe, now.rev], [2, '4h', 1]);
    });
    it('writes a change whole, once, and only at the revision it was made from', async () => {
      const me = owner(), { strategy } = await save(store, me), { run } = await store.start(me, strategy, T), skip = { symbol: 'BTC' as const, side: 'long' as const, reason: 'slots' as const, from: T, to: T, bars: 1 };
      const doc = { ...run.doc, bar: 5, trades: 2 }, one = change(run, { doc, note: { kind: 'held', since: T }, trades: [{ n: 0, trade: trade(0) }, { n: 1, trade: trade(1) }], equity: [{ at: T, usd: 1_000.123456789, low: 1 }], skips: [{ n: 0, row: skip }], events: [{ n: 0, event: { at: T, kind: 'held' } }] });
      assert.equal(await store.commit(one), true);
      assert.equal(await store.commit(one), false, 'the same change again finds another revision');
      const now = (await store.run(me, run.id))!;
      assert.deepEqual([now.rev, now.doc, now.note], [1, doc, { kind: 'held', since: T }]);
      assert.deepEqual(await store.trades(run.id, 10), [trade(1), trade(0)], 'numbers come back exactly');
      await assert.rejects(store.commit(change(now, { doc: { ...doc, bar: 9 }, trades: [{ n: 1, trade: trade(7) }], events: [{ n: 1, event: { at: T, kind: 'resumed' } }] })));
      assert.deepEqual([(await store.run(me, run.id))!.doc.bar, (await store.events(run.id, 9)).length], [5, 1], 'a trade written twice undoes all of it');
      assert.equal(await store.commit(change(now, { equity: [{ at: T, usd: 7, low: 0.5 }, { at: T + 1, usd: 8, low: 8 }], skips: [{ n: 0, row: { ...skip, bars: 4 } }] })), true);
      assert.deepEqual([await store.equity(run.id), await store.skips(run.id, 9)], [[{ at: T, usd: 7, low: 0.5 }, { at: T + 1, usd: 8, low: 8 }], [{ ...skip, bars: 4 }]]);
      const last = (await store.run(me, run.id))!;
      assert.equal(await store.commit(change(last, { ended: { reason: 'unvisited', at: T + 9 } })), true);
      const end = (await store.run(me, run.id))!;
      assert.deepEqual([end.status, end.endedAt, await store.commit(change(end))], ['ended', T + 9, false]);
    });
    it('reads a state that an older version wrote, with the fields it did not know', async () => {
      const me = owner(), { strategy } = await save(store, me), { run } = await store.start(me, strategy, T), { owed: _o, ...state } = run.doc.state, { slot: _s, older: _r, ...doc } = run.doc;
      await store.commit(change(run, { doc: { ...doc, bar: 7, state } as unknown as Run['doc'] }));
      for (const got of [await store.run(me, run.id), (await store.runs(me))[0], (await store.load([run.id]))[0]]) assert.deepEqual([got!.doc.bar, got!.doc.state.owed, got!.doc.older, got!.doc.slot], [7, [], [], newDoc(T).slot]);
    });
    it('keeps the latest signals not taken and drops the oldest', async () => {
      const me = owner(), { strategy } = await save(store, me);
      let { run } = await store.start(me, strategy, T);
      const row = (n: number) => ({ n, row: { symbol: 'BTC' as const, side: 'long' as const, reason: 'late' as const, from: n, to: n, bars: 1 } });
      for (const from of [0, 400]) {
        run = (await store.run(me, run.id))!;
        await store.commit(change(run, { doc: { ...run.doc, state: { ...run.doc.state, skips: from + 400 } }, skips: Array.from({ length: 400 }, (_, i) => row(from + i)) }));
      }
      const kept = await store.skips(run.id, 9_999);
      assert.deepEqual([kept.length, kept[0]!.from, kept.at(-1)!.from], [LIMITS.skips, 799, 300]);
    });
    it('tells the runner what runs, and forgets a deleted strategy with everything in it', async () => {
      const me = owner(), { strategy } = await save(store, me, card(), { private: true }), { run } = await store.start(me, strategy, T);
      await store.visited(me, T + 5);
      const mine = (await store.running()).find((r) => r.id === run.id);
      assert.deepEqual(mine, { id: run.id, rev: 0, visitedAt: T + 5, newest: 1, public: false });
      const [full] = await store.load([run.id]);
      assert.deepEqual([full!.spec, full!.doc], [card(), newDoc(T)]);
      await store.commit(change(run, { trades: [{ n: 0, trade: trade(1) }] }));
      assert.equal(await store.remove(me, strategy), true);
      assert.deepEqual([await store.runs(me), await store.trades(run.id, 9), await store.strategies(me), await store.commit(change({ ...run, rev: 1 }))], [[], [], [], false]);
      assert.notEqual((await save(store, me)).strategy, strategy, 'the card of the chat begins a new one');
    });
    describe('community', () => {
      const rules = (n: number) => card({ exit: { unit: 'price', takeProfit: n } });
      let n = 0;
      const put = async (who: string, spec: Spec = card(), more: Partial<Parameters<LabStore['save']>[0]> & { idle?: true } = {}) => {
        const { idle, ...input } = more, { strategy } = await save(store, who, spec, { ref: `chat:p${++n}`, ...input }), run = idle ? null : (await store.start(who, strategy, T)).run, entry = (await store.strategies(who)).find((s) => s.id === strategy)!.entry;
        return { strategy, run: run!, entry };
      };
      const listed = async (id: string) => (await store.live()).some((e) => e.id === id);
      const end = async (run: Run, equity: number) => { const [now] = await store.load([run.id]); return store.commit(change(now!, { doc: { ...now!.doc, equity, trades: 7, won: 3, state: { ...now!.doc.state, account: { ...now!.doc.state.account, cash: equity }, ended: { reason: 'drawdown_stop', at: T + 50 } } }, ended: { reason: 'drawdown_stop', at: T + 50 } })); };
      it('has a strategy as soon as it runs, from its first moment on, and not before', async () => {
        const me = owner(), idle = await put(me, card(), { idle: true }); assert.equal(await store.entry(idle.entry), null); assert.equal(await store.profile(me), null);
        const { run, entry } = await put(me, card(), { name: 'My rules' }), e = (await store.entry(entry))!; assert.ok(await listed(entry)); assert.equal(isLive(e), true);
        assert.deepEqual([e.name, e.copies, e.origin, e.shown, e.run.id, e.run.public], ['My rules', 0, null, { at: T, equity: 1_000, trades: 0, won: 0, costUsd: 0, fundingUsd: 0, liquidations: 0, skips: 0, held: [] }, run.id, true]);
        assert.deepEqual([e.person, (await store.entriesOf(e.person.id)).map((x) => x.id)], [await store.profile(me), [entry]]); assert.notEqual(e.person.nickname, '');
      });
      it('leaves out what is private, and shows the same account again when it is not', async () => {
        const me = owner(), { strategy, entry, run } = await put(me, card(), { private: true }); assert.deepEqual([await store.entry(entry), run.public, run.doc.shown], [null, false, null]);
        await store.setPrivate(me, strategy, false); assert.equal((await store.running()).find((r) => r.id === run.id)!.public, true); assert.equal(await store.entry(entry), null, 'the runner says from when on');
        const [now] = await store.load([run.id]), shown = { at: T + 5, equity: 990, trades: 1, won: 0, costUsd: 1, fundingUsd: 0, liquidations: 0, skips: 3, held: [{ symbol: 'BTC' as const, openedAt: T + 1, gain: 2.5 }] }; await store.commit(change(now!, { doc: { ...now!.doc, shown } })); assert.deepEqual((await store.entry(entry))!.shown, shown);
        await store.setPrivate(me, strategy, true); assert.deepEqual([await store.entry(entry), await listed(entry)], [null, false]); await store.setPrivate(me, strategy, false); assert.deepEqual((await store.entry(entry))!.shown, shown);
        await save(store, me, card({ timeframe: '4h' }), { strategy, version: 2 }); assert.equal(await listed(entry), true, 'saving says nothing about the switch'); await save(store, me, card({ timeframe: '1h' }), { strategy, version: 3, private: true }); assert.equal(await listed(entry), false);
      });
      it('lists a ready strategy and a copy too, and keeps in mind whether something in them was changed', async () => {
        const me = owner(), ready = TEMPLATES[0]!.spec, a = await put(me, { ...ready, name: 'Mine' }), b = await put(me, { ...ready, timeframe: '1h' }); assert.deepEqual([await listed(a.entry), await listed(b.entry)], [true, true]);
        const you = owner(), c = await store.copy(you, b.entry, T), { run } = await store.start(you, c.strategy, T), own = (await store.strategies(you))[0]!; assert.deepEqual([own.versions[0]!.own, run.public, await listed(own.entry)], [false, true, true]);
        const twisted = { ...ready, name: 'Other', timeframe: '1h' as const, entry: ready.entry.map((x) => [...x, ...x]) }; await save(store, you, twisted, { strategy: c.strategy, version: 2 }); assert.equal((await store.strategies(you))[0]!.versions[0]!.own, false, 'written in another way is no change');
        await save(store, you, { ...ready, timeframe: '15m' }, { strategy: c.strategy, version: 3 }); const [row] = await store.load([run.id]); await store.commit(change(row!, { version: 3 })); assert.equal((await store.running()).find((r) => r.id === run.id)!.public, true);
      });
      it('is private from the start when nobody could be told that it would be public', async () => {
        const me = owner(), a = await put(me, card(), { quiet: true }); assert.deepEqual([(await store.strategies(me))[0]!.private, a.run.doc.shown, await listed(a.entry)], [true, null, false]); await save(store, me, card({ timeframe: '4h' }), { strategy: a.strategy, version: 2, quiet: true }); assert.equal((await store.strategies(me))[0]!.private, true);
        const you = owner(), b = await put(you); await save(store, you, card({ timeframe: '4h' }), { strategy: b.strategy, version: 2, quiet: true }); assert.equal((await store.strategies(you))[0]!.private, false, 'one there already is as it was');
      });
      it('a copy that is saved again from its card is still a copy', async () => {
        const me = owner(), you = owner(), a = await put(me, rules(7), { name: 'Original' }), origin = { id: a.entry, name: 'Original', version: 1 }, from = { origin, spec: { ...rules(7), name: 'Original' } };
        const b = await put(you, { ...rules(7), name: 'Mine' }, { from }), s = (await store.strategies(you))[0]!; assert.deepEqual([s.origin, s.versions.map((v) => [v.version, v.own]), await listed(b.entry), b.run.version], [origin, [[2, false], [1, false]], true, 2]);
        const c = await put(you, rules(8), { from }); assert.deepEqual([await listed(c.entry), (await store.entry(c.entry))!.origin], [true, origin]); const same = await put(you, { ...rules(7), name: 'Original' }, { from }); assert.deepEqual((await store.strategies(you)).find((x) => x.id === same.strategy)!.versions.map((v) => v.version), [1]);
      });
      it('allows in public all that may run', async () => {
        const me = owner(); for (let n = 1; n <= LIMITS.runsPerOwner; n++) assert.ok(await listed((await put(me, rules(n))).entry)); await assert.rejects(put(me, rules(LIMITS.runsPerOwner + 1)), refused('too_many_runs'));
      });
      it('keeps one that ended for the page of its creator, and forgets a deleted one', async () => {
        const me = owner(), { strategy, entry, run } = await put(me); assert.equal(await end(run, 640), true); const e = (await store.entry(entry))!; assert.deepEqual([isLive(e), await listed(entry), e.run.doc.equity], [false, false, 640]);
        const going = await put(me, rules(2)); for (const x of [strategy, going.strategy]) assert.equal(await store.remove(me, x), true, 'also while it runs in public'); assert.deepEqual([await store.entry(entry), await store.entry(going.entry), await store.entriesOf(e.person.id)], [null, null, []]);
      });
      it('copies the rules and nothing else, once for a wallet', async () => {
        const me = owner(), you = owner(), a = await put(me, card(), { name: 'Public name' }), both = await Promise.all([store.copy(you, a.entry, T + 1), store.copy(you, a.entry, T + 1)]), copies = async () => (await store.entry(a.entry))!.copies;
        assert.equal(both[0]!.strategy, both[1]!.strategy); const [s, ...rest] = await store.strategies(you); assert.deepEqual([rest.length, s!.name, s!.origin, s!.versions[0]!.card, s!.versions[0]!.spec], [0, 'Public name', { id: a.entry, name: 'Public name', version: 1 }, null, { ...card(), name: 'Public name' }]);
        await store.copy(me, a.entry, T); assert.equal(await copies(), 1, 'its owner does not count');
        const third = owner(), gone = await store.copy(third, a.entry, T); assert.equal(await copies(), 2); await store.remove(third, gone.strategy); assert.equal(await copies(), 1, 'who copied is kept as long as the copy');
        await save(store, you, card({ timeframe: '4h' }), { strategy: s!.id, version: 2 }); assert.deepEqual(await store.copy(you, a.entry, T), { strategy: s!.id, version: 2, fresh: false }, 'the one there is, as it is by now');
        await store.setPrivate(me, a.strategy, true); await assert.rejects(store.copy(owner(), a.entry, T), refused('not_found')); for (const id of ['e_x', a.strategy]) await assert.rejects(store.copy(you, id, T), refused('not_found'));
      });
      it('gives a nickname to one person, however it is written', async () => {
        const me = owner(), you = owner(), word = `Bao ${owner().slice(0, 9)}`, p = await store.nameProfile(me, word); assert.equal((await store.nameProfile(me, word)).id, p.id);
        for (const same of [word.toUpperCase(), word.replace(' ', ''), word.replace('a', 'á')]) await assert.rejects(store.nameProfile(you, same), refused('nickname_taken')); assert.equal(await store.profile(you), null, 'nothing is left of a refusal');
        assert.notEqual((await store.resetNickname(p.id))!, word); assert.equal((await store.nameProfile(you, word)).nickname, word); assert.equal(await store.resetNickname('u_x'), null);
        const fresh = owner(), given = await store.nameProfile(fresh, null); assert.deepEqual(await store.nameProfile(fresh, null), given, 'a random name is given once');
      });
      it('forgets a person: everything private, another name and other ids the next time', async () => {
        const me = owner(), a = await put(me), who = (await store.profile(me))!; await store.copy(owner(), a.entry, T); assert.equal(await store.eraseProfile(me), true); assert.equal(await store.eraseProfile(me), false);
        assert.deepEqual([await store.entry(a.entry), await store.profileOf(who.id), await store.entriesOf(who.id), await store.profile(me)], [null, null, [], null]); const s = (await store.strategies(me))[0]!; assert.deepEqual([s.private, s.entry === a.entry, (await store.run(me, a.run.id))!.status], [true, false, 'running'], 'its simulation goes on');
        await store.setPrivate(me, a.strategy, false); const next = (await store.entry(s.entry))!; assert.notEqual(next.person.id, who.id); assert.equal(next.copies, 0);
      });
      it('a copy at the moment its creator erases the profile is made or refused, never broken', async () => {
        for (let i = 0; i < 12; i++) {
          const me = owner(), you = owner(), { entry } = await put(me), [copied, erased] = await Promise.allSettled([store.copy(you, entry, T + 1), store.eraseProfile(me)]);
          assert.equal(erased.status === 'fulfilled' && erased.value, true); assert.ok(copied.status === 'fulfilled' || refused('not_found')(copied.reason));
        }
      });
      it('lets the operator take one down for good', async () => {
        const me = owner(), a = await put(me); assert.equal(await store.hide(a.entry, true), true); assert.deepEqual([await store.entry(a.entry), await listed(a.entry), (await store.strategies(me))[0]!.hidden], [null, false, true]); await assert.rejects(store.copy(owner(), a.entry, T), refused('not_found'));
        await store.setPrivate(me, a.strategy, true); await store.setPrivate(me, a.strategy, false); assert.equal(await listed(a.entry), false, 'its owner cannot undo that'); assert.equal(await store.hide('e_x', true), false);
      });
    });
    it('gives the lock to one runner at a time', async () => {
      const one = await store.lock();
      assert.ok(one); assert.equal(await store.lock(), null);
      await one.check(); await one.release();
      await assert.rejects(one.check(), /lab_lock_lost/);
      const two = await store.lock();
      assert.ok(two); await two.release();
    });
    it('closes', () => store.close());
  });
}
contract('memory', async () => createMemoryStore(), false);
contract('postgres', () => createPostgresLabStore(url!), url ? false : 'set TEST_LAB_DATABASE_URL to a disposable database to run it');

describe('lab store: postgres, one work in the middle of another', { skip: url ? false : 'set TEST_LAB_DATABASE_URL to a disposable database to run it' }, () => {
  /** Begins a transaction by hand, starts `work`, and says whether it waited until the transaction was over. */
  const during = async (statements: (id: string, you: string) => [string, unknown[]][], work: (store: LabStore, me: string, id: string, you: string) => Promise<unknown>) => {
    const store = await createPostgresLabStore(url!), hand = new pg.Client({ connectionString: url }), me = owner(), you = owner(); await hand.connect();
    try {
      const s = await save(store, me); await store.start(me, s.strategy, T); const entry = { id: (await store.strategies(me))[0]!.entry };
      await hand.query('BEGIN'); for (const [text, values] of statements(entry.id, you)) await hand.query(text, values);
      let over = false; const ends = work(store, me, entry.id, you).then((value) => ({ value }), (error: unknown) => ({ error })).finally(() => { over = true; });
      await new Promise((done) => { setTimeout(done, 250); }); const waited = !over; await hand.query('COMMIT');
      return { waited, end: await ends, copies: (await hand.query('SELECT 1 FROM lab.copies WHERE owner = $1', [you])).rows.length };
    } finally { await hand.end(); await store.close(); }
  };
  it('a copy waits for the profile that is being erased, and then finds nothing', async () => {
    const got = await during((id) => [['SELECT id FROM lab.strategies WHERE entry_id = $1 FOR UPDATE', [id]], ['UPDATE lab.strategies SET private = true, entry_id = $2 WHERE entry_id = $1', [id, `${id}x`]]], (store, _, id, you) => store.copy(you, id, T));
    assert.equal(got.waited, true); assert.ok('error' in got.end && refused('not_found')(got.end.error), JSON.stringify(got.end)); assert.equal(got.copies, 0);
  });
  it('erasing a profile waits for the copy that is being made, and takes it off as well', async () => {
    const got = await during((id, you) => [['SELECT 1 FROM lab.strategies WHERE entry_id = $1 FOR KEY SHARE', [id]], ['INSERT INTO lab.copies (entry_id, owner) VALUES ($1, $2)', [id, you]]], (store, me) => store.eraseProfile(me));
    assert.deepEqual(got, { waited: true, end: { value: true }, copies: 0 });
  });
});

describe('lab store: a file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lab-store-'));
  after(() => rmSync(dir, { recursive: true, force: true }));
  it('takes up a file from when a strategy had several simulations: one is left, and what was private stays private', async () => {
    const file = join(dir, 'old.json'), me = owner(), run = (id: string, strategy: string, version: number, startedAt: number, more: object = {}) => ({ id, owner: me, strategy, version, status: 'running', startedAt, endedAt: null, visitedAt: T, stop: false, rev: 3, doc: { ...newDoc(startedAt), older: undefined, equity: 1_000 + startedAt - T }, note: null, entryId: null, ...more });
    const v = (version: number, spec: Spec) => ({ version, name: 'Old', key: String(version), spec, card: null, createdAt: T, backtest: null }), s = (id: string, versions: unknown[]) => ({ id, owner: me, ref: id, name: 'Old', createdAt: T, updatedAt: T, origin: null, versions });
    const old = { strategies: [s('s_a', [v(3, card({ timeframe: '1h' })), v(2, card({ timeframe: '4h' })), v(1, card())]), s('s_b', [v(1, card())]), s('s_c', [v(1, card())]), s('s_d', [v(1, card())])], entries: [{ id: 'e_a', strategy: 's_a', hidden: false }, { id: 'e_c', strategy: 's_c', hidden: false }], copies: [['e_a', 'x']], people: [{ id: 'u_1', owner: me, nickname: 'Trader 4821' }],
      runs: [run('r_1', 's_a', 1, T), run('r_2', 's_a', 1, T + 1, { entryId: 'e_a' }), run('r_3', 's_a', 2, T + 2), run('r_4', 's_b', 1, T, { status: 'ended', endedAt: T + 4 }), run('r_5', 's_b', 1, T + 5, { status: 'ended', endedAt: T + 6 }), run('r_6', 's_c', 1, T + 7, { entryId: 'e_c' })], trades: { r_1: [trade(1)], r_3: [trade(3)] }, equity: {}, skips: {}, events: {} };
    writeFileSync(file, JSON.stringify(old)); const store = createMemoryStore(file), runs = await store.runs(me), list = Object.fromEntries((await store.strategies(me)).map((x) => [x.id, x]));
    assert.deepEqual(runs.map((r) => [r.id, r.strategy, r.version, r.status]).sort(), [['r_3', 's_a', 2, 'running'], ['r_5', 's_b', 1, 'ended'], ['r_6', 's_c', 1, 'running']]); assert.deepEqual(Object.values(list).map((x) => [x.id, x.private]).sort(), [['s_a', true], ['s_b', true], ['s_c', false], ['s_d', true]]);
    assert.deepEqual([list.s_a!.entry, (await store.trades('r_3', 9)).length, (await store.trades('r_1', 9)).length], ['e_a', 1, 0]); const e = (await store.entry('e_c'))!; assert.deepEqual([e.shown.equity, e.shown.at, e.person.nickname, e.run.doc.equity], [1_000, T + 7, 'Trader 4821', 1_007], 'the public account goes on as it was'); assert.deepEqual([list.s_a!.versions.map((x) => x.version), runs.find((r) => r.id === 'r_3')!.newest], [[2, 1], 2], 'what was only saved does not begin to run');
    assert.deepEqual(JSON.parse(readFileSync(`${file}.before-one-simulation`, 'utf8')).runs.length, 6, 'what is left out is still there'); await store.setPrivate(me, 's_b', false); assert.equal((await createMemoryStore(file).runs(me)).length, 3);
  });
  it('leaves a scan with the coins it had when more come to the list', async () => {
    const file = join(dir, 'coins.json'), me = owner(), scan = (more: object): Spec => ({ ...card(), universe: { kind: 'scan', top: 9, rankBy: 'change', ...more } }) as Spec, chat = (spec: Spec) => ({ id: 'c1', name: 'x', universe: spec.universe });
    const specs = { all: scan({}), few: scan({ top: 3, exclude: ['HYPE'] }), rich: scan({ minVolumeUsd: 5e6 }), list: card({ symbols: ['BTC'] }) }, was = createMemoryStore(file);
    for (const [name, spec] of Object.entries(specs)) { const { strategy } = await was.save({ owner: me, ref: name, strategy: null, version: 1, name, spec, card: chat(spec), at: T, private: null }); await was.start(me, strategy, T); }
    const old = JSON.parse(readFileSync(file, 'utf8')) as { coins?: unknown }; delete old.coins; writeFileSync(file, JSON.stringify(old));
    const now = async () => { const s = createMemoryStore(file), list = await s.strategies(me), runs = await s.load((await s.runs(me)).map((r) => r.id)); return { s, of: Object.fromEntries(list.map((x) => [x.name, x.versions[0]!])), run: Object.fromEntries(runs.map((r) => [r.name, r.spec.universe])) }; };
    const nine = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO'], { s, of, run } = await now();
    assert.deepEqual(run.all, { kind: 'list', symbols: nine }); assert.deepEqual([candidates(of.few!.spec), candidates(of.rich!.spec)], [nine.filter((x) => x !== 'HYPE'), nine]); assert.deepEqual(run.few, { kind: 'scan', top: 3, rankBy: 'change', exclude: COINS.filter((x) => !nine.includes(x) || x === 'HYPE') });
    assert.deepEqual(of.list!.spec, specs.list); for (const v of Object.values(of)) { assert.deepEqual((v.card as { universe: unknown }).universe, v.spec.universe); assert.ok(parseSpec(v.spec).ok); }
    // Written once, the file says which coins there were, and a new scan of all of them stays one.
    await s.save({ owner: me, ref: 'new', strategy: null, version: 1, name: 'new', spec: specs.all, card: null, at: T, private: null });
    const again = await now(); assert.deepEqual(again.of.new!.spec, specs.all); assert.deepEqual([again.run.all, again.run.few], [run.all, run.few]); assert.ok(existsSync(`${file}.before-more-coins`));
  });
  it('goes on where it was', async () => {
    const file = join(dir, 'deep', 'runs.json'), me = owner(), one = createMemoryStore(file), { strategy } = await save(one, me), { run } = await one.start(me, strategy, T);
    await one.commit(change(run, { trades: [{ n: 0, trade: trade(3) }] }));
    assert.ok(existsSync(file));
    const two = createMemoryStore(file);
    assert.deepEqual([(await two.run(me, run.id))!.rev, await two.trades(run.id, 9), (await two.strategies(me)).length], [1, [trade(3)], 1]);
  });
});

describe('the names people are given', () => {
  it('may all stand in public, and are free of numbers with a meaning of their own', () => {
    for (const name of [...FULL_NAMES, ...HANDLES.flatMap((h) => NUMBERS.map((n) => `${h}${n}`))]) assert.equal(publicName(name).ok, true, name);
    assert.equal(new Set([...FULL_NAMES, ...HANDLES].map(foldName)).size, FULL_NAMES.length + HANDLES.length);
    for (let i = 0; i < 4_000; i++) { const name = anyNickname(i % 60); assert.equal(publicName(name).ok, true, name); assert.doesNotMatch(name, /(?<!\d)(?:14|18|28|88|1488|1312)(?!\d)/, name); }
  });
  it('are not made from the name of a strategy that may not stand there', () => {
    assert.deepEqual([shownName('RSI level, BTC'), shownName('Official 4lpha pick'), shownName('%%')], ['RSI level BTC', 'Custom strategy', 'Custom strategy']);
  });
});
