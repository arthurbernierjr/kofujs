# Kofu application lab

Each numbered folder holds a MambaScript application and its Chromium acceptance test. Start with the [workspace setup](../../README.md). Build the local preview archive, then choose a project by its two-digit ID.

```sh
npm --prefix packages run launch:build
npm --prefix packages/server run projects -- preview 15
```

Open the printed loopback address. Stop the preview with Ctrl+C. The preview builds a temporary project from the packaged generator and removes that project when you stop it. Edit the numbered source folder and restart to pick up changes. A new port has its own browser storage.

To run the snippet and expense tests together or the full catalog, use the following commands.

```sh
npm --prefix packages/server run projects -- 15 07
npm --prefix packages/server run projects
```

## Applications

| ID | Start with | Try this |
| --- | --- | --- |
| 15 | [Snippet manager](15/app/Home.mamba) | Combine tags, save a multiline snippet and paste the result into an editor. |
| 07 | [Expense tracker](07/app/Home.mamba) | Select a transaction’s category and move it. Watch the subtotals and the total. |
| 02 | [Quiz](02/app/Home.mamba) | Repeat an answer and reset the quiz. |
| 04 | [Portfolio builder](04/app/Home.mamba) | Edit the portfolio and open the downloaded HTML offline. |
| 11 | [Caption editor](11/app/Home.mamba) | Drop a local photo into the file picker, write up to ten lines and export a square PNG. |
| 01 | [Bookstore](01/app/Home.mamba) | Filter the shelf, paste the URL into a new tab, open a book and go Back. |
| 13 | [Short links](13/app/Home.mamba) | Create an alias for a local guide and compare the redirect with a missing alias. |
| 09 | [Weather](09/app/Home.mamba) | Select slow Seabrook and immediately switch to Fairhaven. |
| 27 | [Course player](27/app/Home.mamba) | Use a throwaway study pass, finish a lesson and sign back in. |
| 97 | [Recommendations](97/app/Home.mamba) | Combine interests and finish the top match. |
| 30 | [Inventory](30/app/Home.mamba) | Try withdrawing more than the available stock. |
| 38 | [Cinema seats](38/app/Home.mamba) | Open two browser profiles and try to reserve the same seat. |
| 43 | [Invoice editor](43/app/Home.mamba) | Add small amounts and compare per-line rounding with the print preview. |
| 39 | [Scheduling](39/app/Home.mamba) | Compare both occurrences of 1:30 AM in New York and switch to UTC. |
| 26 | [Offline store](26/app/Home.mamba) | Disconnect after loading, queue an order, sell the last print in another profile and reconnect. |
| 34 | [Live chat](34/app/Home.mamba) | Send messages between two windows and reconnect. The room displays the latest 50 messages. |
| 84 | [Kanban board](84/app/Home.mamba) | Edit a title and use Alt+Right twice without moving focus. |
| 64 | [Data dashboard](64/app/Home.mamba) | Select a series with the keyboard and check the numbers against the table. |
| 23 | [Map explorer](23/app/Home.mamba) | Zoom into the fictional bay and count the grouped markers again. |
| 75 | [Music queue](75/app/Home.mamba) | Play a synthesized melody, shuffle the remaining tracks, then go forward and back. |

## How the examples run

The [runner](../../server/tests/release.mamba) creates an independent basic starter for each ID, copies the [shared view helpers](common/studio.mamba) and stylesheet for the new examples, then overlays that application's source. The quiz remains self-contained. Every build installs from the local Kofu archive. Each check exercises the production build and checks for horizontal overflow at phone width.

Use fictional data. The browser stores local drafts and records where the example demonstrates persistence. The server examples use process memory, so restarting the server clears shared records. The study pass is a demonstration of progress lookup. The single-process inventory, seat and order examples would need durable atomic storage before running across multiple workers. The offline exercise queues orders after the page is open. It does not install an offline application shell. The weather service uses deterministic observations and delays. No external provider account is needed.

## Focused interaction labs

These 79 compact Kofu examples each isolate one rule with fictional data. Use the buttons in any order or follow the test sequence in the numbered folder. The browser checks the displayed result, reset and narrow layout. These are local exercises. Approval, permissions, transfers, media, chat and prediction examples model state changes only. They do not connect to providers, capture media or secure accounts. Use only sample data. The full Todo and Goat Cafe suites separately exercise server and database behavior.

