import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/01-core.ts`);

test('twoSum', () => {
  assert.deepEqual(m.twoSum([2, 7, 11, 15], 9), [0, 1]);
  assert.deepEqual(m.twoSum([3, 3], 6), [0, 1]);
  assert.deepEqual(m.twoSum([-1, 5, 4], 3), [0, 2]);
  assert.equal(m.twoSum([3], 6), null);
  assert.equal(m.twoSum([], 0), null);
});

test('isBalanced', () => {
  assert.equal(m.isBalanced('{[()]}'), true);
  assert.equal(m.isBalanced(''), true);
  assert.equal(m.isBalanced('fn(a[0])'), true);
  assert.equal(m.isBalanced('([)]'), false);
  assert.equal(m.isBalanced('(('), false);
  assert.equal(m.isBalanced(')'), false);
});

test('longestUnique', () => {
  assert.equal(m.longestUnique('abcabcbb'), 3);
  assert.equal(m.longestUnique('bbbb'), 1);
  assert.equal(m.longestUnique(''), 0);
  assert.equal(m.longestUnique('abba'), 2);
});

test('groupAnagrams', () => {
  assert.deepEqual(m.groupAnagrams(['eat', 'tan', 'tea', 'nat', 'bat']), [['eat', 'tea'], ['tan', 'nat'], ['bat']]);
  assert.deepEqual(m.groupAnagrams([]), []);
});

test('topK', () => {
  assert.deepEqual(m.topK(['a', 'b', 'b', 'c', 'c', 'c'], 2), ['c', 'b']);
  assert.deepEqual(m.topK(['x', 'y'], 1), ['x']);
  assert.deepEqual(m.topK(['x'], 5), ['x']);
});

test('mergeIntervals', () => {
  assert.deepEqual(m.mergeIntervals([[8, 10], [1, 3], [2, 6]]), [[1, 6], [8, 10]]);
  assert.deepEqual(m.mergeIntervals([[1, 4], [4, 5]]), [[1, 5]]);
  assert.deepEqual(m.mergeIntervals([[1, 10], [2, 3]]), [[1, 10]]);
  const input: [number, number][] = [[1, 4], [2, 5]];
  m.mergeIntervals(input);
  assert.deepEqual(input, [[1, 4], [2, 5]], 'input was mutated');
});

test('binarySearch', () => {
  assert.equal(m.binarySearch([1, 3, 3, 5], 3), 1);
  assert.equal(m.binarySearch([1, 3, 5], 4), 2);
  assert.equal(m.binarySearch([1, 3, 5], 9), 3);
  assert.equal(m.binarySearch([], 1), 0);
});
