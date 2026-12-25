# 13. Security, accessibility and mobile testing

**After this chapter you can:** include these three in any test strategy, with concrete checks.

```mermaid
mindmap
  root((Wider quality))
    Security
      Access control
      Injection
    Accessibility
      Keyboard
      Contrast
    Mobile
      Life cycle
      Upgrades
```

> [!TIP]
> **Remember:** Scanners find patterns. Only you know the rules.

Only test the security of systems you own or have written permission to test.

## How to study this chapter

Three separate risks that share one habit: think of a user you did not design for, such as an attacker, a person using a keyboard only, or a person on a weak phone network.

## Start with three ways checkout can fail

| Risk | Check | Expected result |
|---|---|---|
| Authorization | With two synthetic test accounts, ask the test API for each owner's order using each account | Each account can read only the order it is permitted to read |
| Accessibility | Complete checkout with Tab and Enter and check field names with a screen reader | A keyboard user can find and operate the controls |
| Mobile lifecycle | Background the app immediately after checkout and reopen it | Order status recovers without a second submission |

**Authentication** establishes identity. **Authorization** decides what that identity may do. **Accessibility** concerns whether people with different abilities can use the product. **App lifecycle** covers transitions such as foreground, background, and restart.

The checks need different evidence. Inspect focus and accessible names for the keyboard journey. For mobile recovery, verify both what the shopper sees and how many orders the server stored.

## Security

**What it is.** Making sure people can only do and see what they are allowed to, even when they try not to follow the rules.

**How it works.** Never trust what comes from the client. The server checks identity, rights and input on every request.

| Weakness | In plain words | A test |
|---|---|---|
| Broken access control | user A reaches user B's data | change the id in the request |
| Injection | input is run as a command | send quotes and code as data |
| XSS | your page runs another person's script | store `<img onerror>` and view it |
| Secrets exposed | keys in code or logs | scan the repository and logs |

### Step by step

1. Draw what comes in from outside.
2. Ask who could misuse each entry.
3. Test identity, permission per object, input and secrets.
4. Add scanners for dependencies and code.
5. Report privately with impact.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Check on the server | The UI can be bypassed |
| 2 | Allow lists beat block lists | Attackers find what you forgot |
| 3 | Scanners find only part | Authorization logic needs your own tests |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Testing only with your own account | Use two users and two roles |

### In detail

| Identity in a test environment | Request | Expected decision |
|---|---|---|
| Signed-in shopper A | Read A's order | Allow |
| Signed-in shopper B | Read A's order | Refuse |
| Unauthenticated caller | Read A's order | Require authentication or refuse |

An **access control matrix** lists who can perform each action on each kind of resource. Seed synthetic orders and check the application’s own policy. Verify what the service returns and that it records no unauthorized change. Keep examples scoped to the test environment and accounts you provisioned.

```mermaid
flowchart LR
  C["Commit<br/>secret scan"]:::sys --> P["Pull request<br/>SAST, SCA, authorization matrix"]:::key --> N["Nightly<br/>DAST"]:::sys --> R["Release<br/>monitoring"]:::good --> Y["Yearly<br/>penetration test"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Threat modeling** asks four questions: What are we building? What can go wrong? What will we do? Did we do well? **STRIDE** helps with the second: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.

| Risk | What it is | Test | Defense |
|---|---|---|---|
| Broken access control | Reading another user's data (IDOR), calling admin functions | User × role × object matrix | Check on the server for every request |
| SQL injection | Input becomes part of a query | `' OR '1'='1` in inputs; code review | Parameterized queries |
| XSS | Input runs as script in someone's browser | `<img src=x onerror=alert(1)>` in stored fields | Output encoding, CSP |
| CSRF | Another site triggers an action with the user's cookie | Send without the token or from another origin | SameSite cookies, tokens |
| SSRF | The server is made to call internal addresses | A URL field pointing at internal or metadata addresses | Allow-list, network rules |
| Authentication flaws | Guessing, weak reset, fixed session | Rate limits, token expiry, logout | MFA, short sessions |
| Misconfiguration | Debug on, public bucket | Configuration scan | Secure defaults as code |
| Vulnerable dependencies | Known holes in packages | Dependency scan | Updates, SBOM |
| Data exposure | Too many fields, secrets in logs | Inspect responses and logs | Minimal output, redaction |

**Tools by moment:** SAST reads code (pull request; many false positives). SCA checks dependencies (pull request and daily). Secret scanning (before commit). DAST attacks a running app (nightly). Penetration tests by people (yearly or on major change).

**Authorization is best automated by you.** Scanners do not know your business rules. Generate the matrix, so a new endpoint without a rule fails the build.

**Authentication and authorization:** who you are, and what you may do. **Hashing** is one-way, **encryption** is reversible with a key, **encoding** is only a format. Passwords need a slow, salted hash such as Argon2 or bcrypt.

**Test data privacy:** avoid real personal data. If it is needed: minimize, mask, limit access and set expiry. Remember traces, videos and logs, which can contain it too.

### The attacks, one level deeper

**IDOR, the one to know best.** You are logged in and open `/invoices/1001`. You change the address to `1002` and see another customer's invoice. The server checked *that you are logged in*, but not *that this invoice is yours*. No scanner finds it, because the answer is a perfectly normal 200. Random IDs make guessing harder, but they are not protection: IDs leak through links, logs and exports.

A matrix that finds it automatically:

```ts
const actors = ['owner', 'sameTeam', 'otherTenant', 'anonymous'] as const;
const rules = {
  'GET /invoices/:id':    { owner: 200, sameTeam: 200, otherTenant: 404, anonymous: 401 },
  'DELETE /invoices/:id': { owner: 204, sameTeam: 403, otherTenant: 404, anonymous: 401 },
} as const;

