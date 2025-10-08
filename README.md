# ScalerPlus Electron + React

This is a minimal starter for an Electron desktop app using React and Vite.

Getting started:

1. Install dependencies

   npm install

2. Run in development (starts Vite and Electron)

   npm run dev

Notes:
- The main Electron process is at `src/main/main.js`.
- The renderer (React) lives at `src/renderer` and is served by Vite.

Cross-platform dev (Windows + macOS/Linux)
-------------------------------------------------
When you set environment variables in npm scripts, Windows and Unix shells use different syntax. To make the dev script portable, install `cross-env` and use it to set env vars in scripts.

Example (install cross-env):

```bash
npm install --save-dev cross-env
```

Then update `package.json` scripts (example):

```json
{

   "scripts": {

      "dev": "concurrently \"cross-env VITE_PORT=5173 vite --port 5173\" \"wait-on http://localhost:5173 && cross-env NODE_ENV=development electron .\"",
      "start": "electron .",
      "build": "vite build && electron-builder"
   }
}
```

