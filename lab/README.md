# Lab: test the Practice Shop

This imitates a take-home assignment. The app has **8 seeded bugs**: 7 in the API and 1 in the UI.
Your job is to find them by testing against the spec below, not by reading `server.mjs` or `index.html`.

## Run it

```powershell
npm install          # once
npm run lab          # app at http://127.0.0.1:4173
npm run lab:test     # your tests in lab/tests (starts the app if needed)
```

Users: `ana@example.test` and `bob@example.test`, both with password `password123`.

## Spec

| Endpoint | Rules |
|---|---|
| `POST /api/login` `{email, password}` | 200 `{token}`. Any failure is 401 and must not reveal whether the account exists. |
| `GET /api/products?page=1&q=mug` | Public. 5 per page. Across pages, each match appears exactly once. |
| `GET /api/cart` | Items, `subtotalCents`, `discountPercent`, `totalCents`. |
| `POST /api/cart/items` `{productId, quantity}` | 201. Quantity is an integer of at least 1, else 400. Unknown product is 404. |
| `POST /api/cart/coupon` `{code}` | `SAVE10` takes 10% off, once per cart. A second use is 409. |
| `DELETE /api/cart` | 204. Empties the cart. |
| `POST /api/orders` | 201. 409 if stock is short. The same `Idempotency-Key` header returns the original order. Keeps the cart so a client can retry safely. Stock is never oversold. |
| `GET /api/orders/:id` | The owner only. Anyone else gets 404. |
| `POST /api/test/reset` | Restores seed data. For tests only. |

Everything except login, products and reset needs `Authorization: Bearer <token>`.
In the UI, product results always match the text currently in the search box.

Product 12, "Limited Poster", has a stock of 1.

## Part 1 (stage 3): UI

1. Run `lab/tests/example.spec.ts`.
2. Extract login into a fixture. Log in through the UI in one test only.
3. Cover the critical UI journeys. Choose them, and write down what you left out and why.
4. Find the UI bug. Hint: think about what happens when responses arrive out of order.
5. Look at the quantity box with a role locator. What accessibility problem does that reveal?

## Part 2 (stage 4): API

1. Build a small typed API client.
2. Cover each rule in the spec at the API level, including authorization and concurrency.
3. Write a bug report for each finding: title, impact, steps, expected, actual, severity.
4. Compare with `lab/answers/bugs.spec.ts`. Run it with `npm run lab:answers`; all 8 tests fail by design.

## Part 3 (stage 4): fix and scale

- Fix the bugs and turn the answer tests green.
- Remove `workers: 1`. Give each test isolated data so the suite runs in parallel.
- Write a CI workflow that runs the suite in shards and publishes a merged report.

## How a reviewer would score this (20 points)

| Area | Points | Strong signal |
|---|---|---|
| Risk judgment | 5 | Money, stock and authorization come first. Omissions are stated. |
| Correct layer | 4 | Rules are tested by API, journeys by UI. |
| Reliability | 4 | No fixed sleeps, isolated state, deterministic race tests. |
| Readability | 4 | Names state behavior; failures explain themselves. |
| Communication | 3 | Clear README, bug reports and trade-offs. |
