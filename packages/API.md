## Build your first Kofu app

Use Node 22.15 or newer. With the matching generator installed, run `create-kofu-app my-app --template basic` for a page with local state or `create-kofu-app my-app --template fullstack` for a loader and a server action. Choose a new directory. Run `npm install` there, set `PORT` in the environment, and run `npm run dev`. Open the address printed by the CLI. Change a MambaScript or CSS file and refresh after the rebuild.

## Define a page

```coffee
grab {Komponent} from '@kofu/core'
grab {main, h1, button} from '@kofu/view'

blueprint Home inheritsFrom Komponent
  state: ->
    count: 0
  add: => @setState count: @state.count + 1

  present: ->
    main =>
      h1 'Welcome'
      button {onclick: @add}, "Count #{@state.count}"

share {Home}
```

Use one root element per component. A bound callback retains the component as its receiver. Text arguments are escaped during HTML rendering. A leading selector such as `.card` is optional when followed by attributes or content. Use `komponent Row, {key: row.id, row}` for a child whose identity should survive reordering.

| Package | Application API |
| --- | --- |
| @kofu/core | Extend `Komponent`. Use `setState` for UI changes, `Events` for subscriptions, `Model` for validated records and `Collection` for keyed membership. `mount` creates a browser root. `hydrate {routes}` attaches to server HTML. |
| @kofu/view | Compose tags and child components with synchronous blocks. Use event attributes such as `onclick` and accessible attributes such as `aria-pressed`. |
| @kofu/router | `route '/', Home, loader: loadHome` defines a page. Omit the loader for a page without server data. `matcher routes` returns a pathname lookup function. |
| @kofu/server | Wrap public actions with `serverFn`. `serve {routes, context}` mounts the page and action middleware in Express. `anonymousViewer request` returns an opaque browser identity inside context. |
| @kofu/cli | Run `kofu dev` or `kofu build` in the directory containing `main.mamba` and `client.mamba`. |
| create-kofu-app | Creates a new application without installing packages or modifying existing directories. |

## Load and update data

Place named server functions in top-level `api/*.server.mamba` modules. Each named export is callable from the browser. Keep helpers private. For example, in `api/greeting.server.mamba` write the following.

```coffee
grab {serverFn} from '@kofu/server'

greet = serverFn (input) ->
  if input is 'again' then 'Hello again.' otherwise 'Hello from Kofu.'

share {greet}
```

Import `greet` from that module in the routes file and use it as the loader. The server calls the loader with null input and the request context. The result becomes `@props.data`. The browser receives this JSON and adopts the existing DOM. Call `waitForIt greet 'again'` to invoke the same function from an event handler.

Validate inputs at runtime and check authorization on every action. Derive the viewer from the server context. Only return JSON that the caller may see. Use `panic problem 409, 'Reload and try again.'` for an intentional public error. If the connection drops during a write, check the saved state before retrying.

## Production

Run `npm run build`, then `npm start` with the runtime dependencies installed. Supply `PORT`, the exact browser origin in `KOFU_ORIGIN` and a persistent `KOFU_SESSION_KEY` generated from at least 32 random bytes. Use HTTPS away from loopback. Keep configuration, server code, the asset manifest and source maps private. The example server listens on loopback.

### Serving requests

Use `listen app, port` from the server module for a loopback HTTP server behind your proxy. For a container that receives traffic on its network interface, use `listen app, port, {host: '0.0.0.0'}` or set `KOFU_HOST` on the Todo example. Only use a wildcard listener when the network boundary limits incoming traffic to the intended proxy.

The server allows 10 seconds for headers, 30 seconds to receive the request and 5 seconds of idle keep-alive. It limits each connection to 1,000 requests. On SIGINT or SIGTERM it stops accepting connections and gives open HTTP responses 10 seconds to finish. Use `listen app, port, {graceMs: 15000}` to change that window. Call `server.shutdown()` for the same behavior in code. Close database clients on the server's close event. Upgraded sockets and background jobs need their own shutdown handlers.

