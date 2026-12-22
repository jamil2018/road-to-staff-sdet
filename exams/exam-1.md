# Exam 1: foundations

**60 minutes, closed book, 50 points.** Covers chapters 1-7. Write the answers in a new file, `exams/attempts/exam-1-YYYY-MM-DD.md`.
Do not open `exams/answers/` until you finish. Pass: 35. Strong: 42.

## A. Short answers (2 points each, 20 total)

1. What does this print, and why?
   ```js
   setTimeout(() => console.log('a'));
   Promise.resolve().then(() => console.log('b'));
   (async () => { console.log('c'); await 0; console.log('d'); })();
   console.log('e');
   ```
2. Why can `items.forEach(async (x) => { await save(x); })` cause a flaky test? Give the fix.
3. Differentiate `any`, `unknown` and `never`.
4. Which HTTP methods are idempotent? Why does it matter for retries?
5. An age field accepts 18-65. Give the boundary values, and one more useful class.
6. What does a Playwright locator do that a stored element reference does not?
7. 400 tests each fail falsely 0.2% of the time. Roughly what share of runs is clean?
8. Differentiate a stub, a mock and a fake.
9. What is the difference between WHERE and HAVING?
10. When is Cucumber worth its cost?

## B. Find the problems (10 points)

List five problems in this test and fix each one (2 points each).

```ts
let user;
test('create user', async ({ page }) => {
  user = await createUser('test@example.com');
});
test('edit user', async ({ page }) => {
  await page.goto('https://staging.acme.test/users');
  await page.waitForTimeout(3000);
  await page.locator('div > div:nth-child(3) > button').click();
  await page.getByLabel('Name').fill('Ana');
  page.getByRole('button', { name: 'Save' }).click();
  expect(await page.locator('.toast').isVisible()).toBe(true);
});
```

## C. Code (10 points)

Write `findSlowest(results, n)`. Input: `{ test: string; ms: number }[]`, where a test can appear many times. Return the names of the `n` tests with the highest **average** duration, slowest first, ties alphabetical. State the complexity and list four test cases.

## D. Strategy (10 points)

Coupons are being added to a checkout: percentage and fixed amount, expiry, one use per customer, some cannot be combined. Release is in two weeks. Give the test strategy: clarifying questions, ranked risks, layers, release plan, what you skip.
