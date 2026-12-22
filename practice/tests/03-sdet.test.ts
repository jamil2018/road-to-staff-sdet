import test from 'node:test';
import assert from 'node:assert/strict';

const dir = process.env.PREP_SOLUTION ? 'solutions' : 'exercises';
const m = await import(`../${dir}/03-sdet.ts`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('retry', async () => {
  let calls = 0;
  const value = await m.retry(async () => {
    if (++calls < 3) throw new Error('boom');
    return 'ok';
  }, { attempts: 3, baseMs: 1 });
  assert.equal(value, 'ok');
  assert.equal(calls, 3);

  calls = 0;
  await assert.rejects(m.retry(async () => { throw new Error(`fail ${++calls}`); }, { attempts: 2, baseMs: 1 }), /fail 2/);
  assert.equal(calls, 2);

  calls = 0;
  await assert.rejects(m.retry(async () => { calls++; throw new Error('fatal'); },
    { attempts: 5, baseMs: 1, shouldRetry: () => false }), /fatal/);
  assert.equal(calls, 1);
});

test('pollUntil', async () => {
  let n = 0;
  assert.equal(await m.pollUntil(() => (++n >= 3 ? 'ready' : null), { timeoutMs: 1000, intervalMs: 2 }), 'ready');
  await assert.rejects(m.pollUntil(() => false, { timeoutMs: 20, intervalMs: 5 }), /Timed out/);
});

test('mapLimit', async () => {
  let running = 0;
  let peak = 0;
  const out = await m.mapLimit([30, 5, 15, 1], 2, async (ms: number) => {
    peak = Math.max(peak, ++running);
    await sleep(ms);
    running--;
    return ms * 2;
  });
  assert.deepEqual(out, [60, 10, 30, 2]);
  assert.equal(peak, 2);
  assert.deepEqual(await m.mapLimit([], 3, async () => 1), []);
});

test('findFlaky', () => {
  assert.deepEqual(m.findFlaky([
    { test: 'login', commit: 'a', passed: false },
    { test: 'login', commit: 'a', passed: true },
    { test: 'cart', commit: 'a', passed: true },
    { test: 'cart', commit: 'b', passed: false }, // different commit: maybe a real regression
    { test: 'api', commit: 'b', passed: true },
    { test: 'api', commit: 'b', passed: false },
  ]), ['api', 'login']);
  assert.deepEqual(m.findFlaky([]), []);
});

test('shardByDuration', () => {
  const files = [{ name: 'a', ms: 10 }, { name: 'b', ms: 60 }, { name: 'c', ms: 30 }, { name: 'd', ms: 20 }];
  assert.deepEqual(m.shardByDuration(files, 2), [['b'], ['c', 'd', 'a']]);
  assert.deepEqual(m.shardByDuration([{ name: 'x', ms: 1 }], 2), [['x'], []]);
});

test('TokenBucket', () => {
  let time = 0;
  const bucket = new m.TokenBucket(2, 1, () => time);
  assert.deepEqual([bucket.take(), bucket.take(), bucket.take()], [true, true, false]);
  time = 500;
  assert.equal(bucket.take(), false);
  time = 1000;
  assert.equal(bucket.take(), true, 'partial refills must accumulate');
  time = 60_000;
  assert.deepEqual([bucket.take(), bucket.take(), bucket.take()], [true, true, false], 'never exceeds capacity');
});

test('summarizeLog', () => {
  const log = ['GET /a 200 100ms', 'GET /a 500 9ms', 'garbage', '', 'POST /b 404 7ms'].join('\n');
  assert.deepEqual(m.summarizeLog(log), {
    '/a': { count: 2, errors: 1, p95: 100 },
    '/b': { count: 1, errors: 0, p95: 7 },
  });
});
