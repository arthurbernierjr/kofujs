# Lesson 4.12 · The Quest Slate

Run the lesson Express server with a fresh database. Register two accounts, save a change and reload the board. Try the other account’s list and both forbidden writes. Substitute an expired signed token, verify sign-out, restore the owner and remove the task.

Run `npm --prefix packages/server run test:course -- 4.12` with the [workspace fixtures](../../../COMPATIBILITY.md#run-the-checks). The test compiles the lesson modules with both strict parsers and opens the bundled client in Chromium.
