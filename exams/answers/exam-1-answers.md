# Exam 1: answers and marking

## A (2 each: 1 for correct, 1 for the reason)

1. `c e b d a`. The async function runs synchronously until `await`. Then microtasks in queue order: b was queued first, then d. The timer is last.
2. `forEach` does not wait for the promises, so the test continues or ends before saving is done, and errors go unhandled. Use `for...of` with `await`, or `await Promise.all(items.map(save))`.
3. `any` disables checking. `unknown` accepts anything but must be narrowed before use. `never` has no values; it is good for exhaustiveness checks.
4. GET, HEAD, OPTIONS, PUT, DELETE. After a timeout the client does not know whether the request worked; idempotent ones can be repeated safely. POST needs an idempotency key.
5. 17, 18, 65, 66. Extra: empty, text, decimal, negative or very large.
6. It describes how to find the element and is resolved again on every use, with auto-waiting and strictness. A stored reference can go stale after a re-render.
7. 0.998^400 ≈ 45%.
8. A stub returns fixed answers. A mock has expectations about calls and fails if they are not met. A fake is a simplified working implementation.
9. WHERE filters rows before grouping. HAVING filters groups after aggregation.
10. When non-engineers take part in writing or reading the examples. Otherwise it is an extra layer to maintain.

## B (2 each, any five: 1 to identify, 1 to fix)

- Tests depend on each other through shared `user`. Create it in a fixture per test.
- Fixed email collides on parallel or repeated runs. Use a unique value, and clean up.
- Hard-coded URL. Use `baseURL`.
- `waitForTimeout`. Wait for a visible condition.
- Structural CSS selector. Use a role with a name, limited to that user's row.
- Missing `await` on the Save click.
- `isVisible()` reads once. Use `await expect(page.getByRole('status')).toHaveText('Saved')`.
- It does not check that the name was really saved. Reload, or read through the API.

## C

```ts
function findSlowest(results: { test: string; ms: number }[], n: number): string[] {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const { test, ms } of results) {
    const t = totals.get(test) ?? { sum: 0, count: 0 };
    t.sum += ms;
    t.count += 1;
    totals.set(test, t);
  }
  return [...totals]
    .map(([test, { sum, count }]) => ({ test, avg: sum / count }))
    .sort((a, b) => b.avg - a.avg || a.test.localeCompare(b.test))
    .slice(0, n)
    .map((x) => x.test);
}
```

O(r + u log u) time, O(u) space, for r results and u unique tests.

Marks: grouping 3, average 1, sort with tie rule 2, complexity 2, tests 2. Cases: empty input, n greater than the number of tests, ties, a test with several runs whose average differs from its maximum, n = 0.

## D

| Points | For |
|---|---|
| 2 | Questions: stacking rules, rounding, refunds, timezone of expiry, guest customers, volume |
| 2 | Ranked risks: wrong price charged, coupon reused at the same time, invalid stacking, expiry edge |
| 3 | Layers: decision table and boundaries in unit tests; concurrent use and refund in integration; one or two UI journeys |
| 2 | Release: flag, internal, small share; monitor discount total and errors; rollback |
| 1 | An explicit list of what is skipped, with a reason |

Mark down for a long list of UI cases without ranking.

## After marking

Record it: `node tools/prep.mjs score exam-1 <score> 50 "weak: ..."`. For each lost point, reread that section and mark the related card as `miss`.
