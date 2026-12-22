import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/07-trees-graphs.ts`);

type Tree = { value: number; left?: Tree; right?: Tree };
const t = (value: number, left?: Tree, right?: Tree): Tree => ({ value, ...(left && { left }), ...(right && { right }) });

test('isValidBST', () => {
  assert.equal(m.isValidBST(t(5, t(3, t(1), t(4)), t(8))), true);
  assert.equal(m.isValidBST(t(5, t(3), t(8, t(4)))), false, '4 is right of 5, although it is a valid child of 8');
  assert.equal(m.isValidBST(t(2, t(2))), false);
  assert.equal(m.isValidBST(undefined), true);
});

test('lowestCommonAncestor', () => {
  const four = t(4);
  const five = t(5);
  const two = t(2, four, five);
  const three = t(3);
  const root = t(1, two, three);
  assert.ok(m.lowestCommonAncestor(root, four, five) === two);
  assert.ok(m.lowestCommonAncestor(root, four, three) === root);
  assert.ok(m.lowestCommonAncestor(root, two, five) === two);
});

test('serialize', () => {
  for (const tree of [undefined, t(1), t(-1, undefined, t(20, t(3))), t(1, t(2, t(3)), t(2))]) {
    assert.deepEqual(m.deserialize(m.serialize(tree)), tree);
  }
});

test('maxPathSum', () => {
  assert.equal(m.maxPathSum(t(1, t(2), t(3))), 6);
  assert.equal(m.maxPathSum(t(-10, t(9), t(20, t(15), t(7)))), 42);
  assert.equal(m.maxPathSum(t(-3, t(-5))), -3);
});

test('buildTree', () => {
  assert.deepEqual(m.buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]), t(3, t(9), t(20, t(15), t(7))));
  assert.equal(m.buildTree([], []), undefined);
});

test('Trie', () => {
  const trie = new m.Trie();
  trie.add('login');
  trie.add('log');
  assert.deepEqual([trie.has('log'), trie.has('logi'), trie.hasPrefix('logi'), trie.hasPrefix('x')], [true, false, true, false]);
});

test('wordSearch', () => {
  const grid = [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];
  assert.equal(m.wordSearch(grid, 'ABCCED'), true);
  assert.equal(m.wordSearch(grid, 'SEE'), true);
  assert.equal(m.wordSearch(grid, 'ABCB'), false);
});

test('spreadTime', () => {
  const grid = [[2, 1, 1], [1, 1, 0], [0, 1, 1]];
  assert.equal(m.spreadTime(grid), 4);
  assert.deepEqual(grid[0], [2, 1, 1], 'grid was mutated');
  assert.equal(m.spreadTime([[2, 1, 1], [0, 1, 1], [1, 0, 1]]), -1);
  assert.equal(m.spreadTime([[0, 2]]), 0);
  assert.equal(m.spreadTime([[2, 1, 1, 2]]), 1);
});

test('wordLadder', () => {
  assert.equal(m.wordLadder('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']), 5);
  assert.equal(m.wordLadder('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']), 0);
});

test('networkDelay', () => {
  assert.equal(m.networkDelay([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2), 2);
  assert.equal(m.networkDelay([[1, 2, 10], [1, 3, 1], [3, 2, 1]], 3, 1), 2);
  assert.equal(m.networkDelay([[1, 2, 1]], 2, 2), -1);
});

test('alienOrder', () => {
  assert.equal(m.alienOrder(['wrt', 'wrf', 'er', 'ett', 'rftt']), 'wertf');
  assert.equal(m.alienOrder(['z', 'x', 'z']), null);
  assert.equal(m.alienOrder(['abc', 'ab']), null);
  assert.equal([...m.alienOrder(['ab', 'ab'])].sort().join(''), 'ab');
});

test('groupByShared', () => {
  assert.deepEqual(m.groupByShared([['a', 'b'], ['c'], ['b', 'd'], ['d'], ['e', 'c']]), [[0, 2, 3], [1, 4]]);
  assert.deepEqual(m.groupByShared([[], []]), [[0], [1]]);
  assert.deepEqual(m.groupByShared([['a'], ['b'], ['a', 'b']]), [[0, 1, 2]]);
});
