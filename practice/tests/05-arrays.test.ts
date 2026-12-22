import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/05-arrays.ts`);
const randomArray = (max: number, low: number, high: number) =>
  Array.from({ length: Math.floor(Math.random() * (max + 1)) }, () => low + Math.floor(Math.random() * (high - low + 1)));

test('threeSum', () => {
  assert.deepEqual(m.threeSum([-1, 0, 1, 2, -1, -4]), [[-1, -1, 2], [-1, 0, 1]]);
  assert.deepEqual(m.threeSum([0, 0, 0, 0]), [[0, 0, 0]]);
  assert.deepEqual(m.threeSum([1, 2]), []);
});

test('maxArea', () => {
  assert.equal(m.maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49);
  assert.equal(m.maxArea([1, 1]), 1);
});

test('trapRain', () => {
  assert.equal(m.trapRain([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6);
  assert.equal(m.trapRain([4, 2, 0, 3, 2, 5]), 9);
  assert.equal(m.trapRain([]), 0);
  for (let i = 0; i < 300; i++) { // compare with the simple definition
    const h = randomArray(8, 0, 5);
    const slow = h.reduce((n, x, j) => n + Math.min(Math.max(...h.slice(0, j + 1)), Math.max(...h.slice(j))) - x, 0);
    assert.equal(m.trapRain(h), slow, JSON.stringify(h));
  }
});

test('minWindow', () => {
  assert.equal(m.minWindow('ADOBECODEBANC', 'ABC'), 'BANC');
  assert.equal(m.minWindow('aa', 'aa'), 'aa');
  assert.equal(m.minWindow('a', 'aa'), '');
  assert.equal(m.minWindow('abab', 'ab'), 'ab');
});

test('maxSubarray', () => {
  assert.equal(m.maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6);
  assert.equal(m.maxSubarray([-3, -1, -2]), -1);
});

test('productExceptSelf', () => {
  assert.deepEqual(m.productExceptSelf([1, 2, 3, 4]), [24, 12, 8, 6]);
  assert.deepEqual(m.productExceptSelf([2, 0, 3]), [0, 6, 0]);
});

test('subarraySum', () => {
  assert.equal(m.subarraySum([1, 1, 1], 2), 2);
  assert.equal(m.subarraySum([1, -1, 0], 0), 3);
  for (let i = 0; i < 300; i++) {
    const a = randomArray(7, -3, 3);
    let slow = 0;
    for (let l = 0; l < a.length; l++) for (let r = l, s = 0; r < a.length; r++) if ((s += a[r]) === 2) slow++;
    assert.equal(m.subarraySum(a, 2), slow, JSON.stringify(a));
  }
});

test('longestConsecutive', () => {
  assert.equal(m.longestConsecutive([100, 4, 200, 1, 3, 2, 2]), 4);
  assert.equal(m.longestConsecutive([]), 0);
});

test('nextPermutation', () => {
  for (const [input, want] of [[[1, 2, 3], [1, 3, 2]], [[3, 2, 1], [1, 2, 3]], [[1, 1, 5], [1, 5, 1]], [[1, 3, 2], [2, 1, 3]], [[1], [1]]]) {
    m.nextPermutation(input);
    assert.deepEqual(input, want);
  }
});

test('spiralOrder', () => {
  assert.deepEqual(m.spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), [1, 2, 3, 6, 9, 8, 7, 4, 5]);
  assert.deepEqual(m.spiralOrder([[1, 2, 3, 4]]), [1, 2, 3, 4]);
  assert.deepEqual(m.spiralOrder([[1], [2], [3]]), [1, 2, 3]);
  assert.deepEqual(m.spiralOrder([]), []);
});

test('rotateMatrix', () => {
  const grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
  m.rotateMatrix(grid);
  assert.deepEqual(grid, [[7, 4, 1], [8, 5, 2], [9, 6, 3]]);
});

test('insertInterval', () => {
  assert.deepEqual(m.insertInterval([[1, 3], [6, 9]], [2, 5]), [[1, 5], [6, 9]]);
  assert.deepEqual(m.insertInterval([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]), [[1, 2], [3, 10], [12, 16]]);
  assert.deepEqual(m.insertInterval([], [1, 2]), [[1, 2]]);
  assert.deepEqual(m.insertInterval([[3, 4]], [1, 2]), [[1, 2], [3, 4]]);
});
