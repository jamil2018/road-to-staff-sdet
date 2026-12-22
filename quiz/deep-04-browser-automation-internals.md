## Inside a browser
? Why does a click wait while a long calculation runs?
= JavaScript, layout and most input handling share one main thread.

## What really happens on `click()`
? When is `locator.click()` finished?
+ When the input was sent
- When the app has handled the click completely
- When all requests started by the click are done
= Your app's work may still be running. Wait for the visible effect.
? Why can `element.click()` from a script pass on a button that no user can reach?
= It skips the checks for visible, stable and not covered.

## The hydration gap
? What is it?
= Server-rendered HTML is visible before its JavaScript is attached, so a click does nothing. Slow devices have the same bug.
? For which action is retrying click and effect wrong?
+ A toggle
- Opening a page through a link
- Selecting a tab
= The second click closes it again.

## Races on the client
? How do you test "an old response arrives late" reliably?
= Hold the first response with `route`, let the second one arrive, then release the first and check again.
? What must happen between the release and the final assertion?
= The late response must get its chance to do damage, otherwise the test passes for the wrong reason.

## Controlling time
? You set the clock to February 28 with `page.clock`. What about the server?
+ It keeps its real time
- It follows the page automatically
- It follows after the next reload
= This mix can cause confusing failures, for example with token expiry.

## Isolation: what a new context does not isolate
? What is shared although each test has a new context?
= Database and queues, limits per account or address, the machine, third parties.

## How many workers?
? What do you measure, and where do you stop?
= Total time and failure rate with 1, 2, 4, 8 workers. Stop before failures rise or time stops falling.

## Tool comparison at depth
? What is the main limit of Cypress, and its cause?
= Tabs and origins, because it lives inside the page.
? What does WebDriver BiDi add to classic WebDriver?
+ Events sent by the browser itself
- Locators that repair themselves
- A built-in test runner with fixtures
= Messages go in both directions, so console and network events arrive without asking.

## Appium: where flakiness really comes from
? Name three sources besides the test code.
= Animations, system dialogs, the keyboard over elements, device state, slow page source.

## Ladders
? Why can `toBeHidden()` on a spinner pass too early?
+ The spinner has not appeared yet
- It ignores elements with an animation
- It checks only the first spinner on the page
= Wait for the result instead.
? How do you get reliable waits across 20 teams?
= Make "ready" a contract of the application in the design system's components, and lint against sleeps.

## The basics behind this chapter
? Which four moments do timing flakes confuse?
= In the DOM, visible, clickable, and working (handlers attached).

## In depth: three flakes, three causes
? "Element intercepts pointer events." What do you do?
+ Close or prevent the overlay named in the message
- Click with `force: true`, so that the check is skipped
- Raise the timeout until the overlay has gone
= Close it like a user, or set the consent cookie in the fixture.
? Text vanishes after `fill()`. How do you prove the cause?
= Slow down the JavaScript file with `route`. If it is hydration, it fails every time.

## Under fire: follow-ups with spoken answers
? A test fails only headless. What do you compare first?
+ The window size
- The version of Node
- The number of retries
= It is the most frequent reason. Then fonts and graphics.
