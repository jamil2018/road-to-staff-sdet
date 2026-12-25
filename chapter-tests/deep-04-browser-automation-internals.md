## Inside a browser
? Scrolling is smooth, but clicks react only after two seconds. What is busy?
+ The main thread
- The compositor thread
- The GPU process
- The browser process
= JavaScript, layout and most input share the main thread. Scrolling can run on the compositor.

## What really happens on `click()`
? `locator.click()` was successful, but the next check finds the old page. What do you conclude?
+ The click is done, the app's work is not
- The click hit the wrong element
- The click was made by a script, not by the mouse
- The locator found several elements
= `click()` finishes with the input. Wait for the result with a web-first assertion.
? Between finding and clicking, the page renders the list again. What do Playwright and Selenium do?
+ Playwright finds it again, Selenium reports a stale element
- Both report an error about the missing element
- Selenium finds it again, Playwright reports a timeout
- Both click at the old position on the page
= A locator is a description that is evaluated again. A `WebElement` is a reference to one node.

## The hydration gap
? A test clicks a menu button after 0.4 s, and nothing happens. What is the best repair overall?
+ The app shows the button disabled until it works
- The test waits for three seconds before the click
- The test clicks with `force: true`
- The test starts with a faster machine
= People on slow phones have the same bug. Then Playwright waits by itself, too.
? You retry "click and check effect". For which button is this safe?
+ "Open menu" (stays open if clicked again)
- "Add to cart"
- "Show or hide password" (one button for both)
- "Place order"
= Only repeat what may happen twice. A toggle undoes itself, and the others count twice.

## Races on the client
? The user types "mu", then "lamp". The answer for "mu" arrives last and is shown. What is the best repair in the app?
+ Cancel or ignore answers that are not the newest
- Wait for 500 ms after each key before searching
- Ask the server to answer in the right order
- Clear the list before each new search
= Waiting makes it rarer, not impossible.
? Your test for this race passes. How do you show that it really tests the race?
+ Remove the protection in the app, and it must fail
- Run it 100 times, and it must pass each time
- Run it in all browsers, and it must pass
- Measure the time between the two answers
= "Passed for the right reason" needs a proof that it can fail.

## Controlling time
? The browser date is set to 2030 by `page.clock`. Login fails immediately. Why?
+ The page thinks that the server's new token is long expired
- The server refuses browsers that have a date in the future
- `page.clock` stops all of the requests of the page
- The login form needs the real time to be shown
= Only the page has the false time. Two clocks that disagree cause confusing failures.

## Isolation: what a new context does not isolate
? Each test has a new context, and yet tests fail together when run in parallel. What do you check first?
+ Whether they use the same account or the same records
- Whether they share cookies through the browser
- Whether they share local storage between contexts
- Whether each test starts its own browser
= A context separates the browser's state, not the server's.

## How many workers?
? 4 workers: 12 min, 0.2% failures. 8: 7 min, 0.2%. 16: 6.5 min, 3%. What do you choose?
+ 8
- 16
- 4
- 32
= From 8 to 16 you gain half a minute and pay with random failures. Use more machines instead.

## Tool comparison at depth
? "We need a login through a foreign domain, and a second tab." Which tool causes the most work, and why?
+ Cypress, since it runs inside the page
- Playwright, since it uses its own browser builds
- Selenium, since it follows a W3C standard
- All of them equally, since browsers forbid this
= Tabs and origins are its main limit. For other origins, `cy.origin` helps.

## Appium: where flakiness really comes from
? An Appium test is slow on one screen with a very long list. What is the likely reason?
+ Building the page source takes long there
- The device has too little storage left
- The server repeats each command three times
- The keyboard covers the list
= Each XPath query needs this snapshot. Prefer accessibility IDs.
? Tests fail only on one of 20 devices. What do you do?
+ Take the device out of the pool and examine it
- Put all of the failing tests into quarantine
- Raise the timeouts for all devices
- Repeat each test until it gets another device
= Quarantine devices, too: battery, storage, language and dialogs belong to the state.

## Ladders
? Mocked UI tests are green, production breaks, since the API renamed a field. What do you add?
+ A contract check that ties the mocks to the real API
- More mocked tests with more unusual data
- Real API calls instead of mocks in every UI test
- A retry when the page shows an empty field
= Generate mocks from the schema and verify the provider. Keep only the critical journeys fully real.
? A page object has 90 methods, and three teams change it daily. What do you propose?
+ Small component objects, owned by the design system team
- A base class with the 90 methods, that all can inherit from
- One page object per team, each with its own copy
- A rule that only one person may change the file
= The UI is made of components, so the helpers should be too. Who breaks the component repairs its helper.

## The basics behind this chapter
? An element is in the DOM and has a width of 0. What does Playwright's visibility check say?
+ Not visible
- Visible, since it is in the DOM
- Visible, if it has a text
- An error about the layout
= In the DOM, visible, clickable and working are four different moments.

## In depth: three flakes, three causes
? "Element is not stable", and the button pulses endlessly. What is the best solution?
+ Reduced motion in the test configuration
- `force: true` for this one click
- A longer timeout for this one click
- A pause until the pulse is over
= If the app respects this setting, you also test an accessibility function.

## Under fire: follow-ups with spoken answers
? "Your Playwright tests pass in WebKit, so Safari is covered." What do you answer?
+ "Mostly. Media, payment and system dialogs need real devices"
- "Yes, WebKit and Safari are the same program"
- "No, WebKit has nothing in common with Safari"
- "Yes, if we use the newest version of Playwright"
= WebKit is the engine, in a build of its own. Safari is more than that.
