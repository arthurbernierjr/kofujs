# Open Bench

Open Bench runs a one-day print workshop schedule. Reserve a seat, open My seats and release it. Try reserving the last letterpress seat in two browser profiles to exercise conflict handling. Each profile can reserve one seat per workshop.

After installing and building the Kofu workspace, set PORT and run `npm run dev` here. Run `npm run build` and `npm start` with the settings from the [workspace guide](../../README.md) to exercise production startup.

Reservations live in one server process. Reloading the page preserves them. Restarting the server clears them. The sample uses anonymous browser identities, has no payment flow and is intended for local exploration.
