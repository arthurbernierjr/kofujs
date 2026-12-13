# First steps with KofuJS

Install dependencies with `npm install`. Set `PORT` in a local `.env` file and run `npm run dev`. Open the origin printed by Kofu. Edit `app/Home.mamba` and refresh after the rebuild.

Run `npm run build` for production. Set `PORT`, the exact browser origin in `KOFU_ORIGIN` and a persistent secret generated from at least 32 random bytes in `KOFU_SESSION_KEY`. Run `npm start`. Keep the server bundle, configuration, manifest and source maps private.

Server functions belong in `api/*.server.mamba`. Every named export there becomes a callable action. Return only data the browser may see.
