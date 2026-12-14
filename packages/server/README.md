# Kofu 2.0.2 applications and server functions

Application code imports `@codecomeup/kofu/server`. This workspace module builds the browser and server entry points, renders pages, serves assets and transports server function calls. The app owns the routes, context and data store. The [todo API](../core/tests/fixtures/todos/api/todos.server.mamba) is the reference consumer.

See the [workspace guide](../README.md) to install the CLI and run the Todo application through its own npm scripts.

## Build and run the Todo application directly

After installing the [workspace](#verification), run these commands from the repository root. Before starting Node, supply `PORT`, `MONGO_URI` with a database name, `KOFU_ORIGIN` matching the exact browser origin and a persistent, randomly generated `KOFU_SESSION_KEY` through the runtime environment. The app listens on loopback.

```sh
npm --prefix packages/server run build:todo
node packages/server/dist/todos/main.js
```

[The build script](scripts/todo.mamba) calls `buildApp` with the application root and output directory. A custom build outside the workspace imports this function from `@codecomeup/kofu/server/build`. The server bundle uses CommonJS and requires Express and MongoDB at runtime. The browser uses an ES module and the stylesheet imported by [client.mamba](../core/tests/fixtures/todos/client.mamba). The server exposes only the two client assets. Keep the output directory private, including the external source maps.

[The shared router](../router/src/route.mamba) matches exact page paths. The [Todo route](../core/tests/fixtures/todos/app/routes.mamba) associates `/` with TodoPage and listTodos. In the built application, `serve {routes, context}` resolves the viewer before calling the route loader with the trusted request context. The [page handler](src/serve.mamba) renders the result into the first HTML response. It also serializes the path and loader result as an inert JSON snapshot. **Return only public, JSON-compatible fields from the loader.** In the Todo app the public rows contain id, title, done and revision. Keep database documents, owner identifiers and credentials out of that result.

The browser entry calls `hydrate {routes}` to reuse the existing DOM and data. Ordinary page loads do not issue a second list request. The server marks personalized responses private and uncached. A failed initial render returns a generic HTTP 500 page without a snapshot.

[The builder](src/entries.mamba) inspects named exports in top-level `api/*.server.mamba` modules without executing them. Every export in those modules must be a public server function. Keep private helpers unexported. The generated registry verifies each function at server startup. The browser receives only the generated action bindings. Direct imports from the database directory and server entries are blocked.

## Direct calls and browser calls

```coffee
grab {serverFn} from '@codecomeup/kofu/server'

listTodos = serverFn (input, ctx) ->
  ctx.todos.list ctx.viewerId

share {listTodos}
```

In a server process, call `listTodos input, context` directly. In browser code, import the same name and call `waitForIt listTodos()`. The browser plugin replaces the server module with generated client functions. It never serializes the handler. Only the first argument is sent.

For a custom host using the transport separately, register the actual named exports and pass the same manifest to the browser plugin.

```coffee
grab {anonymousViewer, createManifest, serve} from '@codecomeup/kofu/server'
grab {actionPlugin} from '@codecomeup/kofu/server/build'

file = require.resolve './api/todos.server.mamba'
functions = require file
actions = createManifest [{name: 'todos', file, functions}]
plugin = actionPlugin actions

context = (request) ->
  viewerId: anonymousViewer request
  todos: todos

app.use serve {actions, context, origin, secret}
```

The host supplies its Express app, repository, canonical origin and secret. The code assumes the MambaScript module loader has been registered. Put the plugin before general MambaScript compilation in esbuild's browser plugin list. Use relative imports ending in `.server` or `.server.mamba`. Register only modules whose named exports are server functions. The plugin also rejects direct imports of the server entry, build helpers, MongoDB and Node builtins using the node prefix. Keep other server code behind this boundary. See the [test build](tests/bundle.mamba) for a complete example.

## Request contract

- Use a canonical HTTPS origin with no trailing slash. HTTP is accepted only on loopback. Supply at least 32 random bytes as the secret from runtime configuration. The same value must be available on every instance serving the same application. Changing it invalidates the anonymous identifiers.
- The page request establishes an opaque, signed, HttpOnly, SameSite=Strict cookie. The first browser action requests a CSRF token using a same-origin JSON POST, establishing the cookie if needed. HTTPS uses a Secure host-only cookie. The token stays in the client module. The browser sends it in a header on action requests. Do not cache session or action responses.
- Actions accept one JSON input envelope, with a limit of 8 KiB. Unknown actions, unsupported encodings, malformed data and unauthorized requests fail before the application context runs. Input fields never replace the server context. An anonymous viewer is browser-scoped and offers no account recovery.
- Check domain values in the handler or pass `{validate}` as the second argument to serverFn. The optional validator must return true. Type annotations do not produce runtime validators. Authorization and database ownership checks remain with the application.
- Throw `panic problem 409, 'Reload the list.'` for a message intended for the client. Only explicitly created 4xx problems expose application text. Other errors return a generic response. The client preserves the status on its Error and does not automatically retry a mutation.

## Verification

Start in the Kofu repository root with Node.js 22.15 or newer and pnpm 10.28.2.

```sh
pnpm --dir packages install --frozen-lockfile --ignore-scripts
npm --prefix packages run test:unit
```

The default suite needs loopback access for the HTTP checks. For the additional integration suite, install the matching Playwright Chromium browser and set TEST_MONGO_URI to a dedicated disposable MongoDB service. The tests create uniquely named databases and drop only those databases in cleanup. The clean workspace test also needs pnpm 10.28.2 and POSIX process groups. The full application test requires permission to profile its temporary database while it counts queries for one reload.

```sh
npm --prefix packages/server exec -- playwright install chromium
npm --prefix packages/server run test:integration
npm --prefix packages/server run test:app
npm --prefix packages/server run test:workspace
```

Optionally set KOFU_TODO_DIR to the absolute application directory to run against the original source. Defaults use the checked-in [fixtures](../core/tests/fixtures/todos). No generated files are written into the application.

The [transport integration suite](tests/integration.mamba) uses a separate harness for competing edits, stale drafts, conflict recovery and HTTP isolation.

The [full application test](tests/app.mamba) builds the original entries, starts the generated server in a child process and opens the root route in Chromium. It checks concurrent JavaScript-disabled reads for two viewers, one database query per reload, checkbox identity through hydration, applied CSS, creation, one checkbox request and one revision increment, filtering, renaming, reload, restart, viewer isolation, recovery after a failed load and deletion. It also checks that private files and source maps are unavailable over HTTP. [Artifact checks](tests/artifacts.mamba) inspect the browser inputs, JavaScript, CSS and source maps during the default suite.
