# Contribute to Kofu 2.0.4

Building an application? Start with the [public quickstart](QUICKSTART.md). Use `npx @codecomeup/create-kofu-app@2.0.4 hello --template fullstack` in a fresh directory. The generated app depends on `@codecomeup/kofu@2.0.4`. Its imports use public paths such as `@codecomeup/kofu/core`.

This contributor workspace uses private `@kofu/` aliases to link the framework modules during development. It contains the MambaScript implementation of Kofu and the [full Todo application](core/tests/fixtures/todos). The app uses MongoDB, Express, server functions, server rendering and browser hydration. Its own [package scripts](core/tests/fixtures/todos/package.json) exercise the local CLI.

## Install and build

Use Node 22.15 or newer and pnpm 10.28.2. Run these commands from the repository root. pnpm resolves the app's local workspace dependencies. The legacy root package has its own build. Install zip and unzip for the packaged tests.

```sh
cd packages
pnpm install --frozen-lockfile --ignore-scripts
npm run build
pnpm --dir server exec playwright install chromium
npm test
```

The default test runs unit tests and all 99 project IDs from the packaged preview. Run `npm run test:unit` or `npm run test:projects` separately from `packages`. The [catalog](examples/projects/README.md) distinguishes the larger applications from focused interactive exercises. The tests install packages in temporary directories and require registry access or a populated cache.

From the same directory, `npm run verify` also exercises the full Todo application, Goat Cafe, browser tests and mobile portability checks. The latter use JavaScript contexts and touch emulation. Use `npm run coverage:starter` to check the packed generator, `npm run coverage:cli` for the unified CLI and `npm run coverage:runtime` to check the four CommonJS runtime modules against the 100% target. A failed threshold is a release gap even when the behavior tests pass.

Use `npm run test:parity` in `packages` to compare strict CommonJS and ESM output from both parsers. By default this uses the installed compiler. To test a candidate, set `KOFU_COMPILER` to the absolute path of its trusted local package root. This selects the compiler for the comparison only. The packaged application tests still exercise the installed version.

## Preview the documentation and local packages

Run these commands from the repository root after installing the workspace dependencies. The build requires zip. The tests also use unzip, Playwright Chromium and a disposable MongoDB instance.

```sh
npm --prefix packages run launch:build
npm --prefix packages/docs start
```

The docs are a standalone npm application. The launch build runs `npm ci` in `packages/docs` to install the published framework inside the application. This keeps browser source maps within the project boundary. To build just the docs, run `npm ci` and `npm run build` in that directory.

Open the printed address for the [Kofu docs](docs), live MambaScript examples and the API guide. The [two-package preview](ALPHA.md) uses separate, private test archives. Registry builds use [the public package names](API.md#public-imports). The static site is in `packages/docs/dist/site`. Run `npm --prefix packages run test:alpha` with `TEST_MONGO_URI` set to exercise the local ZIP. See the [compatibility checks](COMPATIBILITY.md).

## Production validation

Follow the [deployment rehearsal](DEPLOYMENT.md) to verify a production-only Todo installation behind HTTPS, replace a worker under load and check recovery from a database interruption. The combined command is `npm --prefix packages run production:check`.

## Performance

Run `npm --prefix packages run benchmark` from the repository root after installing Chromium. See [measurement procedures and results](PERFORMANCE.md) and the [HTTP server defaults](API.md#serving-requests).

## Exercise the split packages locally

See the [application API](API.md). After the workspace build, run these commands from the repository root to create a new project from local packages. Choose a new directory and keep the tarballs available for subsequent installs.

```sh
npm --prefix packages run pack:local
packages/core/node_modules/.bin/mamba packages/create-kofu-app/src/create.mamba my-app --template fullstack --local packages/dist/packages
cd my-app
npm install
```

Set `PORT` in the project's ignored `.env` file and run `npm run dev`. Use `--template basic` for a component with local state. The fullstack option adds a server loader and a callable action. Both templates start without MongoDB.

The separate [Open Bench application](examples/workshops) uses two routes and in-memory reservations. Supply a port and run `npm --prefix packages/examples/workshops run dev` from the repository root. The application belongs to the examples directory and is excluded from both starters.

## Run Todo

From `packages`, change to `core/tests/fixtures/todos`. Supply settings through the environment or the app's ignored `.env` file. Choose a MongoDB database for development and a separate disposable service for tests.

| Setting | Use |
| --- | --- |
| `MONGO_URI` | Application connection string including a database name |
| `PORT` | Listening port for the loopback server |
| `KOFU_ORIGIN` | Exact browser origin without a trailing slash. Development defaults to the loopback address printed by the CLI. Production requires an explicit origin. |
| `KOFU_SESSION_KEY` | Persistent secret generated from at least 32 random bytes. Development generates a temporary secret when absent. Production requires an explicit secret. |
| `TEST_MONGO_URI` | Export in the shell for the Todo and integration tests. Use a dedicated disposable MongoDB instance. |

Run `npm run dev`. The [CLI](cli/src/kofu.mamba) watches MambaScript and CSS in the app root, app, api, shared and database directories. Successful builds restart the server. Refresh the browser to load the new version. Compilation errors leave the last working build available. Stopping the CLI discards the development output and any temporary signing secret. Use a persistent secret to keep access to anonymous lists across CLI sessions.

Stop development before starting production on the same port. In the Todo directory run the following commands.

```sh
npm test
npm run build
npm start
```

The build writes `dist/main.js`, `dist/manifest.json`, and client assets under `dist/public`. The server requires Express and MongoDB at runtime. Serve requests through the application. Keep the manifest, source maps, environment and server bundle private.

## Verify the full workflow

From the repository root, install the matching Playwright Chromium browser and export `TEST_MONGO_URI`. The workspace test uses pnpm, POSIX process groups and a temporary database that permits profiling for a single reload.

```sh
npm --prefix packages/server exec -- playwright install chromium
npm --prefix packages/core run test:browser
npm --prefix packages/server run test:integration
npm --prefix packages/server run test:app
npm --prefix packages/server run test:workspace
```

The [workspace test](server/tests/workspace.mamba) copies source inputs to an empty directory and installs from the frozen lockfile. It runs the app's tests, checks development rebuilds and error recovery, then builds and starts production. [Browser tests](server/tests/app.mamba) check rendering, a single database read, node identity, restart and viewer isolation. [Editing and recovery tests](server/tests/workflows.mamba) cover invalid input, cancellation, retries, two-tab conflicts and a response lost after a successful write.

When a save result is uncertain, reload the list and check the saved state before retrying. Kofu does not replay writes automatically.
