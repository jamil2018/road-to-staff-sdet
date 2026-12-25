## How browser tools talk to the browser
? A flow logs in on another domain and opens a second tab. The team uses Cypress. Why is this hard?
+ Test code lives inside the page and is bound to what a page can do
- Cypress sends each command over HTTP, so tabs lose the connection
- Cypress supports only one browser at a time on each machine
- Cypress commands are promises that end when a tab opens
= Tools that control the browser from outside treat tabs and origins as normal cases.

## Playwright in depth
? `<div onclick="save()">Save</div>`. `getByRole('button', { name: 'Save' })` finds nothing. What is the best reaction?
+ Report it: keyboard and screen reader users have no button either
- Use `getByText('Save')`, since the text is what a user sees anyway
- Add a `data-testid` and leave the element as it is
- Use a CSS selector for the `onclick` attribute
= The role comes from the accessibility tree. The test is right and the page is wrong. The other three hide a real defect.
? `getByRole('button', { name: 'Save' })` matches two elements: "Save" and "Save as draft". Why?
+ The name matches as a substring, ignoring case
- Roles are compared before names are checked
- Strict mode is switched off by default
- Both buttons have the same accessible name
= Use `exact: true` or narrow to a region. `first()` would hide the ambiguity.
? A test loops over `await page.getByRole('row').all()` and is always green, even with broken rows. What do you add?
+ An assertion on the number of rows before the loop
- A longer timeout for the test
- An `await` in front of each row in the loop
- `{ force: true }` for the checks in the loop
= `all()` does not wait. Called too early it returns an empty list, and the loop checks nothing.
? Which line is a retrying assertion?
+ `await expect(status).toHaveText('Saved')`
- `expect(await status.textContent()).toBe('Saved')`
- `expect((await status.innerText()).trim()).toEqual('Saved')`
- `expect(await status.isVisible()).toBe(true)`
= The others read once and compare a fixed value, so they fail if the page is a moment late.
? A worker-scoped fixture creates a tenant. One test in the worker fails. What happens?
+ The worker is restarted, so the fixture runs again
- The fixture is kept and reused for the next test
- All later tests in this worker are skipped
- The tenant stays open until the whole run ends
= Plan for it: use unique names, and do not assume that it runs once per machine.
? `await save.click(); await page.waitForResponse('**/api/save');` hangs now and then. Why?
+ The response came before the waiting began
- `waitForResponse` works only for GET requests
- The click finished before the button was visible
- The pattern does not match while a page loads
= Start waiting before the action, then click, then await the promise.

## Selenium essentials
? A page object stores a `WebElement` in its constructor, and a list refresh follows. What do you get?
+ `StaleElementReferenceException`
- `ElementClickInterceptedException`
- A click on the new element in the same position
- A timeout from the implicit wait
= The stored ID points to the old node. Find the element again after the change.

## Cucumber and BDD
? Only the five engineers of a team read the scenarios. The step code is large. What do you suggest?
+ Drop Gherkin there and write plain tests
- Write shorter steps, such as `click "#btn-3"`
- Ask the product owner to approve each scenario
- Generate the scenarios from the existing tests
= Without a non-technical reader, it is a translation layer that costs and gives nothing.

## Choosing or migrating a tool
? 2,000 Selenium tests, 12% false failures. The analysis shows that 80% of these come from shared accounts. What do you recommend?
+ Isolate the accounts first, then decide about a tool
- Migrate to Playwright, since it isolates tests by default
- Migrate the flaky 12% first and keep the rest for now
- Raise the retries until the migration is finished
= A new context isolates cookies, not server state. The migration would copy the problem.

## In depth: one click, three tools
? A click opens a file dialog for a person and in Playwright, but not in Cypress. Reason?
+ Cypress sends scripted events, which browsers trust less
- Cypress does not wait until the button is enabled
- File dialogs need a second tab, which Cypress lacks
- Cypress blocks all system dialogs by design
= `isTrusted` is false for events dispatched by JavaScript.

## In depth: the four timeouts in Playwright
? The message says that `toHaveText` timed out after 5,000 ms. You raise the test timeout to 60 s. What changes?
+ Nothing, because the assertion has its own limit
- The assertion now waits up to 60 seconds
- The assertion waits 5 seconds more on each retry
- The test fails earlier with a clearer message
= Read which timeout the message names, and ask first whether it is slow or wrong.

## In depth: diagnosing a flake from a trace
? The counter shows 2 instead of 3 for the full five seconds. Two POST calls overlap. What is the best next step?
+ Send two parallel POST requests through the API
- Raise the timeout of the assertion to 15 seconds
- Add a wait between the clicks in the test
- Mark the test as flaky and allow two retries
= It is wrong, not slow. Prove the race one layer lower. A wait between clicks would hide a product bug.

## In depth: authentication without shared-state flakes
? Ten accounts exist for ten workers, chosen by `workerIndex`. After three failures some tests cannot log in. Why?
+ The index grows with each restarted worker
- The accounts are locked after three failures
- `storageState` expires after a failed test
- Two workers receive the same index
= Use `parallelIndex`, which stays between 0 and workers − 1. With shards, add the shard number.

## Under fire: follow-ups with spoken answers
? How do you check that no warning appears after a search?
+ Wait for the results, then check that the warning is absent
- Check `toBeHidden()` directly after the search was sent
- Wait two seconds, then check that the warning is absent
- Check that the warning's element is not in the source code
= Without a positive sign that the page is finished, the check passes because it is too early.
? 500 UI tests take 50 minutes. Which step comes first?
+ Measure where the time goes, then move setup to the API
- Double the shards, because machines are cheap
- Remove half of the tests, chosen by age
- Run them only at night instead of on pull requests
= Sharding first means paying every day for work that should not exist.
