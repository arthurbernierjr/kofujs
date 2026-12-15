# Kofu 2.0.4 application API

Use Node.js 22.15 or newer. To create a project in a new folder, follow the [quickstart](QUICKSTART.md). The command below starts a page that keeps its own state. Choose `--template fullstack` to try a page with a loader and a server action.

```sh
npx @codecomeup/create-kofu-app@2.0.4 my-app --template basic
cd my-app
npm install
```

Create a `.env` file in the new project with `PORT=3000` or choose another available local port. Run `npm run dev` and open the address printed by the CLI. Save a change in `app/Home.mamba`, wait for the rebuild and refresh to see the result.

## Define a page

```coffee
grab {Komponent} from '@codecomeup/kofu/core'
grab {main, h1, button} from '@codecomeup/kofu/view'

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

Give repeated elements stable keys, as in `li {key: row.id}, span(row.title)`. When you change a selection or reorder a list, Kofu still runs the parent’s `present` method. It reuses the last virtual node for each unchanged keyed HTML row with simple attributes and plain text or unkeyed elements inside. A changed label or class rebuilds that row. Components, event handlers, live form controls and insertion hooks still go through the normal update cycle. Keys need to be unique among siblings. The number `1` and the string `'1'` identify different rows.

## Public imports

Install `@codecomeup/kofu@2.0.4` once. Each path below selects a part of that package. The generator is a separate tool for creating new projects.

| Import path or command | Application API |
| --- | --- |
| `@codecomeup/kofu/core` | Extend `Komponent`. Use `setState` for UI changes, `Events` for subscriptions, `Model` for validated records and `Collection` for keyed membership. `mount` creates a browser root. `hydrate {routes}` attaches to server HTML. |
| `@codecomeup/kofu/view` | Compose tags and child components with synchronous blocks. Use event attributes such as `onclick` and accessible attributes such as `aria-pressed`. |
| `@codecomeup/kofu/router` | `route '/', Home, loader: loadHome` defines a page. Omit the loader for a page without server data. `matcher routes` returns a pathname lookup function. |
| `@codecomeup/kofu/server` | Wrap public actions with `serverFn`. `serve {routes, context}` mounts the page and action middleware in Express. `anonymousViewer request` returns an opaque browser identity inside context. |
| `@codecomeup/kofu/core/render` | Turn a component and its props into HTML with `render` on the server. |
| `@codecomeup/kofu/server/build` | Use `buildApp` or `actionPlugin` in a custom build. Keep both out of browser code. |
| `kofu` command | The framework includes this CLI. In your generated project, `npm run dev` and `npm run build` invoke it next to `main.mamba` and `client.mamba`. |
| `npx @codecomeup/create-kofu-app@2.0.4` | Create a new application. Choose an unused folder and run `npm install` inside it. |

## Update one component

A component’s `setState` and `rePresent()` schedule that component. A store change schedules the components that read it during their last successful `present`. Kofu batches requests in one turn. Clean parents can reuse their previous output while an affected descendant still updates. A skipped component does not run `komponentDidUpdate`.

A parent that presents again normally refreshes its children. If you know which props affect a child, define `shouldPresent` on that child. Return `no` when the previous view and event handlers can be reused. For example, changing a selection only changes the appearance of the old and new selections.

```coffee
grab {Komponent} from '@codecomeup/kofu/core'
grab {li} from '@codecomeup/kofu/view'

blueprint MenuItem inheritsFrom Komponent
  shouldPresent: (next) ->
    next.title isnt @props.title or next.selected isnt @props.selected

  present: ->
    style = if @props.selected then 'selected' otherwise ''
    li {className: style}, @props.title
