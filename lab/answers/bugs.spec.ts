// SPOILERS. One test per seeded bug. Each asserts the SPEC, so all 8 are expected to FAIL.
// If you fix a bug in server.mjs or index.html, its test should turn green.
import { test, expect, type APIRequestContext } from '@playwright/test';

async function login(request: APIRequestContext, email = 'ana@example.test') {
  const res = await request.post('/api/login', { data: { email, password: 'password123' } });
  const { token } = await res.json();
  return { authorization: `Bearer ${token}` };
}
const add = (request: APIRequestContext, headers: Record<string, string>, productId: number, quantity: number) =>
  request.post('/api/cart/items', { headers, data: { productId, quantity } });

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('1. a coupon applies at most once per cart', async ({ request }) => {
  const headers = await login(request);
  await add(request, headers, 1, 1);
  await request.post('/api/cart/coupon', { headers, data: { code: 'SAVE10' } });
  const second = await request.post('/api/cart/coupon', { headers, data: { code: 'SAVE10' } });
  expect(second.status()).toBe(409);
});

test('2. quantity must be at least 1', async ({ request }) => {
  const headers = await login(request);
  const statuses = [];
  for (const quantity of [0, -1]) statuses.push((await add(request, headers, 1, quantity)).status());
  expect(statuses).toEqual([400, 400]);
});

test('3. a user cannot read another user\'s order', async ({ request }) => {
  const ana = await login(request);
  await add(request, ana, 1, 1);
  const order = await (await request.post('/api/orders', { headers: ana })).json();
  const bob = await login(request, 'bob@example.test');
  expect((await request.get(`/api/orders/${order.id}`, { headers: bob })).status()).toBe(404);
});

test('4. the last item cannot be sold twice', async ({ request }) => {
  const ana = await login(request);
  const bob = await login(request, 'bob@example.test');
  await add(request, ana, 12, 1);
  await add(request, bob, 12, 1);
  const results = await Promise.all([ana, bob].map((headers) => request.post('/api/orders', { headers })));
  expect(results.map((r) => r.status()).sort()).toEqual([201, 409]);
});

test('5. repeating an order with the same Idempotency-Key returns the same order', async ({ request }) => {
  const headers = { ...(await login(request)), 'idempotency-key': 'abc-123' };
  await add(request, headers, 1, 1);
  const first = await (await request.post('/api/orders', { headers })).json();
  const retry = await (await request.post('/api/orders', { headers })).json();
  expect(retry.id).toBe(first.id);
});

test('6. paging returns every product exactly once', async ({ request }) => {
  const ids: number[] = [];
  for (const page of [1, 2, 3]) {
    const { items } = await (await request.get(`/api/products?page=${page}`)).json();
    ids.push(...items.map((p: { id: number }) => p.id));
  }
  expect(ids).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
});

test('7. login errors do not reveal whether an account exists', async ({ request }) => {
  const attempt = async (email: string) =>
    (await request.post('/api/login', { data: { email, password: 'wrong' } })).json();
  expect(await attempt('nobody@example.test')).toEqual(await attempt('ana@example.test'));
});

test('8. search results always match the text in the box', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').fill('ana@example.test');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Log in' }).click();
  const items = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  await expect(items).toHaveCount(5);

  // Wait for BOTH responses. The slow one for "mu" arrives last and overwrites the right results.
  const slow = page.waitForResponse((r) => r.url().endsWith('q=mu'));
  const fast = page.waitForResponse((r) => r.url().endsWith('q=lamp'));
  await page.getByLabel('Search').fill('mu');
  await page.getByLabel('Search').fill('lamp');
  await Promise.all([slow, fast]);
  await page.evaluate(() => new Promise((r) => setTimeout(r, 50))); // let the late response render
  expect(await items.allTextContents()).toEqual([
    expect.stringContaining('Desk Lamp'), expect.stringContaining('Floor Lamp'),
  ]);
});
