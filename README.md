# BlackPearl — Admin

> A desktop admin interface built with Electron and a Next.js renderer.

## Project Overview

BlackPearl Admin packages a Next.js-based admin UI inside an Electron shell to provide a cross-platform desktop application for administration tasks. The repository contains prebuilt static assets and the Next/Electron source for development.

## Features

- Local development with hot reload for renderer and Electron main processes.
- Packaging with `electron-builder` (see `electron-builder.yml`).
- Clear separation between `main` (Electron), `renderer` (Next.js sources) and `app` (static/packaged output).

## Prerequisites

- Node.js (LTS, e.g. >=16) installed on your machine.
- `npm` (or `pnpm`/`yarn`) available in PATH.
- On Windows: building installers often requires running on Windows (for native installer targets).

Note: Check `package.json` for exact supported Node version and available scripts.

## Quickstart — Setup

1. Install dependencies:

```
npm install
```

2. Start development (starts Electron in dev mode):

```
npm run dev
```

The workspace has a background `npm: dev` task configuration that runs this script.

## Development

- Renderer sources (Next.js) are in `renderer/`.
- Electron main process and helpers are in `main/`.
- Preload scripts and built output are under `app/` and `app/_next` when the renderer is exported/built.

Typical dev flow:

1. Run `npm install`.
2. Run `npm run dev` to launch the app with live-reload.

If you want to run pieces separately, check for scripts in `package.json` like `dev:renderer`, `dev:main`, or `build`.

## Build & Packaging

This project uses `electron-builder` and has configuration in `electron-builder.yml`.

Common packaging steps (adapt to your `package.json` scripts):

```
npm run build        # build renderer and any production assets
npm run dist         # run electron-builder to create installers
```

If `npm run dist` is not present, inspect `package.json` for the correct packaging script, or run `electron-builder` directly.

## Project Structure (top-level)

- `app/` — prebuilt static app output (served by Electron in production). Includes `_next` and static HTML used by the packaged app.
- `main/` — Electron main process TypeScript source and window creation helpers.
- `renderer/` — Next.js renderer source code (pages, components, public assets, and Next config).
- `resources/` — project resources used during packaging (icons, assets, etc.).
- `electron-builder.yml` — packaging configuration for `electron-builder`.
- `package.json` — project scripts and dependencies.

## Where to make changes

- UI changes: edit files in `renderer/pages` or `renderer/pages/app/admin/components`.
- Electron behavior: edit `main/background.ts` and `main/helpers/create-window.ts`.
- Preload APIs: edit `main/preload.ts` and `app/preload.js` (runtime/build variants).

## Troubleshooting

- If dev server doesn't start, check the console for port conflicts and ensure all dependencies installed.
- If packaging fails, ensure native build tools are installed and you're building on the target OS (e.g., Windows for `.exe`/`.msi`).
- Inspect `electron-builder.yml` and `package.json` scripts for the exact packaging steps.

## Contributing

1. Open an issue describing the change or bug.
2. Create a feature branch and submit a pull request.
3. Keep changes isolated to logical commits and include a short description.

## License

This repository does not include a license file by default. Add a `LICENSE` file at the repository root if you plan to open-source this project and indicate the license here.

---

If you want, I can update the README to include exact `package.json` scripts and a step-by-step build example — would you like me to read `package.json` and fill those in now?
