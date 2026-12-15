# Kofu for MambaScript

Go from a button to its server action without losing your place. This extension adds **18 editable recipes**, hover help and two commands for Kofu projects. The MambaScript extension provides syntax highlighting, type checks and JavaScript preview for `.mamba` and `.kofu` files.

## Build a counter

1. With Node.js 22.15 or newer, run `npx @codecomeup/create-kofu-app@2.0.3 counter --template basic`. Enter the folder, run `npm install` and follow the generated README to start development.
2. Create `app/Counter.mamba`. Choose **Kofu: Insert Recipe** and select `kfcounter`. Keep the defaults and save.
3. In `app/Home.mamba`, select all and insert `kfcompose`. Save and refresh the browser. You should see **Attendance** above a counter. Click + twice. The count should be 2.
4. Change the starting value to 10. Predict the result of two clicks before refreshing.

## Follow a request

In a full-stack starter, choose **Kofu: Open Project File** and search for **server**. Open `api/greeting.server.mamba`. Hover over `serverFn`, then change the returning greeting. After rebuilding, click the button to check the response.

Each recipe inserts a module. Start in an empty buffer or select the code you intend to replace. The picker explains required files. Install both extensions when using local VSIX files, with MambaScript first.

| Area | Recipes |
| --- | --- |
| Pages and controls | `kfpage`, `kfcounter`, `kftoggle`, `kfcompose` |
| Server interaction | `kfactionpage`, `kfgreet`, `kfaction`, `kfcall` |
| Navigation | `kfroutes`, `kfnested`, `kfnavigate`, `kfhydrate` |
| Data | `kfmodel`, `kfstore`, `kfquery`, `kfcollection`, `kftodo`, `kfrefresh` |

The menu and Todo recipes assume you supply the corresponding data services. The file picker lists up to 2,000 source files. Hover hints match names, so a local variable with the same spelling can show a Kofu hint.

[Read the Kofu guide](https://kofu.codecomeup.com/docs/) · Maintained by [Code Come Up by Big Poppa Code](https://codecomeup.com/)
