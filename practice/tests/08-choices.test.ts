import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/08-choices.ts`);
const sorted = <T>(list: T[]) => list.map((x) => JSON.stringify(x)).sort();

test('longestIncreasing', () => {
  assert.equal(m.longestIncreasing([10, 9, 2, 5, 3, 7, 101, 18]), 4);
  assert.equal(m.longestIncreasing([7, 7, 7]), 1);
  assert.equal(m.longestIncreasing([]), 0);
  for (let i = 0; i < 200; i++) {
    const a = Array.from({ length: 7 }, () => Math.floor(Math.random() * 6));
    let slow = 0;
    for (let mask = 0; mask < 128; mask++) {
      const pick = a.filter((_, j) => mask & (1 << j));
      if (pick.every((x, j) => j === 0 || x > pick[j - 1])) slow = Math.max(slow, pick.length);
    }
    assert.equal(m.longestIncreasing(a), slow, JSON.stringify(a));
  }
});

test('editDistance', () => {
  assert.equal(m.editDistance('horse', 'ros'), 3);
  assert.equal(m.editDistance('', 'abc'), 3);
  assert.equal(m.editDistance('cat', 'cut'), 1);
  assert.equal(m.editDistance('intention', 'execution'), 5);
});

test('wordBreak', () => {
  assert.equal(m.wordBreak('applepenapple', ['apple', 'pen']), true);
  assert.equal(m.wordBreak('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']), false);
  assert.equal(m.wordBreak('a'.repeat(60) + 'b', ['a', 'aa', 'aaa']), false, 'needs caching to finish');
});

test('longestCommon', () => {
  assert.equal(m.longestCommon('abcde', 'ace'), 'ace');
  assert.equal(m.longestCommon('AGGTAB', 'GXTXAYB').length, 4);
  assert.equal(m.longestCommon('abc', 'xyz'), '');
});

test('canPartition', () => {
  assert.equal(m.canPartition([1, 5, 11, 5]), true);
  assert.equal(m.canPartition([1, 2, 3, 5]), false);
  assert.equal(m.canPartition([2, 2, 1, 1]), true);
  assert.equal(m.canPartition([1, 1, 4]), false, 'each number may be used only once');
});

test('robHouses', () => {
  assert.equal(m.robHouses([2, 7, 9, 3, 1]), 12);
  assert.equal(m.robHouses([2, 1, 1, 2]), 4);
  assert.equal(m.robHouses([]), 0);
});

test('uniquePaths', () => {
  assert.equal(m.uniquePaths([[0, 0, 0], [0, 1, 0], [0, 0, 0]]), 2);
  assert.equal(m.uniquePaths([[1]]), 0);
  assert.equal(m.uniquePaths([[0, 0], [1, 1], [0, 0]]), 0);
});

test('longestPalindrome', () => {
  assert.equal(m.longestPalindrome('babad'), 'bab');
  assert.equal(m.longestPalindrome('cbbd'), 'bb');
  assert.equal(m.longestPalindrome(''), '');
});

test('permutations', () => {
  assert.deepEqual(sorted(m.permutations([1, 2, 3])), sorted([[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]));
});

test('combinationSum', () => {
  assert.deepEqual(sorted(m.combinationSum([2, 3, 6, 7], 7)), sorted([[2, 2, 3], [7]]));
  assert.deepEqual(m.combinationSum([5], 3), []);
});

test('countQueens', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 8].map((n) => m.countQueens(n)), [1, 0, 0, 2, 10, 4, 92]);
});

test('generateParens', () => {
  assert.deepEqual(sorted(m.generateParens(3)), sorted(['((()))', '(()())', '(())()', '()(())', '()()()']));
});

test('minJumps', () => {
  assert.equal(m.minJumps([2, 3, 1, 1, 4]), 2);
  assert.equal(m.minJumps([0]), 0);
  assert.equal(m.minJumps([1, 1, 1]), 2);
});

test('singleNumber', () => {
  assert.equal(m.singleNumber([4, 1, 2, 1, 2]), 4);
  assert.equal(m.singleNumber([-7]), -7);
});