for (const [endpoint, expected] of Object.entries(rules)) {
  for (const actor of actors) {
    test(`${actor} ${endpoint} -> ${expected[actor]}`, async () => { /* call and compare */ });
  }
}

test('every endpoint in the API description has a rule', async () => {
  expect(Object.keys(rules).sort()).toEqual(await endpointsFromOpenApi());
});
```

The last test is the staff part: a new endpoint *cannot* be added without someone deciding who may use it.

**SQL injection, seen from the inside.** The code builds text: `"SELECT * FROM users WHERE name = '" + name + "'"`. With the input `' OR '1'='1`, the database receives `WHERE name = '' OR '1'='1'`, which is true for every row. A parameterized query sends the query and the value *separately*, so the value can never become part of the command. "Escaping the quotes" is the weak answer: it is easy to miss one place.

**XSS in three kinds.** *Stored:* the script is saved, for example in a comment, and runs for everyone who reads it. *Reflected:* it comes from the link and is shown at once. *DOM-based:* the page's own JavaScript writes it with `innerHTML`, and the server never sees it. React escapes by default; the holes are `dangerouslySetInnerHTML` and links that begin with `javascript:`. Test: save a harmless marker such as `<img src=x onerror="window.__xss=1">`, open every page that shows this field, and check that `window.__xss` is undefined. Do not forget emails, PDF exports and the admin area.

**SSRF.** "Enter the URL of your avatar." The attacker enters an *internal* address. Your server fetches it from inside your network, where no firewall stops it. In clouds, the metadata address `169.254.169.254` could hand out credentials. Test internal addresses, redirects to internal addresses, and other schemes such as `file://`.

**Hashing passwords: why slow?** A normal hash such as SHA-256 is fast: a graphics card tries billions per second. Argon2 and bcrypt are slow on purpose, so an attacker manages perhaps thousands. The *salt*, a random value per user, makes equal passwords look different, so that one prepared table does not break all.

### Say it in an interview

"My first security tests are authorization ones: can one user reach another's objects, or a lower role do a higher role's action."

Then they usually push:

- **"How do you prevent XSS?"** Encode output for its context, avoid raw HTML, and add a content security policy as a second layer.

## Accessibility

**What it is.** A product that people can use with a keyboard, a screen reader, low vision or other limits.

**How it works.** **WCAG** is the standard, built on four ideas: perceivable, operable, understandable, robust. Screen readers read the role and name of each element.

### Step by step

1. Use the keyboard alone through the main flow.
2. Check focus order and visibility.
3. Check names and roles with a screen reader or the accessibility tree.
4. Check contrast and zoom.
5. Add automated scans to CI.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Native elements first | A real `button` has keyboard support built in |
| 2 | Every control needs a name | Icons need labels |
| 3 | Do not rely on colour alone | Add text or shape |
| 4 | Automated pass is not accessible | Manual checks remain |

### In detail

| Action | Observe |
|---|---|
| Tab to a checkout field | The focus indicator is visible and focus order is logical |
| Hear the field in a screen reader | Its name describes the purpose |
| Submit an incomplete form | The error is perceivable and the user can fix it |

**Focus** is the element currently receiving keyboard input. An **accessible name** is the label assistive tools can expose. A scan can find some missing properties. To test checkout use, try a full keyboard journey and compare the order, labels, and error recovery to what a shopper needs.

```mermaid
mindmap
  root((WCAG))
    Perceivable
      Contrast
      Alternative text
    Operable
      Keyboard
      Visible focus
    Understandable
      Clear errors
    Robust
      Role, name, state
```