| ID | Example | Controls and final test result |
| --- | --- | --- |
| 03 | [Student portal](03/app/Home.mamba) | Switch learner → Earn five · Ari · 70 |
| 05 | [Blog publishing](05/app/Home.mamba) | Guest view → Publish · Published · Night sky |
| 06 | [Recipe scaling](06/app/Home.mamba) | Double → Halve · 2 servings · 150 g rice |
| 08 | [Workout streak](08/app/Home.mamba) | Log workout → Next day → Skip a day · Day 4 · streak 1 |
| 10 | [News desk](10/app/Home.mamba) | Sync local → Lose remote feed · Harbor, Studio · feed offline |
| 12 | [Sign-in redirect simulator](12/app/Home.mamba) | Request lesson → Cancel → Approve · Lesson 4 |
| 14 | [Notebook](14/app/Home.mamba) | Add paragraph → Undo paragraph · Outline |
| 16 | [Meal planner](16/app/Home.mamba) | Add salad → Add pasta · 35 g · 1 tbsp olive oil |
| 17 | [Menu availability](17/app/Home.mamba) | Toggle soup · Soup available · edits 2 |
| 18 | [Budget envelopes](18/app/Home.mamba) | Move ten to art → Move ten to food · 60 food · 30 art · 10 free |
| 19 | [Newsletter outbox](19/app/Home.mamba) | Unsubscribe → Send issue → Subscribe · Subscribed · sent 1 |
| 20 | [Linked wiki](20/app/Home.mamba) | Rename guide → Restore title · Index → Guide |
| 21 | [Documentation checks](21/app/Home.mamba) | Build page → Remove operand → Repair · Ready · #addition |
| 22 | [Nearest stops](22/app/Home.mamba) | Move halfway → Move east → Move west · Pier · 2 |
| 24 | [Quiz buzzer](24/app/Home.mamba) | Ari answers → Close round → Jo answers · Ari |
| 25 | [Tic-tac-toe replay](25/app/Home.mamba) | X takes left → O takes center → Replay · XO- · moves 2 |
| 28 | [Task sorter](28/app/Home.mamba) | Draft on Read → Reverse list · Write · Read chapter |
| 29 | [Job board](29/app/Home.mamba) | API → UI · Web |
| 31 | [Social circles](31/app/Home.mamba) | Leave Art → Join Art · Ink, Loop |
| 32 | [Photo carousel](32/app/Home.mamba) | Move cover to end · 1 Sea · 2 Sun |
| 33 | [Reply thread](33/app/Home.mamba) | Remove parent → Focus reply · Missing post · → Welcome |
| 35 | [Learning path](35/app/Home.mamba) | Score 60 → Score 90 · Open units · 1, 2 |
| 36 | [Hotel calendar](36/app/Home.mamba) | Request nights 2–3 → Request nights 3–4 · 2 stays |
| 37 | [Table bookings](37/app/Home.mamba) | Release table 2 → Reserve table 2 · Tables held · 4, 2 |
| 40 | [Grocery substitutions](40/app/Home.mamba) | Suggest pears → Decline → Accept · Basket · 325 cents |
| 41 | [Transfer ledger](41/app/Home.mamba) | Transfer five → Restore service · 45 · 25 |
| 42 | [Token prices](42/app/Home.mamba) | Receive tick 3 → Receive tick 2 · Tick 3 · 80 |
| 44 | [Appointment queue](44/app/Home.mamba) | Cancel visit → Decline offer · Bo |
| 45 | [Car rentals](45/app/Home.mamba) | Advance hour · Available |
| 46 | [Trip planner](46/app/Home.mamba) | Next day → Previous day · Day 1 · Museum · 45 min |
| 47 | [Property search](47/app/Home.mamba) | Next page → Studios · All · page 2 |
| 48 | [Rental application](48/app/Home.mamba) | Submit → Change to loft · Studio · submissions 1 |
| 49 | [Mail drafts](49/app/Home.mamba) | Queue mail → Undo · Hello · sent 0 |
| 50 | [Client follow-ups](50/app/Home.mamba) | Finish next · Email · completed 1 |
| 51 | [Warehouse bins](51/app/Home.mamba) | Move ten → Move two · 4 · 4 · total 8 |
| 52 | [Register](52/app/Home.mamba) | Scan apple → Void last · 1 scans · 89 cents |
| 53 | [Photo credits](53/app/Home.mamba) | Upload PNG → Reject oversized image · Sky by Bo · rejected 1 |
| 54 | [Admin permissions](54/app/Home.mamba) | Edit settings → Use editor fixture · Editor · edits 1 |
| 55 | [Event analytics](55/app/Home.mamba) | Record A → Record B · Unique visits · 2 |
| 56 | [Lesson assistant](56/app/Home.mamba) | Ask about loops → Ask about music → Ask about types · Read lesson 4 |
| 57 | [Sentiment review](57/app/Home.mamba) | Match keyword → Handle negation · Checked 2 · errors none |
| 58 | [Forum ranking](58/app/Home.mamba) | Upvote tea → Downvote tea · Coffee, Tea · tea score -1 |
| 59 | [Food courier](59/app/Home.mamba) | Deliver → Pick up · Delivered |
| 60 | [Shelf life](60/app/Home.mamba) | Next day · Available · 0 |
| 61 | [Portfolio returns](61/app/Home.mamba) | Deposit ten → Raise price · Value 63 · gain 3 |
| 62 | [Publishing history](62/app/Home.mamba) | Publish Sea → Restore first · Sky → Sea → Sky |
| 63 | [Response inspector](63/app/Home.mamba) | Truncated → Missing flag → No response · Timed out |
| 65 | [Room turnover](65/app/Home.mamba) | Admit Ari → Admit Bo → Discharge → Finish cleaning · Bo |
| 66 | [Order confirmation](66/app/Home.mamba) | Confirm cart 7 · Order 7 |
| 67 | [Vendor payouts](67/app/Home.mamba) | Art shop → Book shop → All shops · All · 555 |
| 68 | [Try-on coordinates](68/app/Home.mamba) | Rotate → Double size · Anchor 300, 100 |
| 69 | [Network suggestions](69/app/Home.mamba) | Import contacts · Bo, Jo |
| 70 | [Room presence](70/app/Home.mamba) | Blue message → Join Red → Red message · Red · received 1 |
| 71 | [Delivery receipts](71/app/Home.mamba) | Seen → Delivery receipt · Read |
| 72 | [Team inbox](72/app/Home.mamba) | Read Design → Read Code · Design 0 · Code 0 |
| 73 | [Video profiles](73/app/Home.mamba) | Advance → Switch viewer · Ari · 30 sec |
| 74 | [Transcript finder](74/app/Home.mamba) | Next match · Hello at 15 sec |
| 76 | [Stream recovery](76/app/Home.mamba) | Seek → Buffer → Resume · 45 sec · streams 1 |
| 77 | [Conference controls](77/app/Home.mamba) | Join → Leave · Jo · tracks 0 |
| 78 | [Podcast chapters](78/app/Home.mamba) | Jump to interview → Advance · Interview · 105 sec |
| 79 | [Stay quotations](79/app/Home.mamba) | Quote → Block a night → Confirm · Refresh quote |
| 80 | [Flight connections](80/app/Home.mamba) | Require 30 minutes → Allow 20 minutes · 15 min past midnight, 60 min past midnight |
| 81 | [Concurrent cards](81/app/Home.mamba) | Edit first copy → Save stale copy → Keep latest · Design |
| 82 | [Block editor](82/app/Home.mamba) | Convert to heading → Undo · 7 · Paragraph · Ocean |
| 83 | [Issue dependencies](83/app/Home.mamba) | Make A depend on B → Resolve A · B ready |
| 85 | [Private visit simulator](85/app/Home.mamba) | Join as Bo → Join as Ari → End visit · Closed |
| 86 | [Ride dispatch](86/app/Home.mamba) | Ari accepts → Bo accepts · Ari |
| 87 | [Carpool matcher](87/app/Home.mamba) | Allow 20 minutes → Allow 5 minutes · North |
| 88 | [Building repairs](88/app/Home.mamba) | Advance hour → Close ticket · Closed · 1 |
| 89 | [Arcade scores](89/app/Home.mamba) | Score → Switch game · Jump · 1 |
| 90 | [Chess knight replay](90/app/Home.mamba) | Move to C2 → Replay · 3, 2 · moves 1 |
| 91 | [Campaign consent](91/app/Home.mamba) | Preview → Opt out → Deliver · Messages sent · 0 |
| 92 | [Shared canvas](92/app/Home.mamba) | Drag → Peer paints → Undo drag · Blue at 0 |
| 93 | [Revenue report](93/app/Home.mamba) | East → West → All · All · 480 |
| 94 | [Vault display simulator](94/app/Home.mamba) | Reveal fixture → Lock · Locked |
| 95 | [Challenge simulator](95/app/Home.mamba) | Open page → Verify fixture → Advance clock · Locked |
| 96 | [Image labels](96/app/Home.mamba) | Low confidence → Late result → New result · Lake |
| 98 | [Route comparison](98/app/Home.mamba) | Eastbound → Reverse · Distance 7 · stops 4 |
| 99 | [Build monitor](99/app/Home.mamba) | Fail after ten twice → Start run twice → Fail after ten · Mean 13.33 · failed 2 · pending 1 |
