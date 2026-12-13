# Lesson 12.4 · Sprint 4 · Polish

At phone and desktop widths, open a missing route. Follow the recovery link by keyboard, wait through loading and empty states, fail the next read and recover using Retry. Check the page width after the data arrives.

Run `npm --prefix packages/server run test:course -- 12.4` with the [workspace fixtures](../../../COMPATIBILITY.md#run-the-checks). The test compiles the lesson modules with both strict parsers and opens the bundled client in Chromium.