It means people with disabilities can use the product. It is often a legal requirement, and it improves locators and usability for everyone.

**WCAG** has four principles: perceivable, operable, understandable, robust. **Level AA** is the usual target.

```ts
import AxeBuilder from '@axe-core/playwright';

test('checkout has no detectable accessibility violations', async ({ page }) => {
  await page.goto('/checkout');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toEqual([]);
});
```

Automated rules find only part of the problems. They cannot judge whether alternative text makes sense. Also check by hand:

1. Use only the keyboard: everything reachable, order logical, focus visible, no traps.
2. Screen reader (NVDA, VoiceOver, TalkBack): name, role and state are announced.
3. Zoom to 200% and reflow at 320 pixels width.
4. Text contrast: at least 4.5:1, or 3:1 for large text.
5. Errors: described in text, not only by color, and announced.
6. Reduced motion is respected.

Use native elements first: `<button>` gives focus, keyboard and role for free. Bad ARIA is worse than none.

**Rolling it out:** record the current violations as a baseline, block *new* ones, repair by user impact, fix shared components first, and train designers.

### Accessibility, one level deeper

**Who benefits, concretely?** A blind person with a screen reader. Someone with tremor who uses only the keyboard. Someone who is deaf and needs captions. But also: a broken arm, bright sunlight on the display, a noisy train. Permanent, temporary, situational.

**What a screen reader hears:**

| Code | Announced | Problem |
|---|---|---|
| `<div class="btn" onclick>` | "Save" | Not a button, not reachable by keyboard |
| `<button><svg/></button>` | "button" | What does it do? |
| `<button aria-label="Delete order 12">` | "Delete order 12, button" | Good |
| `<input placeholder="Email">` | Maybe "Email" | Disappears when typing, low contrast. Use a `<label>` |
| Error only as red border | Nothing | The user does not learn that something failed |

**A dialog, the standard test case.** When it opens, focus moves inside. Tab stays inside. Escape closes it. Afterwards, focus returns *to the button that opened it*. The page behind cannot be reached. This can be automated without axe:

```ts
await page.getByRole('button', { name: 'Delete' }).press('Enter');
const dialog = page.getByRole('dialog', { name: 'Delete order?' });
await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
await page.keyboard.press('Escape');
await expect(page.getByRole('button', { name: 'Delete' })).toBeFocused();
```

**Dynamic content.** "3 results found" appears after the search. A sighted person sees it, a screen reader stays silent, unless the area has `role="status"`. Such an area is also the best thing to wait for in your tests: one fix, two benefits.

**What does axe find?** Missing labels, contrast, invalid ARIA. Not: whether "image123" is a useful description, whether the order makes sense, or whether the process can be completed. Studies give different shares, often between a third and a half of the problems. So say "part of them", not a precise number.

### Common mistakes

- Trusting an automated scan as proof.
- Never trying the keyboard alone.
- `aria` labels added where a native element would do.

### Say it in an interview

"I automate what rules can detect, check keyboard and screen reader by hand on key flows, and role-based locators make tests push for better markup."

## Mobile

**What it is.** Testing apps on phones, where the network, battery, screen and operating system vary.

**How it works.** Test logic in unit tests, screens on emulators, and device-specific risks on a few real devices chosen from your users' data.

### Step by step

1. Pick devices and OS versions from usage data.
2. Test logic without a device.
3. Run UI journeys on emulators.
4. Run risky cases on real devices.
5. Watch crash reports after release.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Old app versions stay installed | APIs must remain compatible |
| 2 | Releases cannot be rolled back quickly | Use feature flags and staged rollout |
| 3 | Network and interruptions are normal | Test them |

### In detail

| Change during checkout | State you should verify afterward |
|---|---|
| Rotate the device | Current form data and focus where appropriate |
| Background then reopen the app | Reliable order status |
| Lose connectivity during submit | Recoverable status and one durable order |

A **lifecycle transition** changes whether the app is active, backgrounded, or restarted. Capture the known state before the transition and the expected state after it. For a test interrupted during checkout, the UI alone may report a retry even though the server completed the first request. Count the durable order and verify the recovery message.

```mermaid
stateDiagram-v2
  [*] --> Foreground: launch
  Foreground --> Background: home or call
  Background --> Foreground: return
  Background --> Killed: system needs memory
  Killed --> Foreground: relaunch, is state restored?
```

What differs from web:

