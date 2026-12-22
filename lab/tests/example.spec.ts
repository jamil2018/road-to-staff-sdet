import { test, expect } from '@playwright/test';

// A starting point. Notice what it does: resets state, uses role locators, uses web-first assertions.
// Improve it as you go: extract a login fixture, and log in through the API where the UI is not the subject.
test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

test('a customer can log in and buy a product', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').fill('ana@example.test');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Log in' }).click();

  const product = page.getByRole('list', { name: 'Products' }).getByRole('listitem').filter({ hasText: 'Red Mug' });
  await product.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('total')).toHaveText('$10.00');

  await page.getByRole('button', { name: 'Check out' }).click();
  await expect(page.getByRole('status')).toHaveText(/Order \d+ placed/);
  await expect(page.getByTestId('total')).toHaveText('$0.00');
});
