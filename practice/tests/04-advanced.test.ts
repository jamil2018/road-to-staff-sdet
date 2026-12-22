import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/04-advanced.ts`);

test('debounce', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); // controlled clock: no waiting, no flakiness
  const calls: number[] = [];
  const f = m.debounce((x: number) => calls.push(x), 100);
  f(1);
  t.mock.timers.tick(99);
  f(2);
  t.mock.timers.tick(99);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1);
  assert.deepEqual(calls, [2]);
  f(3);
  f.cancel();
  t.mock.timers.tick(500);
  assert.deepEqual(calls, [2]);
});

test('promiseAll', async () => {
  const slow = new Promise<number>((r) => setTimeout(() => r(1), 10));
  assert.deepEqual(await m.promiseAll([slow, Promise.resolve(2), 3]), [1, 2, 3]);
  assert.deepEqual(await m.promiseAll([]), []);
  await assert.rejects(m.promiseAll([slow, Promise.reject(new Error('first')), Promise.reject(new Error('second'))]), /first/);
});

test('deepEqual', () => {
  assert.equal(m.deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(m.deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
  assert.equal(m.deepEqual(NaN, NaN), true);
  assert.equal(m.deepEqual({ a: undefined }, {}), false);
  assert.equal(m.deepEqual({ a: undefined }, { b: undefined }), false);
  assert.equal(m.deepEqual([], {}), false);
  assert.equal(m.deepEqual(null, {}), false);
  assert.equal(m.deepEqual(null, null), true);
  assert.equal(m.deepEqual([1, 2], [1]), false);
  assert.equal(m.deepEqual(1, '1'), false);
});

test('EventBus', () => {
  const bus = new m.EventBus();
  const seen: string[] = [];
  const offs: (() => void)[] = [];
  offs.push(bus.on('x', () => { seen.push('a'); offs.forEach((off) => off()); }));
  offs.push(bus.on('x', (p: unknown) => seen.push(`b${p}`)));
  bus.emit('x', 1);
  assert.deepEqual(seen, ['a', 'b1']);
  bus.emit('x', 2);
  bus.emit('unknown', 0);
  assert.deepEqual(seen, ['a', 'b1']);
});

test('MinHeap', () => {
  const heap = new m.MinHeap((a: number, b: number) => a - b);
  assert.equal(heap.pop(), undefined);
  const values = [5, 3, 8, 1, 9, 2, 3, 7];
  for (const v of values) heap.push(v);
  assert.equal(heap.size, 8);
  assert.deepEqual(values.map(() => heap.pop()), [1, 2, 3, 3, 5, 7, 8, 9]);
  assert.equal(heap.size, 0);
});

test('maxConcurrent', () => {
  assert.equal(m.maxConcurrent([{ start: 0, end: 10 }, { start: 5, end: 15 }, { start: 9, end: 12 }]), 3);
  assert.equal(m.maxConcurrent([{ start: 0, end: 5 }, { start: 5, end: 9 }]), 1);
  assert.equal(m.maxConcurrent([]), 0);
});

test('affectedPackages', () => {
  const deps = { web: ['ui', 'api'], ui: ['core'], api: ['core'], docs: [], core: [] };
  assert.deepEqual(m.affectedPackages(deps, ['core']), ['api', 'core', 'ui', 'web']);
  assert.deepEqual(m.affectedPackages(deps, ['docs']), ['docs']);
  assert.deepEqual(m.affectedPackages({ a: ['b'], b: ['a'] }, ['a']), ['a', 'b']);
});

test('runsToProveFix', () => {
  assert.equal(m.runsToProveFix(0.02, 0.95), 149);
  assert.equal(m.runsToProveFix(0.05, 0.95), 59);
  assert.equal(m.runsToProveFix(0.5, 0.95), 5);
});
