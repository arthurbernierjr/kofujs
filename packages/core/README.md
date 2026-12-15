# Kofu 2.0.3 core

Components, stores and models share a public import, `@codecomeup/kofu/core`. Use the [quickstart](../QUICKSTART.md) to create an app. These examples use the public package. The contributor workspace links the same implementation through a private module alias.

## Run the tests

Use Node.js 22.15 or newer and pnpm 10.28.2. Start in the repository root.

```sh
cd packages
pnpm install --frozen-lockfile --ignore-scripts
npm run test:unit
```

The test suite builds the core from source. It installs its own pinned development dependencies without pulling in the original build toolchain. The two JavaScript fixtures exercise native subclass and JSX semantics. All new runtime code and test logic are MambaScript.

The default acceptance input is a copy of the [todo frontend](tests/fixtures/todos/app) and [its shared rules](tests/fixtures/todos/shared/todos.mamba). To use the full todo project directly, set `KOFU_TODO_DIR` to its absolute directory before running the suite. No project source is rewritten. The construction tests use a Decision recording target. The DOM and Chromium suites use the MambaScript view package and Snabbdom. The row-only tests isolate actions with doubles. Full-page tests use the real models and substitute only the five server calls.

## Construction contract

```coffee
grab {Komponent, createKomponent} from '@codecomeup/kofu/core'

blueprint Counter inheritsFrom Komponent
  state: ->
    count: @props.start

  increase: =>
    advance = (current) -> {count: current.count + 1}
    @setState advance

counter = createKomponent Counter, {start: 0}
counter.increase()
```

- Use `createKomponent Type, props, invalidate` to construct an instance. The optional callback receives the instance after a state update or explicit rePresent. A renderer that already constructed an instance can call `initializeKomponent instance, invalidate` once. A second call preserves state and the original callback.
- The constructor stores props. Initialization runs after subclass construction, so an explicitly assigned state object takes precedence. Otherwise a state method supplies the initial object. Each instance starts with an independent default.
- Genesis sees initialized props and state. A state change during Genesis is included in the first presentation. It does not trigger an early patch or mount. A later state update accepts an object or a function of current state and props. The merge is shallow. Pass yes as the second argument to keep the previous state for prevState.
- Construction is independent of the DOM. The renderer owns attachment, DidMount, child identity, scheduling and teardown.

## Render a component

```coffee
grab {Komponent, mount} from '@codecomeup/kofu/core'
grab {button, main, span} from '@codecomeup/kofu/view'

blueprint Counter inheritsFrom Komponent
  state: -> {count: 0}

  increase: =>
    @setState {count: @state.count + 1}

  present: ->
    main '.counter', =>
      span "Count #{@state.count}"
      button {onclick: @increase}, 'Add one'

root = mount Counter, document.querySelector('#app')
```

Use one root per host. Mount replaces the host's contents. Use `root.update props` to replace root props. The root groups updates in a microtask. A local state change can refresh one component while its parent reuses its previous output. `root.flush()` commits queued work synchronously. `root.unmount()` removes handlers, pending work and rendered nodes. Use the hydration entry for existing server HTML.

- [View tags](../view/src/index.mamba) collect synchronous child blocks. Return one element or child component from present. Use a bound arrow when a block reads component state. Strings become text nodes. A leading selector such as `.title` is optional when followed by attributes or content.
- [Tree](src/Tree.mamba) matches a child by parent, type and key. Use `komponent TodoRow, {key: todo.id, todo}` in a loop. Unkeyed components use position. A repeated key among siblings is an error. Removing an item ends its instance. Reintroducing that ID later creates a new row.
- [DOM](src/Dom.mamba) delegates events to the host and accepts lowercase and camel-case handler names. Read the originating element with `event.target`. Native `event.currentTarget` is the host. Value, checked and disabled are synchronized against live form controls.
- [Root](src/Root.mamba) attaches `@el` before komponentDidMount, calls komponentDidUpdate after a later patch, and invokes komponentWillUnmount before removal. The inherited stopListening method releases subscriptions. The root performs a single Snabbdom patch per flush. A component with `shouldPresent` can reuse its view when its parent supplies equivalent props. Local state changes and updates to a store it reads still trigger work.

## Render HTML and hydrate a page

