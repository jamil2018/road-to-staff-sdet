import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/02-structures.ts`);

type Node = { value: number; next: Node | null };
const toList = (values: number[]) => values.reduceRight<Node | null>((next, value) => ({ value, next }), null);
const toArray = (head: Node | null) => {
  const out: number[] = [];
  for (let n = head; n; n = n.next) out.push(n.value);
  return out;
};

test('reverseList', () => {
  assert.deepEqual(toArray(m.reverseList(toList([1, 2, 3]))), [3, 2, 1]);
  assert.deepEqual(toArray(m.reverseList(toList([1]))), [1]);
  assert.equal(m.reverseList(null), null);
});

test('levelOrder', () => {
  const tree = { value: 1, left: { value: 2, right: { value: 4 } }, right: { value: 3 } };
  assert.deepEqual(m.levelOrder(tree), [[1], [2, 3], [4]]);
  assert.deepEqual(m.levelOrder(undefined), []);
});

test('countIslands', () => {
  const grid = [[1, 1, 0], [0, 0, 1], [1, 0, 1]];
  const copy = structuredClone(grid);
  assert.equal(m.countIslands(grid), 3);
  assert.deepEqual(grid, copy, 'grid was mutated');
  assert.equal(m.countIslands([]), 0);
  assert.equal(m.countIslands([[1, 0], [0, 1]]), 2, 'diagonals do not connect');
});

test('courseOrder', () => {
  const deps: [number, number][] = [[1, 0], [2, 0], [3, 1], [3, 2]];
  const order: number[] = m.courseOrder(4, deps);
  assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
  for (const [job, dependsOn] of deps) assert.ok(order.indexOf(dependsOn) < order.indexOf(job));
  assert.equal(m.courseOrder(2, [[0, 1], [1, 0]]), null);
  assert.deepEqual(m.courseOrder(1, []), [0]);
});

test('coinChange', () => {
  assert.equal(m.coinChange([1, 3, 4], 6), 2);
  assert.equal(m.coinChange([2], 3), -1);
  assert.equal(m.coinChange([1], 0), 0);
});

test('LRUCache', () => {
  const cache = new m.LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 1);
  cache.set('c', 3); // evicts b, because a was just used
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 1);
  cache.set('a', 10); // update counts as use and must not grow the cache
  cache.set('d', 4); // evicts c
  assert.equal(cache.get('c'), undefined);
  assert.equal(cache.get('a'), 10);
});
