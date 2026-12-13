## KofuJS 2.0.0-alpha.1

This preview uses MambaScript and Node.js 22.15 or newer. The framework and CLI ship together in `kofujs`. Use the matching `create-kofujs-app` generator. Version 1 applications use an earlier API.

Unzip the alpha into a new directory, open a terminal in it and run the following commands. Keep both tarballs next to your app for subsequent installs.

```sh
npm exec --yes --package=./create-kofujs-app-2.0.0-alpha.1.tgz -- create-kofujs-app hello --template fullstack --local .
cd hello
npm install
```

Set `PORT` to an available port in an ignored `.env` file. Run `npm run dev` and open the address printed by Kofu. Change the message in `api/greeting.server.mamba` and refresh the page after the rebuild. Choose the `basic` template to start with local state only.

Use `kofujs/core` for components and models, `kofujs/view` for tags, `kofujs/router` for page routes and `kofujs/server` for actions and server rendering. The initial loader result reaches the browser, so return only public fields. Validate each action and authorize changes using server context.

For a production build run `npm run build`. Supply `PORT`, the exact browser origin as `KOFU_ORIGIN`, and a persistent `KOFU_SESSION_KEY` generated from at least 32 random bytes. Run `npm start` with runtime dependencies installed. Keep configuration, server code and source maps private. Use HTTPS outside local development.

The alpha supports exact paths, synchronous rendering after loaders resolve, and browser hydration. The development server restarts on edits. Refresh the browser to see changes.
