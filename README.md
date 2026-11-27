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


| Command               | What it does                             |
| --------------------- | ---------------------------------------- |
| `npm run dev`         | Starts the dev server                    |
| `npm run build`       | Type-checks and builds `dist/`           |
| `npm run preview`     | Serves the production build locally      |
| `npm run lint`        | Lints the code with ESLint               |
| `npm test`            | Runs the unit test suite (Vitest)        |
| `npm run test:watch`  | Runs the tests in watch mode             |

The build output is static and can be deployed to any file hosting. It targets Chrome 87, Safari/iOS 14 and Firefox 78 or newer.

## Tests

The suite is pure services (no DOM) and focuses on the locale-sensitive behaviour:

- `searchQuery` / `spellFilter` / `taxonomy`: canonical and Spanish query tokens resolve to
  the same filter, classes and domains behave alike, and labels are rendered per locale.
- `localeParity`: loads the shipped `spells.full.{en,es}.json` and asserts that every structural
  filter selects exactly the same spells in both languages, and that level tags carry no text.
- `spellbookProfile` / `spellbookActions` / `metamagic` / `casterClass`: characters, slot math,
  preparation, casting, legacy class labels and metamagic.
- `spellbookStore` / `spellbookMigration`: local persistence, import/export round-trip, Spanish
  slug migration and the guarantee that exports store canonical ids, not localised labels.

## Spell data

`public/data/dist/` ships the dataset ready to consume: `spells.full.en.json`,
`spells.full.es.json` and `report.json`. The app fetches the localised dataset and derives the
search keys once per language; nothing is normalised in the browser.

Everything the app filters, groups or sorts on is language-neutral and identical in both
datasets: canonical spell ids, school keys, canonical class/domain ids and integer levels. Level
tags carry no text (`{ key, level, classes }` or `{ key, level, domain }`).

Display text lives in `src/constants/taxonomy.ts`: class/domain/school names, their abbreviations
and the accepted query aliases. That is why the same spell shows `Sor/Wiz 3` in English and
`Hcr/Mag 3` in Spanish, and why `class=Sorcerer`, `class=wiz` and `class=mago` always select the
same spells, whichever dataset is loaded.

Cross-references between spells are precompiled as text segments. The normalisation that used to
run before dev/build was a one-off Python transformation, so the repository contains no data
pipeline: edit `data/source/spells.en.json`, `data/source/spells.es.json` or the other files in
`data/source/` only when you also regenerate `public/data/dist/` (see
`docs/plan-spells-data.md`). The editable sources live outside `public/` on purpose, so `vite
build` publishes only the generated dataset.