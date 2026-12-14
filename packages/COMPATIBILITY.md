# Kofu 2.0.2 compatibility and verification

The [quickstart](QUICKSTART.md) uses `@codecomeup/create-kofu-app@2.0.2` and `@codecomeup/kofu@2.0.2`. The [application API](API.md) lists the public imports. The earlier unscoped `kofujs` package uses a different API. When migrating, keep the old application running and verify one route at a time against the same backend behavior.

## What can replace React today?

MongoDB, Express, Node, REST controllers, JWTs, styles and service modules can stay in place. Replace the React entry, Decision view functions, hooks and React Router. The [Goat Cafe client](examples/cafe) uses `mount`, Komponent classes, Kofu tags, explicit state, guarded nested routes, per-session state and client navigation. [The comparison](server/tests/cafe.mamba) builds the reference and replacement clients against the same backend source in disposable copies. Each gets an isolated MongoDB database. The fixture uses a generated secret and real MongoDB in place of the original memory setup.

The original browser assertions cover sign-up, bad and good logins, category keyboard selection, adding and removing line items, totals, checkout, order history and logout across the suite at 390, 834 and 1440 pixels. The comparison inspects the module graph and checks the paid order in MongoDB. Kofu also checks category and cart retention on Back, menu request counts, and receipt deep links. The suite rejects a cart write, reloads the saved order and checks a protected URL after logout. Test expired credentials and interruption during checkout separately. A passing comparison covers those tested journeys. It does not establish React API compatibility.

The [Todo app](core/tests/fixtures/todos) exercises server rendering, in-place hydration, write recovery, viewer isolation, conflicts and restart. Its anonymous session model cannot substitute for the JWT exercises in the course.

## Framework coverage

| Area | Working evidence | Missing or unverified |
| --- | --- | --- |
| Components | Keyed children, prop updates, state updaters, scheduled rendering, mount, update, cleanup and retained input focus | General MambaView vnode support, delegated event maps, computed fields, watchers, explicit batch and resurrection hooks |
| Data | Events, model validation, collection ordering, JSON persistence, shared stores, derived values and batched rendering | Complete course-specific REST adapters and fixtures for each backend |
| Navigation | Nested layouts, typed parameters and search, loaders, redirects, guards, named links, preloading, pending and error states, Back and Forward | File-based route generation and compiler-derived struct validators |
| Queries | Per-request cache, deduplicated reads, background refresh, invalidation, optimistic rollback and opt-in transfer | Verify real offline reconnection and multi-user stress cases in the project suite |
| Server | Express, named actions, generated browser bindings, validation callbacks, session context and HTML escaping | Automatic runtime struct validation, reusable form state, route rendering modes and streaming |
| Tooling | Two minimal starters, CLI, esbuild, strict dual-parser tests and a separate webpack client | Generator test setup, Vite integration, SPA and API variants, devtools |
| Performance | Identity and scheduling tests, [browser budgets and keyed list comparisons](PERFORMANCE.md), concurrent reads of installed applications | Repeat under representative traffic, backends, low-end devices and network conditions. |

## Course verification

