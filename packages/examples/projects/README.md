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
