# SRD Compendium

Web app to browse the D&D 3.5 (SRD) spell compendium and manage several characters with their spellbook, daily slots, preparation, casting and metamagic. Everything runs in the browser, with no server: character data is stored in the browser's local storage.

React 19 · TypeScript · Vite.

## Getting started

Requirements: [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

The app is served at <http://localhost:5173>.

On Windows, if `npm` is not recognized, add Node to the session PATH and try again:


| Command           | What it does                                        |
| ----------------- | --------------------------------------------------- |
| `npm run dev`     | Development server with hot reload                  |
| `npm run build`   | Type-checks and builds the production bundle in `dist/` |
| `npm run preview` | Serves the production build locally                 |
| `npm run lint`    | Lints the code with ESLint                          |

The build output is static and can be deployed to any file hosting. It targets Chrome 87, Safari/iOS 14 and Firefox 78 or newer.