The [course](https://mambascript.org/learn/) uses Kofu in the nine lessons below. The [course runner](server/tests/course.mamba) extracts the marked MambaScript modules directly from the lesson sources, compares the strict parsers, bundles them with the packaged framework and opens each in Chromium. Each [lesson check](examples/course) includes its own walkthrough and executable assertions. No test contacts a payment or AI provider.

| Lesson | Kofu implementation | Behavior to prove |
| --- | --- | --- |
| 4.10 | Komponent props, event callbacks, stable keys, controlled draft, functional updates | Deleting a sibling retains the correct note and focus. Compare repeated replacement updates with updater functions. Derive the count. |
| 4.11 | Lifted state, fixture load on mount, cleanup on unmount | Both children update after one toggle. Ignore late results and stop timers. Exercise loading, empty, error and ready states. |
| 4.12 | JWT Todo with the original REST contract | Register, sign in, create, rename, toggle, remove, reload, reject expired credentials and isolate two accounts. |
| 4.13 | Independent spellbook with forms and keyed records | Use a second schema, preserve edits after sorting and handle validation failures. |
| 10.1 | Authenticated form and validation feedback | Check invalid inputs, denied requests and absence of server secrets from the client bundle. |
| 10.2 | Checkout, return route and entitlement refresh | Use sandbox fixtures. A redirect cannot grant access. A repeated verified event grants access once. |
| 10.3 | Controlled prompt, streaming response and cancellation | Use a deterministic service adapter. Handle cancellation, network failure and a denied request. |
| 12.2 | Explicit submission state and request identity | Double-click, delay a response and retry a failed submission without duplicating a write. |
| 12.4 | Recovery screens, accessible controls and mobile layout | Verify loading, empty, offline and retry states by keyboard at phone and desktop widths. |

The JWT exercise runs the printed server against isolated MongoDB. The spellbook and capstone exercises use controlled HTTP fixtures. The payment fixture starts after verification and uses the printed checkpoint model. Provider authentication, real charges and live AI output are outside these tests. The course retains MambaView for 4.7 and Decision as optional interoperability reading in 3.17.

## 99 application checks

The original 20 applications below and 79 [focused interaction labs](examples/projects/README.md#focused-interaction-labs) run in the project suite. Each project has a separate acceptance test. The [Todo app](core/tests/fixtures/todos) and [Goat Cafe client](examples/cafe) run separately.

Goat Cafe, Todo, the docs and the starters are separate checks. Each numbered application must build from a fresh generator install and pass its own browser test. Use original implementations, fictional data and local adapters. The IDs correspond to the project list, not the recording order.

| ID | Application | Required proof |
| --- | --- | --- |
| 02 | Quiz | Score three questions by stable ID, ignore repeated clicks and reset all answers. |
| 15 | Snippet manager | Filter by two tags and copy the original text with indentation intact. |
| 07 | Expense tracker | Move a transaction between categories and preserve the total in cents. |
| 04 | Portfolio builder | Edit a project and verify the preview and exported page agree after refresh. |
| 11 | Image caption editor | Fit a multiline caption and verify that the exported image contains every line. |
| 01 | Bookstore | Paste a filtered URL, open a book and restore the shelf with Back. |
| 13 | Short links | Resolve a valid code and return a genuine HTTP 404 for an unknown one. |
| 09 | Weather | Delay city A, select B and keep the latest result after both requests finish. |
| 27 | Course player | Finish a lesson and resume at the next incomplete lesson after signing in again. |
| 97 | Recommendations | Explain each matching tag and remove completed lessons from suggestions. |
| 30 | Inventory | Reject an excessive withdrawal without a negative balance or a partial write. |
| 38 | Cinema seats | Race two viewers for one seat and verify one receipt and one conflict. |
| 43 | Invoice editor | Round line items in cents and reconcile the printable total. |
| 39 | Scheduling | Preserve the booked instant across a daylight-saving transition. |
| 26 | Offline store | Add an item offline, reconnect and recheck stock before checkout. |
| 34 | Live chat | Reconnect twice without losing or duplicating messages. |
| 84 | Kanban board | Reject a move and restore the card, draft and keyboard focus. |
| 64 | Data dashboard | Select a series by keyboard and reconcile totals in both the chart and table. |
| 23 | Map explorer | Zoom and regroup points while preserving the sum of the cluster counts. |
| 75 | Music queue | Shuffle a full queue without repeats and restore the previous track. |

[Run a preview or a selection of tests](examples/projects/README.md). The [catalog](examples/projects/catalog.json) drives the test runner. Every listed project must build and pass its own `acceptance.mamba` test. The browser checks use fictional data and local services. See the application guide for persistence limits.

## Run the checks

Install the workspace and Chromium as described in [the setup guide](README.md). Supply an absolute `KOFU_CAFE_DIR` pointing to the Goat Cafe checkout with its dependencies installed, including Mongoose. Use a disposable `TEST_MONGO_URI` and set `KOFU_COURSE_DIR` to the absolute path of the MambaScript course sessions. Keep these values in the local environment.

- `npm --prefix packages run verify` runs automated behavior checks for the implemented examples.
- `npm --prefix packages/server run test:course` runs all nine lessons with the archive from `npm --prefix packages run launch:build`. Append `-- 4.12` to run one lesson.
- `npm --prefix packages run readiness` checks project coverage and runs the required course proofs. It fails on missing work or reintroduced React dependencies.
- `npm --prefix packages run release:check` requires both and enforces the core size and hydration budgets. No command publishes packages. Inspect the recorded behavior and benchmark results alongside the compatibility limits above. The private workspace preview uses local package aliases. Verify registry installs separately in a fresh project with `npm ls @codecomeup/kofu mambascript` and `npm run build`.