| Area | Test |
|---|---|
| Life cycle | Background and return, killed by the system, rotation, incoming call |
| Network | Offline, slow, switch Wi-Fi to cellular in the middle of a request |
| Permissions | Denied, denied forever, revoked later |
| Fragmentation | OS versions, screen sizes, manufacturers |
| Install | Fresh, *upgrade from an old version with data*, low storage |
| Push and links | App closed, open, logged out |
| Resources | Battery, memory, start time, app size |
| Releases | Store review, staged rollout; users stay on old versions |

You cannot roll back an installed app. So use server-side flags, staged rollout, crash monitoring, a minimum-version mechanism and APIs that support old clients.

**Device selection:** use your own analytics. Cover the most used combinations, plus the oldest supported OS, one low-memory device and one large screen. Emulators on pull requests, a small real-device set before release, wider coverage in a device cloud.

**Strategy:** business logic in unit tests, screens in component or screenshot tests, a few journeys in Appium, exploratory sessions on real devices.

### Mobile, one level deeper

**Why does the system kill apps?** Memory is limited, and the app in front has priority. The user writes a long message, answers a call, comes back, and the text is gone. For the user it looks like a bug, for the developer it "works". You can provoke it: on Android, activate "Don't keep activities" or use `adb shell am kill <package>` while the app is in the background.

**The upgrade test, step by step.** (1) Install the version from six months ago. (2) Log in and create data, including unsent offline data. (3) Install the new version *over* it. (4) Start: is the user still logged in, was the local database converted, is the unsent data still there? (5) Repeat with a jump over several versions, because users skip updates. A crash at step 4 is the worst mobile bug of all: the app no longer starts, and you cannot reach the user with a fix except through the store.

**A staged rollout, with a decision rule.** 1% on day 1, then 5, 20, 50 and 100. Stop when crash-free sessions fall below, for example, 99.5%, or below the old version by more than 0.2 points. At 1% of 100,000 users you have 1,000, which is enough to see a crash at start, and not enough for a bug on one rare device.

**Native, hybrid or cross-platform:**

| Type | Consequence for tests |
|---|---|
| Native (Swift, Kotlin) | Two code bases: business rules are tested twice, or shared through the API |
| React Native, Flutter | Logic once. Flutter draws its own controls, so check that identifiers reach the accessibility tree |
| WebView | Switch the context in Appium. The browser version depends on the device |

### Common mistakes

- Testing on one new phone and fast wifi.
- Never interrupting the app with a call, a lock or lost network.

### Say it in an interview

"The big difference from web is that we cannot take a release back, so compatibility and staged rollout matter."

## Under fire: follow-ups with spoken answers

**"Which security bug would you look for first in our product?"**
"Access control between customers. It's common, serious, and no tool finds it for you. I'd take two test tenants and call every endpoint of one with the token of the other. That's a day of work and covers the whole API."

**"The API returns 403 correctly. Is it secure?"**
"For this request. I'd also check the other ways to the same data: the list endpoint, search, export, GraphQL, notifications by email. Teams often protect the detail page and forget the export."

**"We passed the automated accessibility check. Are we done?"**
"No. That proves the absence of certain mistakes. I'd take the keyboard, and try to buy something. Ten minutes, and in my experience this finds more than the scan. For the important journeys I'd want at least one session with a person who really uses a screen reader."

**"Accessibility isn't in the budget."**
"Then I'd make it cheaper. Most problems come from a few shared components. If we repair the button, the form field and the dialog in the design system, every team gets it for free. And I'd ask the legal team, since in many markets it's required by law, for example by the European Accessibility Act."

**"Which devices do you test on?"**
"The ones our users have. I take our analytics and choose until I cover about 80% of the sessions with few combinations. Then I add the extremes: oldest supported system, least memory, and a manufacturer that changes Android strongly, because those stop background work aggressively. And I review the list each quarter."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| Security testing? | "We run OWASP ZAP" | "Tools for known patterns, a generated matrix for our own rules, and people for the rest." |
| Mobile bug in production? | "We release a hotfix" | "We turn off the feature on the server. A store release takes days, and some users never update." |

## Questions with model answers

**How do you add security testing with no security team?** Start with cheap, high-value checks: secret and dependency scans, an authorization matrix in API tests, a one-page threat model for risky features. Fix the process for handling findings before adding more scanners.

**A scanner reports 900 issues.** Do not send them all to the teams. Remove false positives and duplicates, rank by exposure and exploitability, block only new serious ones, and plan the old ones with owners.

**How do you test offline sync?** Define the conflict rule first. Then test edits on two devices offline, reconnect in both orders, interrupted sync, clock differences, duplicates and schema change between versions.

## Check yourself

1. Why does a scanner miss an IDOR?
2. What does automated accessibility testing not find?
3. Why does mobile need upgrade tests?