[Server rendering](src/render.mamba) uses the same Tree and component initialization as the browser. Each render owns a synchronous view collection and releases subscriptions on completion or failure. Keep Genesis and presentation independent of browser APIs. Browser mount hooks run after DOM attachment.

The [HTML writer](../view/src/html.mamba) escapes text and quoted attributes. It emits form state, omits event handlers and keeps keys internal. Only supply trusted destinations for links and form actions.

In the browser call `hydrate {routes}` once from the client entry. [Bootstrap](src/bootstrap.mamba) consumes the matching JSON snapshot. [Hydration](src/hydrate.mamba) describes the server DOM to the patcher so it can attach handlers, retain matching elements and repair changed branches. Missing or malformed snapshots trigger the browser loader. See the [hydration tests](tests/hydrate.mamba) for examples.

## Connect a page to its models

The [todo page](tests/fixtures/todos/app/pages/TodoPage.mamba) creates a [TodoList](tests/fixtures/todos/app/models/TodoList.mamba) from plain records during Genesis. Each entry becomes a [Todo](tests/fixtures/todos/app/models/Todo.mamba). After a server response, changing one model updates the list's counts and filters.

```coffee
komponentGenesis: ->
  @tasks = make TodoList @props.data
  @listenTo @tasks, 'add remove change reset', @rePresent
```

- [Events](src/Events.mamba) supports on, once, off, trigger, listenTo and stopListening. Separate names with spaces. A registration belongs to one owner, callback, source and event name. Repeating that registration has no effect. Callbacks registered through listenTo run with their owner as the receiver. The renderer releases these subscriptions on unmount, and initialization releases them if Genesis fails.
- [Model](src/Model.mamba) accepts a plain record. Supply defaults as an object or a factory. Both construction and set call validate on the complete candidate. Return a message to reject it with a TypeError. A rejected change retains the old attributes and emits nothing. Attributes are shallow-frozen. Use `task.set 'done', yes` or `task.set {done: yes, revision: 2}`. Keep the ID stable. Replace nested values instead of mutating them in place.
- [Collection](src/Collection.mamba) accepts an array of records or instances of its model type. IDs must be unique strings or numbers. Use get by ID, at by position and add with an optional insertion index such as `tasks.add saved, {at: 0}`. Treat models as read-only. Use remove or reset for membership changes. Reset validates the replacement first and disconnects old models. The collection offers map, filter, find, where and toJSON.
- A changed field emits `change:title` or its corresponding name with the model, new value and old value. One aggregate `change` follows with the model, changed keys and previous attributes. Collections relay both. The page listens only to the aggregate change and membership events. The renderer batches updates into a single root patch.

## Browser acceptance

From the repository root, after installing dependencies, run the additional Chromium tests with the matching Playwright browser installed.

```sh
npm --prefix packages/core exec -- playwright install chromium
npm --prefix packages/core run test:browser
```

[The browser test](tests/browser.mamba) bundles the same row, list harness and Kofu renderer in memory. It checks node and instance identity, text selection, focus, conflict handling, cancellation, checkbox rollback and removal. [The DOM suite](tests/render.mamba) covers form submission, listener cleanup, scheduling and recovery from a failed presentation.

## Test boundaries

[Legacy tests](tests/legacy.mamba) verify the checked-in entry against the SHA-256 digest of `index.js` from `kofujs@1.1.0-alpha.7`. The test copies that file into the generated fixture directory so it resolves freshly installed dependencies. This avoids installing the old archive’s bundled dependency tree. The tests exercise JSX, styles, lifecycle, DOM clicks and the original inheritance failure. [Construction tests](tests/komponent.mamba) exercise the MambaScript base and native JS subclasses. [Todo tests](tests/todo.mamba) cover the row and its actions. [Parity tests](tests/parity.mamba) compare strict compiler output across both parsers in both module formats.

[Data tests](tests/data.mamba) cover event ownership, validation, index integrity and reset behavior. [Page tests](tests/page.mamba) mount the complete TodoPage, change models directly, submit forms, filter, simulate failures and verify that repeated unmounting leaves no page listeners. A second Chromium test runs the full workflow with the app stylesheet at phone width.

In the core tests the page receives initial data directly. Its [test-only actions](tests/support/actions.mamba) implement an in-memory response boundary with conflicting revisions. The [full application test](../server/tests/app.mamba) runs the original entries, route loader, generated action bindings, HTTP sessions and MongoDB. See the [build and verification instructions](../server/README.md).
