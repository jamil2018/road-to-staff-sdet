## Security
? You have time for one automated security check in your API tests. Which one finds what tools cannot?
+ Each role against each endpoint and foreign object
- Known attack strings in every text field
- Old versions of packages in the lock file
- Missing security headers in the responses
= Only you know who may see what. Scanners cover the other three quite well.
? The API returns the password hash, though the page does not show it. What is this?
+ Data exposure
- Cross-site scripting
- CSRF
- SSRF
= Hidden in the interface is not hidden. Look at the raw response.
? A forged page makes the browser of a logged-in user send a transfer request. What protects best?
+ SameSite cookies and an anti-CSRF token
- Output encoding and a content security policy
- Parameterized queries in the transfer service
- A slow, salted hash for the session cookie
= The browser attaches the cookie by itself. The token is something the foreign page does not know.
? How should passwords be stored?
+ Hashed with Argon2 and a salt per user
- Encrypted with a key kept in a vault
- Hashed with SHA-256 and one common salt
- Encoded in Base64 inside a private table
= Slow and salted. Encryption can be reversed by anyone who gets the key, and SHA-256 is far too fast.
? The developer replaces invoice numbers by random UUIDs to repair an IDOR. Is it repaired?
+ No, the ownership check is still missing
- Yes, since nobody can guess a UUID
- Yes, if the UUIDs are long enough
- No, since UUIDs are slower to look up
= IDs leak through links, logs and exports. Guessing gets harder, access does not become forbidden.
? "Enter the URL of your profile picture." Which test is specific to this feature?
+ A URL that points to an internal address
- A user name that contains a quote character
- A picture with a very long file name
- A request without the session cookie
= SSRF: the server fetches it from inside your network. Also test redirects to internal addresses.
? A comment is saved with `<img src=x onerror="window.__xss=1">`. Where do you look for the effect?
+ On each page that shows it, including the admin area
- In the answer of the request that saved the comment
- In the database, where the text should be missing
- On the page where the comment was written
= Stored XSS strikes wherever the field appears. Saving the text is fine, if every output encodes it.

## Accessibility
? `<div class="btn" onclick="save()">Save</div>` works with the mouse. What is the best repair?
+ Use a `<button>`
- Add `role="button"`
- Add `tabindex="0"`
- Add `aria-label="Save"`
= The native element gives role, focus and keyboard at once. Each of the others repairs only a part.
? A dialog closes with Escape. What do you check next?
+ The focus returns to the button that opened it
- The focus moves to the top of the page
- The dialog is removed from the source code
- The page behind it is loaded again
= Otherwise a keyboard user loses the place on the page.
? "12 results found" appears after a search, and a screen reader says nothing. What is missing?
+ `role="status"` on the area
- `alt` text on the results
- A higher contrast of the text
- A `<label>` for the search field
= Changes outside the focus are announced only in live regions. Your test can wait for the same area.
? A site has 800 old accessibility violations. How do you start?
+ Save them as a baseline, block new ones, repair shared components
- Block all merges until the number of violations is zero
- Turn off the rules that report the most violations
- Repair page by page, in alphabetical order
= Stop the growth first. One repaired component fixes hundreds of places.

## Mobile
? A user writes a long text, takes a call, returns, and the text is gone. How do you reproduce it reliably?
+ Kill the app's process while it is in the background
- Turn the device while the text is being written
- Switch from Wi-Fi to cellular during the call
- Install the app again and write the same text
= The system kills background apps when memory is short. `adb shell am kill` or "Don't keep activities" provokes it.
? The new version works perfectly after a fresh install, but crashes for many users. Which test was missing?
+ Installing over an old version that has data
- Installing on a device with a larger screen
- Installing without a network connection
- Installing on the newest version of the system
= The local database must be converted. Also test a jump over several versions.
? A severe bug appears in the installed app. What gives the fastest relief?
+ Turning the feature off on the server
- Publishing a corrected version in the store
- Removing the app from the store
- Asking the users to install the old version
= You cannot roll back installed apps, a review takes time, and some users never update. The flag must have been built in beforehand.
? How do you choose the devices for the tests?
+ From your analytics, plus the extremes
- The five newest models of each brand
- Those that the developers have on their desks
- As many as the device cloud offers
= Cover most sessions with few combinations, then add the oldest system, little memory and a large screen.

## Under fire: follow-ups with spoken answers
? "The invoice page returns 403 for strangers, so invoices are safe." What do you check next?
+ Export, search and lists that contain the same data
- Whether the 403 page contains a correct error text
- Whether the page also returns 403 after a restart
- How long the invoice page needs to answer 403
= Teams protect the detail page and forget the other ways to the same data.
