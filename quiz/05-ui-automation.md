## How browser tools talk to the browser
? Which tool runs its test code inside the browser?
+ Cypress
- Playwright
- Selenium
= This gives good debugging and direct access to the app, but limits it to what a page can do: no second tab, special handling for other origins.
? Is a green Playwright WebKit run proof that Safari works?
= No. It is the same engine family in its own build. Media, payment, system dialogs and iOS behavior need real Safari or a device.

## Playwright in depth
? Why is a new BrowserContext per test cheap and useful?
= It is an isolated profile (cookies, storage) inside one running browser, so no new browser has to start.
? `getByRole('button', { name: 'Save' })` throws "resolved to 2 elements". What is the best repair?
+ Use `exact: true` or narrow to a region
- Add `.first()` to take the upper one
- Add `{ force: true }` to the click
= Names match as a substring, so "Save as draft" matches too. `first()` hides the ambiguity.
? What does auto-waiting not know?
= Whether data has loaded or handlers are attached. It checks only the element: visible, stable, receives events, enabled.
? `for (const row of await rows.all())` can pass without checking anything. How?
+ The list was still empty at that moment
- `all()` leaves out rows that are hidden
- The loop runs in parallel and is not awaited
= `all()` does not wait. Assert the count first.
? Why start `waitForResponse` before the click?
= The response could arrive before you begin to wait, and then you wait forever.
? Why a fixture rather than `beforeEach`?
= Typed, reusable across files, runs only when requested, and keeps setup next to teardown, which runs even after a failure.

## Cypress essentials
? What does `const el = cy.get('button')` give you?
+ A chainable command, not the element
- The DOM element, once it is visible
- A promise that you can await
= Commands are queued. Use `.then` or an alias to reach the element.

## Selenium essentials
? Why should implicit and explicit waits not be mixed?
= The total timeout becomes unpredictable, because each search inside the explicit wait can itself wait.

## Appium and mobile
? Which locator is the first choice, and why is XPath slow?
= Accessibility id: fast and cross-platform. XPath needs the full UI tree to be built and searched.

## Cucumber and BDD
? When is Gherkin not worth it?
+ When only engineers read the scenarios
- When product owners write examples
- When there are many rules
= Then it is a translation layer without a reader. BDD is a conversation technique, not a tool.

## Page objects and alternatives
? Which of these does not belong in a page object?
+ An assertion about a business result
- A locator for the button to pay
- A method such as `payWith(card)`
= Tests decide what is right. Page objects offer actions and state.

## Choosing or migrating a tool
? "Migrate 2,000 Selenium tests to Playwright?" What do you do first?
= Measure the pain (flake rate, duration, maintenance) and its cause. If the cause is data or environments, a new tool does not help.

## Common questions
? A test passes locally and fails in CI. What do you open first?
+ The trace of the failing run
- The timeout setting
- The Playwright release notes
= Then compare CPU, viewport, timezone, data, parallelism and versions, and reproduce in the CI container.

## In depth: one click, three tools
? Explain a stale element in one picture.
= Selenium holds an ID of one DOM node, like a seat number. After a re-render someone else sits there. A locator keeps the description and searches again.

## In depth: the four timeouts in Playwright
? A button never becomes enabled, default settings. When does `click()` give up?
+ When the test timeout ends (30 s)
- After 5 s, like an assertion
- Never, the test hangs until you stop it
= Actions have no own limit by default. 5 s is the limit for assertions. Setting `actionTimeout` gives earlier, clearer errors.

## In depth: diagnosing a flake from a trace
? The value stays wrong for the full five seconds. What does that rule out?
= That it is only slow. So a longer timeout cannot help. Next: find the first difference between a pass and a failure, and prove it one layer lower.

## In depth: authentication without shared-state flakes
? Why `parallelIndex` and not `workerIndex` for a fixed pool of accounts?
+ It is reused after a worker restarts, so it stays in the range of the pool
- It is a random number, so two workers rarely get the same account
- It is unique for each test, so no account is ever used a second time
= `workerIndex` grows with every restart, so the pool runs out. With shards, add the shard number.

## Under fire: follow-ups with spoken answers
? How do you test that something does not appear?
= First wait for a positive sign that the page is finished, then check the absence. Otherwise the check passes because it is too early.
? "500 UI tests take 50 minutes." What comes before sharding?
= Look at where time goes: replace UI login and setup by API, move rule checks to lower layers, delete duplicates. Sharding first means paying for work that should not exist.
