Kofu is a full-stack framework written in MambaScript and maintained by Code Come Up, a technical education lab by Big Poppa Code.

## Build your first page

Use Node.js 22.15 or newer. The generator creates a project in a new folder. Choose `basic` for a page or `fullstack` for a page with a server action.

```sh
npx @codecomeup/create-kofu-app@2.0.4 hello --template fullstack
cd hello
npm install
node -e "require('node:fs').writeFileSync('.env', 'PORT=3000\\n', {flag:'wx'})"
npm run dev
```

The example chooses a local development port. Pick another free port in `.env` if needed. Open the address printed by the development server. Edit the heading in `app/Home.mamba`, save and refresh. In the full-stack template, follow the greeting from `api/greeting.server.mamba` to the button on the page. Server actions run on the server. Validate the input and check permissions there.

## Add Kofu to an existing MambaScript project

```sh
npm install @codecomeup/kofu@2.0.4 mambascript@2.0.4 express@5
```

Import components from `@codecomeup/kofu/core`, tags from `@codecomeup/kofu/view`, navigation from `@codecomeup/kofu/router` and request handlers from `@codecomeup/kofu/server`. Run `npx kofu build` from an app with a server entry named `main.mamba` and a browser entry named `client.mamba`. The CLI ships with the framework.

[Read the guide](https://kofu.codecomeup.com/docs/) · [Learn MambaScript](https://mambascript.org/learn/) · [Contribute](https://github.com/arthurbernierjr/kofujs)
