# Lesson 10.1 · Barrier Magic

Submit an incomplete form, then a rejected registration and denied login. Use a deterministic account fixture to check identity restoration with the bearer header and sign-out. The shared harness also inspects the bundle for server dependencies and secret names.

Run `npm --prefix packages/server run test:course -- 10.1` with the [workspace fixtures](../../../COMPATIBILITY.md#run-the-checks). The test compiles the lesson modules with both strict parsers and opens the bundled client in Chromium.
