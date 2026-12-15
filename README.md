<img src="packages/docs/assets/k.svg" width="68" height="68" alt="">

# Kofu 2.0.4

Build web apps in [MambaScript](https://mambascript.org/). Kofu connects the first HTML your server sends to the buttons, forms and navigation people use in the browser. Write a page once, load its data on the server and keep it interactive after it arrives.

[Start with a greeting](https://kofu.codecomeup.com/docs/) · [Explore examples](https://kofu.codecomeup.com/examples/) · [Read the API guide](packages/API.md)

## Build your first page

Install Node.js 22.15 or newer. Open a terminal in a folder where you can create a new project. Run the commands in order. The fourth creates a local `.env` file with an example development port.

```sh
npx @codecomeup/create-kofu-app@2.0.4 hello --template fullstack
cd hello
npm install
node -e "require('node:fs').writeFileSync('.env', 'PORT=3000\\n', {flag:'wx'})"
npm run dev
```

Open the address printed by Kofu. You should see **Hello from Kofu.** Click **Say hello** and the heading becomes **Hello again.**

In `api/greeting.server.mamba`, change the reply for `'again'` to `'Good to see you.'`

```coffee
grab {serverFn} from '@codecomeup/kofu/server'

greet = serverFn (input) ->
  if input is 'again' then 'Good to see you.' otherwise 'Hello from Kofu.'

share {greet}
```

Save, wait for Kofu to rebuild, then refresh. The first greeting should stay the same. Click **Say hello** to see your new message. Follow the click from `app/Home.mamba` to the function you just edited. The function runs on the server. The browser receives its reply.

**Prefer a smaller example?** Choose `--template basic` in a new project for a counter that keeps its own state. Neither starter requires a database.

## Choose your next step

| I want to… | Start here |
| --- | --- |
| Understand what runs where | [Server rendering](https://kofu.codecomeup.com/docs/rendering/) and [hydration](https://kofu.codecomeup.com/docs/hydration/) |
| Add Kofu to an existing MambaScript app | [Install the framework](packages/QUICKSTART.md#add-kofu-to-an-existing-mambascript-project) and use its [public imports](packages/API.md#public-imports) |
| See what happens when two people edit a record | [Todo with MongoDB](packages/core/tests/fixtures/todos) and the [test walkthrough](packages/README.md#run-todo) |
| Understand which behaviors have tests | [Compatibility](packages/COMPATIBILITY.md) and [99 project exercises](packages/examples/projects/README.md) |
| Contribute a fix | [Install the workspace and run the tests](packages/README.md#install-and-build) |

## Versions and maintenance

Kofu 2 uses `@codecomeup/kofu`, which includes the `kofu` command. The starter is `@codecomeup/create-kofu-app`. The [unscoped kofujs package](https://www.npmjs.com/package/kofujs) and the legacy JavaScript code at the root of this repository belong to version 1. Keep existing apps intact while [moving one route at a time](https://kofu.codecomeup.com/releases/). Version 2 development happens in [packages](packages/).

### Run the original demo

For version 1 only, run `npm ci` at the repository root and then `npm start`. Open the printed loopback address. Choose `npm run watch` for a browser refresh when you edit the JSX. The MambaScript build uses esbuild and keeps the original distribution and demo files intact.

| Root command | Output |
| --- | --- |
| `npm run build:fw` | Static demo in `dist/legacy/demo/` |
| `npm run build` | Browser library in `webpacked.js` |
| `npm run compile` or `npm run pre` | Rollup UMD build in `dist/legacy/index.js` |

Run `npm --prefix packages run audit` to include both generations of tooling, the docs and the editor in dependency checks.

[Code Come Up](https://codecomeup.com/), a technical education lab by Big Poppa Code, maintains Kofu, MambaScript and their related packages. Kofu is available under the [MIT License](LICENSE).