```

The hook receives incoming props while `@props` still holds the previous ones. A skipped child receives the new props. A local state change, a tracked store update or an explicit `rePresent()` takes priority over the hook. Compare every input the output depends on, including callbacks. If an object can change in place, pass a separate revision number or leave the hook out. Keep the comparison free of side effects and read stores inside `present`.

## Load and update data

Place named server functions in top-level `api/*.server.mamba` modules. Each named export is callable from the browser. Keep helpers private. For example, in `api/greeting.server.mamba` write the following.

```coffee
grab {serverFn} from '@codecomeup/kofu/server'

greet = serverFn (input) ->
  if input is 'again' then 'Hello again.' otherwise 'Hello from Kofu.'

share {greet}
```

Import `greet` from that module in the routes file and use it as the loader. The server calls the loader with null input and the request context. The result becomes `@props.data`. The browser receives this JSON and adopts the existing DOM. Call `waitForIt greet 'again'` to invoke the same function from an event handler.

Validate inputs at runtime and check authorization on every action. Derive the viewer from the server context. Only return JSON that the caller may see. Use `panic problem 409, 'Reload and try again.'` for an intentional public error. If the connection drops during a write, check the saved state before retrying.

## Production

Run `npm run build`, then `npm start` with the runtime dependencies installed. Supply `PORT`, the exact browser origin in `KOFU_ORIGIN` and a persistent `KOFU_SESSION_KEY` generated from at least 32 random bytes. Use HTTPS away from loopback. Keep configuration, server code, the asset manifest and source maps private. The example server listens on loopback.

### What belongs in the browser

Keep browser code in `client.mamba` and `app/`. Use `shared/` only for code and constants that both the browser and server can read. Kofu checks the resolved files, including indirect imports and symlinks. A local module in `lib/`, `config/`, `database/` or another project will stop the browser build. Move public helpers to `shared/`. Keep credentials and private configuration on the server.

Import a named action from a registered `api/*.server.mamba` module to make a server call. The browser receives a stub. Review the values returned by every action and loader. Kofu also bundles browser dependencies, its client runtime and the MambaScript standard library. Treat dependencies as trusted code and review them before installing. If you configure `actionPlugin` directly, supply the application's root in the manifest or set esbuild's `absWorkingDir`.

### Links, images and forms

Use relative paths, fragments, queries or explicit HTTP and HTTPS URLs. For example, `a {href: '/books'}, 'Books'` works in a server render and a browser update. A rejected URL raises a TypeError before the DOM changes. Validate user input first and show a useful message. Check the hostname separately if your app limits external destinations.

Kofu checks `href`, `src`, `action`, `formaction`, `poster` and `xlink:href`. It rejects network-relative addresses, control characters, backslashes and surrounding whitespace. For a canvas preview, an `img` may use a base64 PNG data URL as its `src`. This checks the URL format only. Multiple-destination attributes (`ping`, `srcset`, `attributionsrc`) are unsupported. This policy applies to Kofu view attributes. Direct DOM calls, CSS and custom HTML require their own checks.

### Anonymous viewers

`anonymousViewer request` identifies one browser session. Kofu signs the origin, random identifier, issue time and deadline. The default lifetime is 24 hours from issuance. Set `sessionMaxAgeMs` on `serve` to an integer from 1,000 through 2,592,000,000 milliseconds (30 days). For example, `serve {routes, context, sessionMaxAgeMs: 3600000}` gives a viewer one hour. Keep server clocks synchronized. Reloading or restarting a server with the same key and origin preserves the viewer until the deadline. Raising the limit cannot extend the signed deadline.

An expired cookie cannot authorize a write. A fresh page or session handshake creates a new viewer. Reload and check the current state before retrying a failed write. Use accounts and enforce ownership on the server for records a person should keep across visits. Per-viewer logout or immediate revocation requires application state.

**Upgrading an existing app** — The old cookie has no signed time. The first visit after the upgrade starts a new anonymous identity. Existing rows stay in the database, but the new viewer cannot see the previous list. Before deploying, give users a way to export their lists or attach them to a verified account under the old version. Plan cleanup of abandoned records. Switch all instances together to avoid alternating cookie formats.

### Serving requests

Use `listen app, port` from the server module for a loopback HTTP server behind your proxy. For a container that receives traffic on its network interface, use `listen app, port, {host: '0.0.0.0'}` or set `KOFU_HOST` on the Todo example. Only use a wildcard listener when the network boundary limits incoming traffic to the intended proxy.

The server allows 10 seconds for headers, 30 seconds to receive the request and 5 seconds of idle keep-alive. It limits each connection to 1,000 requests. On SIGINT or SIGTERM it stops accepting connections and gives open HTTP responses 10 seconds to finish. Use `listen app, port, {graceMs: 15000}` to change that window. Call `server.shutdown()` for the same behavior in code. Close database clients on the server's close event. Upgraded sockets and background jobs need their own shutdown handlers.

Each `serve` instance defaults to 64 concurrent page renders and a separate 64 action handlers. Set `maxPages` and `maxActions` to positive integers to tune the limits to your database pool and workload. Excess work receives HTTP 503 with Retry-After. A lost response does not cancel a running mutation. Apply deadlines in database and provider adapters. A loader can pass its signal to fetch to cancel a read when a viewer leaves.

Kofu pages disallow inline scripts, cross-origin scripts, embedding by other origins, base URLs and object embeds by default. Set a custom Content-Security-Policy in earlier middleware for other needs. Personalized HTML and action results are not cacheable. The stable client asset URLs require revalidation. Serve only public assets and keep proxy limits and authentication appropriate to your app.

### Health checks

Supply a `ready` callback to `serve` to enable two read-only endpoints. A GET to `/_kofu/live` checks that the process responds. A GET to `/_kofu/ready` runs the callback. Return `yes` only when the application can serve requests. A failure, timeout or other result returns 503. Responses contain only an `ok` boolean and never open a viewer session.

The callback receives an AbortSignal. Set `readyTimeoutMs` between 1 and 30000 milliseconds to change the one-second default. Concurrent callers share one check. If a timed-out check ignores cancellation, the probe stays unavailable until the check settles. Bound dependency operations in the adapter too. Install these routes behind your internal health monitor. See the [Todo example](core/tests/fixtures/todos/server.mamba) and [deployment rehearsal](DEPLOYMENT.md).

Kofu supports nested routes. Resolve data in loaders before rendering, then describe the view synchronously. Use the documented imports when writing applications. The low-level renderer, compiler adapter and action registry are implementation details.

## Routing and shared state

Use `route('/', Layout, [route('books/:id', Book, options)])` for nested pages. Call `Outlet @props` inside the layout. The leaf receives `data`, `params`, `search`, `store`, `queries` and `router`. Use `Link @props.router, {name: 'book', params: {id: 7}}, 'Read'` or `@props.router.navigate target`. Pass `{replace: yes}` as the second navigation argument to replace the current history entry. Set `reuse: yes` on sibling routes sharing the same page type to retain its UI state across resource changes.

Declare `params: {id: 'Int'}` and `search: {page: 'Int'}`. Allowed validators include String, Boolean, Number, 'Int' and converters that reject invalid input by returning nothing or throwing. Explicit validators run at runtime. Search fields are optional. Use guards on parent routes to deny access or call `redirect '/login'`. Both preload and navigation check guards. All loaders must be safe to run speculatively. The first argument holds validated params and search when supplied. The second argument is request context on the server. The third includes the parent loader result, signal, store, queries and router. No server context is transferred.

Create stores with `createStore initial`. Use `get()`, `set value`, `set updater` and `subscribe listener`. Subscription returns a cleanup function. Reads during presentation are tracked automatically. Use `derived [a, b], compute` and synchronous `batch` to group changes. On the server use the per-request store. Only expose a safe projection with the explicit `publicState` option on serve.

Use `queries.fetch key, read, {staleTime: 10000, background: yes}` for deduplicated reads. The read receives an AbortSignal. Durations are milliseconds. Use `peek`, `set`, `subscribe`, `invalidate prefix`, and `clear()` to manage cached values. For a reversible update use `queries.mutate key, write, {optimistic: preview}`. Both functions receive the previous value. The write returns confirmed data. A failed write restores the previous cache entry. Check authoritative state when a response is lost. Clear data on identity changes. Only queries explicitly marked `transfer: yes` are dehydrated. Route loader output always reaches the browser.

## HTTP data adapters

Set `url` on a Model and Collection. A collection fetch expects an array. Model fetch uses GET, save uses POST for a new record and PUT for a known id, and destroy uses DELETE. Create must return a record with an id. Override `sync(method, body, options)` to adapt another contract. Options support a base URL, headers, signal or custom fetch. Server-side callers must supply an absolute URL or a request-specific adapter. Collection comparators accept an attribute name or a comparison function.
