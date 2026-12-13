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
| @kofu/router | `route '/', Home, loader: loadHome` defines an exact page. Omit the loader for a page without server data. `matcher routes` returns a pathname lookup function. |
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

This alpha supports exact routes and synchronous rendering. Development rebuilds restart the server. Refresh the browser to see changes. Low-level renderer, compiler adapter and action registry interfaces can change between alpha versions.
