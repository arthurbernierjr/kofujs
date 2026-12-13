# Lesson 12.2 · Sprint 2 · Build

Dispatch two form submissions in the same tick. Hold the first receipt after the service records a write, then disconnect. Check that the draft survives and the retry reuses the original id. A new draft needs a new id.

Run `npm --prefix packages/server run test:course -- 12.2` with the [workspace fixtures](../../../COMPATIBILITY.md#run-the-checks). The test compiles the lesson modules with both strict parsers and opens the bundled client in Chromium.
