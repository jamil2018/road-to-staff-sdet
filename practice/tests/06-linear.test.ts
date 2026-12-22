import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/06-linear.ts`);

type Node = { value: number; next: Node | null };
const toList = (values: number[]) => values.reduceRight<Node | null>((next, value) => ({ value, next }), null);
const toArray = (head: Node | null) => {
  const out: number[] = [];
  for (let n = head; n && out.length < 100; n = n.next) out.push(n.value);
  return out;
};
const random = (n: number, high: number) => Array.from({ length: n }, () => Math.floor(Math.random() * high));

test('cycleStart', () => {
  const nodes: Node[] = [1, 2, 3, 4, 5].map((value) => ({ value, next: null }));
  nodes.forEach((n, i) => { n.next = nodes[i + 1] ?? null; });
  assert.equal(m.cycleStart(nodes[0]), null);
  for (const target of [0, 2, 4]) {
    nodes[4].next = nodes[target];
    assert.ok(m.cycleStart(nodes[0]) === nodes[target]);
  }
  assert.equal(m.cycleStart(null), null);
});

test('mergeKSorted', () => {
  assert.deepEqual(m.mergeKSorted([[1, 4, 5], [1, 3, 4], [], [2, 6]]), [1, 1, 2, 3, 4, 4, 5, 6]);
  assert.deepEqual(m.mergeKSorted([]), []);
});

test('reverseKGroup', () => {
  assert.deepEqual(toArray(m.reverseKGroup(toList([1, 2, 3, 4, 5]), 2)), [2, 1, 4, 3, 5]);
  assert.deepEqual(toArray(m.reverseKGroup(toList([1, 2, 3, 4, 5, 6]), 3)), [3, 2, 1, 6, 5, 4]);
  assert.deepEqual(toArray(m.reverseKGroup(toList([1, 2]), 3)), [1, 2]);
  assert.deepEqual(toArray(m.reverseKGroup(toList([1, 2]), 1)), [1, 2]);
});

test('largestRectangle', () => {
  assert.equal(m.largestRectangle([2, 1, 5, 6, 2, 3]), 10);
  assert.equal(m.largestRectangle([]), 0);
  for (let i = 0; i < 300; i++) {
    const h = random(7, 6);
    let slow = 0;
    for (let l = 0; l < h.length; l++) for (let r = l; r < h.length; r++) slow = Math.max(slow, Math.min(...h.slice(l, r + 1)) * (r - l + 1));
    assert.equal(m.largestRectangle(h), slow, JSON.stringify(h));
  }
});

test('calculate', () => {
  for (const [text, want] of [['3+2*2', 7], [' 3/2 ', 1], ['3+5 / 2', 5], ['(1+(4+5+2)-3)+(6+8)', 23], ['2*(5+5*2)/3+(6/2+8)', 21], ['14-3/2', 13], ['42', 42], ['1-(2-5)', 4]] as const) {
    assert.equal(m.calculate(text), want, text);
  }
});

test('decodeString', () => {
  assert.equal(m.decodeString('3[a2[c]]'), 'accaccacc');
  assert.equal(m.decodeString('2[abc]3[cd]ef'), 'abcabccdcdcdef');
  assert.equal(m.decodeString('10[x]'), 'xxxxxxxxxx');
});

test('MinStack', () => {
  const s = new m.MinStack();
  assert.equal(s.min(), undefined);
  for (const v of [3, 1, 1, 2]) s.push(v);
  assert.equal(s.min(), 1);
  assert.equal(s.pop(), 2);
  assert.equal(s.pop(), 1);
  assert.equal(s.min(), 1);
  s.pop();
  assert.equal(s.min(), 3);
});

test('slidingWindowMax', () => {
  assert.deepEqual(m.slidingWindowMax([1, 3, -1, -3, 5, 3, 6, 7], 3), [3, 3, 5, 5, 6, 7]);
  for (let i = 0; i < 200; i++) {
    const a = random(8, 5);
    const k = 1 + Math.floor(Math.random() * 8);
    assert.deepEqual(m.slidingWindowMax(a, k), Array.from({ length: 9 - k }, (_, j) => Math.max(...a.slice(j, j + k))));
  }
});

test('MedianFinder', () => {
  const finder = new m.MedianFinder();
  const all: number[] = [];
  for (const v of random(60, 40)) {
    finder.add(v);
    all.push(v);
    all.sort((a, b) => a - b);
    const mid = all.length >> 1;
    assert.equal(finder.median(), all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2);
  }
});

test('kthLargest', () => {
  assert.equal(m.kthLargest([3, 2, 1, 5, 6, 4], 2), 5);
  assert.equal(m.kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4);
  const input = [2, 1, 3];
  assert.equal(m.kthLargest(input, 3), 1);
  assert.deepEqual(input, [2, 1, 3], 'input was mutated');
});

test('searchRotated', () => {
  const sorted = [1, 3, 5, 7, 9, 11];
  for (let r = 0; r < sorted.length; r++) {
    const a = [...sorted.slice(r), ...sorted.slice(0, r)];
    for (let t = 0; t <= 12; t++) assert.equal(m.searchRotated(a, t), a.indexOf(t), `${a} find ${t}`);
  }
  assert.equal(m.searchRotated([], 1), -1);
});

test('minSpeed', () => {
  assert.equal(m.minSpeed([3, 6, 7, 11], 8), 4);
  assert.equal(m.minSpeed([30, 11, 23, 4, 20], 5), 30);
  assert.equal(m.minSpeed([1], 10), 1);
});