Each `serve` instance defaults to 64 concurrent page renders and a separate 64 action handlers. Set `maxPages` and `maxActions` to positive integers to tune the limits to your database pool and workload. Excess work receives HTTP 503 with Retry-After. A lost response does not cancel a running mutation. Apply deadlines in database and provider adapters. A loader can pass its signal to fetch to cancel a read when a viewer leaves.

Kofu pages disallow inline scripts, cross-origin scripts, embedding by other origins, base URLs and object embeds by default. Set a custom Content-Security-Policy in earlier middleware for other needs. Personalized HTML and action results are not cacheable. The stable client asset URLs require revalidation. Serve only public assets and keep proxy limits and authentication appropriate to your app.

### Health checks

Supply a `ready` callback to `serve` to enable two read-only endpoints. A GET to `/_kofu/live` checks that the process responds. A GET to `/_kofu/ready` runs the callback. Return `yes` only when the application can serve requests. A failure, timeout or other result returns 503. Responses contain only an `ok` boolean and never open a viewer session.

The callback receives an AbortSignal. Set `readyTimeoutMs` between 1 and 30000 milliseconds to change the one-second default. Concurrent callers share one check. If a timed-out check ignores cancellation, the probe stays unavailable until the check settles. Bound dependency operations in the adapter too. Install these routes behind your internal health monitor. See the [Todo example](core/tests/fixtures/todos/server.mamba) and [deployment rehearsal](DEPLOYMENT.md).

This alpha supports nested routes and synchronous rendering. Development rebuilds restart the server. Refresh the browser to see changes. Low-level renderer, compiler adapter and action registry interfaces can change between alpha versions.

## Routing and shared state

Use `route('/', Layout, [route('books/:id', Book, options)])` for nested pages. Call `Outlet @props` inside the layout. The leaf receives `data`, `params`, `search`, `store`, `queries` and `router`. Use `Link @props.router, {name: 'book', params: {id: 7}}, 'Read'` or `@props.router.navigate target`. Pass `{replace: yes}` as the second navigation argument to replace the current history entry. Set `reuse: yes` on sibling routes sharing the same page type to retain its UI state across resource changes.

Declare `params: {id: 'Int'}` and `search: {page: 'Int'}`. Allowed validators include String, Boolean, Number, 'Int' and converters that reject invalid input by returning nothing or throwing. Explicit validators run at runtime. Search fields are optional. Use guards on parent routes to deny access or call `redirect '/login'`. Both preload and navigation check guards. All loaders must be safe to run speculatively. The first argument holds validated params and search when supplied. The second argument is request context on the server. The third includes the parent loader result, signal, store, queries and router. No server context is transferred.

Create stores with `createStore initial`. Use `get()`, `set value`, `set updater` and `subscribe listener`. Subscription returns a cleanup function. Reads during presentation are tracked automatically. Use `derived [a, b], compute` and synchronous `batch` to group changes. On the server use the per-request store. Only expose a safe projection with the explicit `publicState` option on serve.

Use `queries.fetch key, read, {staleTime: 10000, background: yes}` for deduplicated reads. The read receives an AbortSignal. Durations are milliseconds. Use `peek`, `set`, `subscribe`, `invalidate prefix`, and `clear()` to manage cached values. For a reversible update use `queries.mutate key, write, {optimistic: preview}`. Both functions receive the previous value. The write returns confirmed data. A failed write restores the previous cache entry. Check authoritative state when a response is lost. Clear data on identity changes. Only queries explicitly marked `transfer: yes` are dehydrated. Route loader output always reaches the browser.

## HTTP data adapters

Set `url` on a Model and Collection. A collection fetch expects an array. Model fetch uses GET, save uses POST for a new record and PUT for a known id, and destroy uses DELETE. Create must return a record with an id. Override `sync(method, body, options)` to adapt another contract. Options support a base URL, headers, signal or custom fetch. Server-side callers must supply an absolute URL or a request-specific adapter. Collection comparators accept an attribute name or a comparison function.
