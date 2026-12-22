## Security
? Why does a scanner miss an IDOR?
+ The response is a normal 200, and the tool does not know who owns the object
- Scanners cannot log in, so they never reach pages behind the login
- IDOR happens only in the browser, where scanners do not run scripts
= Only you know the business rule. Generate a matrix of user × role × object.
? How do you make sure that no new endpoint is left without an access rule?
= A test compares the list of rules with all endpoints of the API description, and fails if one is missing.
? What really prevents SQL injection?
+ Parameterized queries
- Escaping quotes by hand
- Hiding error messages
= The value travels separately and can never become part of the command.
? Hashing, encryption, encoding: explain the difference.
= Hashing is one-way, encryption is reversible with a key, encoding is only a format that anyone can reverse.
? Why should password hashing be slow?
= So that an attacker with a stolen database can try only few guesses per second. A salt also makes equal passwords look different.

## Accessibility
? What can an automated check not judge?
= Whether a text alternative makes sense, whether the order is logical, and whether the task can really be completed.
? When a dialog closes, where must the focus go?
+ Back to the element that opened it
- To the first link at the top of the page
- Nowhere, the browser takes care of it
= Otherwise keyboard and screen reader users lose their place.
? Why does `role="status"` help users and tests at once?
= A screen reader announces the change, and the test has a visible, meaningful state to wait for.

## Mobile
? Why does mobile need upgrade tests?
= Users install over an old version with existing data. A failed conversion can stop the app from starting, and you cannot roll back an installed app.
? How do you react fastest to a serious bug in a released app?
+ Turn the feature off on the server
- Release a hotfix in the store
= A store release takes time, and some users never update.
? The app was killed in the background. What do you check after the return?
= That the state is restored: the entered text, the position, the login.

## Under fire: follow-ups with spoken answers
? The detail page returns 403 correctly. Which other ways to the data do you check?
= Lists, search, export, GraphQL, notifications and emails.
? How do you choose test devices?
= From your own analytics, about 80% of sessions with few combinations, plus extremes: oldest system, least memory, a strongly modified Android.

## Questions with model answers
? A scanner reports 900 issues. What do you do?
= Remove false positives and duplicates, rank by exposure and exploitability, block only new serious ones, plan the rest with owners.
