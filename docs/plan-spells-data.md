# Plan: unificación, estandarización y optimización de la base de datos de hechizos

> **Estado final (implementado).** El pipeline de normalización ya no forma parte del
> repositorio: se ejecutó una sola vez en Python, se validó contra la salida anterior y se borró.
> `public/data/dist/` (`spells.full.{en,es}.json` + `report.json`) se publica ya listo para
> consumir. `spells.index.*.json` y `aliases.json` dejaron de generarse porque la app no los
> consumía. Las etiquetas visibles y los alias de consulta viven en `src/constants/taxonomy.ts`;
> las etiquetas de nivel son datos funcionales sin texto (`{ key, level, classes }` o
> `{ key, level, domain }`). Para regenerar el dataset hay que recrear el transformador temporal
> descrito aquí y validar la paridad EN/ES antes de borrarlo.

Estado original (medido):
- Fuente EN (`data/source/spells.en.json`): 831 hechizos, 1.47 MB (283 KB gzip).
- Fuente ES (`data/source/spells.es.json`): 605 hechizos, 1.25 MB (252 KB gzip). Cobertura ES: 73%.
- Puente entre idiomas: `src/constants/spellLocales.ts` (605 pares ES→EN, generado por heurística).
- Enlaces entre hechizos: escaneo en runtime (`spellReferences.ts`) + índice reconstruido por
  cada instancia de `SpellReferenceText` (una por párrafo/celda).
- Carga: `useSpells` re-descarga y re-normaliza todo en cada cambio de idioma; sin caché.

Problemas detectados en los datos:
1. IDs distintos por idioma para el mismo hechizo → mapa externo frágil.
2. En modo ES desaparecen 226 hechizos sin traducción (fallback solo a nivel de fichero).
3. Clases sin normalizar: `Hcr/Mag`, `rgr` vs `ranger` vs `Exp`, `wu jen`, dominios (`Fuego`, `Suerte`…)
   mezclados con clases en `stats.Level`.
4. `summary` ES = primer párrafo truncado con "…" (no es un resumen real).
5. `stats` con claves inconsistentes (`Component` vs `Components`), valores con erratas
   ("dispar magia"), mojibake (`â`) en EN, escuelas con descriptores en texto libre.
6. Escuelas mapeadas en runtime con diccionarios de strings con/sin tilde (`KNOWN_SCHOOLS`).

---

## Arquitectura final

```
data/source/                  (fuera de public/: no se publica)
  spells.en.json              ← fuente EN (formato actual, editado/limpiado)
  spells.es.json              ← fuente ES (formato actual, editado/limpiado)
  aliases.es-en.json          ← puente de ids usado por la transformación
  overrides.json              ← correcciones puntuales y resúmenes ES revisados

(transformador temporal, ya eliminado; ver nota de estado final)

public/data/dist/             (único dato publicado)
  spells.full.en.json         ← detalle completo con referencias precompiladas
  spells.full.es.json         ← detalle ES fusionado con EN (campos no traducidos caen a EN)
  report.json                 ← informe de calidad: cobertura, refs rotas, duplicados, ambigüedades
```

Principios:
- **Un ID canónico por hechizo** (el slug inglés actual: `haste`, `fireball`…). El slug español
  pasa a ser un alias. Los spellbooks y las referencias funcionan igual en ambos idiomas.
- **ES es un overlay, no un dataset paralelo**: cada hechizo existe siempre; si un campo no está
  traducido, se muestra el EN. Nunca desaparece un hechizo por cambiar de idioma.
- **Todo el trabajo pesado se hace en build**: normalización, claves de búsqueda, y
  precompilado de referencias. El runtime solo hace fetch + render.

---

## Fase 0 — Auditoría y schema (1 día)

- Script de auditoría sobre ambos JSON: ids duplicados, campos vacíos, claves de `stats`
  usadas, valores de clase/escuela/fuente distintos, caracteres corruptos, hechizos "boilerplate"
  (`greater-spell-name`, `lesser-spell-name`, `mass-spell-name` → marcar como `kind: "note"` o excluir).
- Validar el mapa `SPELL_ID_ES_TO_EN` existente contra escuela + niveles (ya fue generado así);
  volcar los conflictos a `report.json` para revisión manual. Ese mapa se convierte en la
  semilla del campo `aliases` del build y luego se elimina del código de la app.
- Definir el **schema canónico** (TypeScript + Zod, que ya está en dependencias) usado en build:

```ts
type Spell = {
  id: string                    // canónico, slug EN
  kind: 'spell' | 'note'
  source: 'SRD' | 'PlanarHB' | 'CAr' | ...
  school: { key: SchoolKey; subschool?: string; descriptors: string[] }  // enums, sin tildes
  levels: { class: ClassKey; level: number }[]   // clases canónicas: wizard, sorcerer, ranger…
  domains: { domain: DomainKey; level: number }[] // separados de las clases
  stats: {
    components: ComponentKey[]  // ['V','S','M','F','DF','XP']
    castingTime?: string        // texto localizado (se muestra tal cual)
    range?: string; target?: string; effect?: string; area?: string
    duration?: string; savingThrow?: string; spellResistance?: string
  }
  i18n: {
    en: { name; summary; content: Block[] }
    es?: { name; summary?; content?: Block[] }   // overlay parcial
  }
  refs: string[]                // ids citados (grafo precompilado)
}
```

Los campos de texto libre (range, duration…) siguen siendo strings localizados; lo que se
estructura es lo que la app usa para **filtrar, agrupar y colorear** (escuela, clases, niveles,
componentes, fuente).

## Fase 1 — Limpieza y unificación de datos (2–3 días)

- Normalizar clases y dominios a enums con tablas de equivalencia (`Hcr/Mag → wizard+sorcerer`,
  `Exp/rgr → ranger`, `Brd → bard`, …). Las etiquetas visibles ("Hcr/Mag", "Mago") pasan a los
  diccionarios i18n de la UI, no a los datos.
- Escuelas → `school.key` canónico; descriptores `[Fire, Light]` extraídos a array. Se elimina
  `KNOWN_SCHOOLS` con variantes de tildes del runtime.
- Corregir erratas conocidas y mojibake mediante `overrides.json` (trazable, no reescribe las fuentes).
- Resúmenes ES: dejar de usar el párrafo truncado. Estrategia: `summary` ES vacío → el índice ES
  muestra el summary EN hasta que se redacte uno propio (lista de 605 pendientes en el report,
  atacable por lotes; los ~50 hechizos más usados primero).
- Fusionar ES sobre EN por id canónico y emitir los 4 artefactos + aliases + report.

## Fase 2 — Referencias precompiladas (2–3 días) ← la optimización clave

**Sí, es viable y recomendable precompilar los hipervínculos en build.** El algoritmo actual
(`buildSpellReferenceIndex` + `splitSpellReferences`) ya existe y es determinista: se extrae a un
módulo compartido `src/services/spellReferences.ts` (o `scripts/lib/`) y se ejecuta **una vez por
idioma en el build**, sobre cada campo de texto (párrafos, items de lista, celdas de tabla, summary).

Formato de salida recomendado: **segmentos estructurados**, no marcado inline:

```json
{ "type": "paragraph", "segments": [
    { "t": "Este conjuro funciona como " },
    { "t": "acelerar", "ref": "haste" },
    { "t": ", salvo que afecta a varias criaturas." }
] }
```

- `ref` siempre apunta al **id canónico** → los enlaces sobreviven al cambio de idioma y a
  hechizos sin traducción (el drawer abre el fallback EN).
- El renderer (`SpellReferenceText`) pasa a ser un map puro segmentos→`<button>`: desaparecen el
  índice por componente, la tokenización regex y el heurístico de contexto en runtime.
- La heurística `requireContext` (prosa vs celdas de tabla) se aplica en build según el tipo de
  campo, igual que hoy.
- Se emite además `refs: string[]` por hechizo → habilita gratis: sección "hechizos relacionados",
  backlinks ("citado por…") y validación de enlaces rotos en CI.
- **Control de calidad**: el build genera un diff de enlaces (nombre detectado → id) en
  `report.json` para revisión; un test de snapshot compara la salida del linker en build contra
  el escaneo runtime antiguo sobre una muestra, para no perder ni ganar enlaces por accidente.
- Trade-offs asumidos: las decisiones heurísticas quedan "congeladas" (cambiar un nombre o una
  traducción exige regenerar, que es automático en `prebuild`); el texto original se conserva
  intacto dentro de los segmentos, así que copiar/buscar texto sigue funcionando.
- El escáner runtime se conserva solo como herramienta de desarrollo/validación, no en el bundle
  de producción.

## Fase 3 — Entrega y consumo eficiente en React/Vite (2 días)

- **Índice vs detalle**: la lista, filtros y búsqueda solo necesitan
  `{id, name, summary, schoolKey, levels, domains, source, searchKeys}` (~200–300 B/hechizo →
  índice < 250 KB raw, ~60 KB gzip). El detalle completo se carga:
  - Opción A (simple, recomendada para empezar): un `spells.full.{locale}.json` por idioma,
    cargado en paralelo al índice pero parseado una sola vez; ~280 KB gzip es aceptable.
  - Opción B (si se quiere arranque mínimo): detalle particionado en shards
    (`spells.a-f.json`, …) o por hechizo, fetched bajo demanda al abrir el drawer, con caché.
- **`searchKeys` precomputadas en build** (nombre + summary + clases, plegado de tildes y
  minúsculas): se elimina la construcción de `searchBlob` en runtime y `normalizeSpell` queda
  como validación ligera (o desaparece: el build ya garantiza el schema con Zod).
- **Caché en memoria por locale** (module-level `Map<string, Promise<SpellDataset>>`): cambiar de
  idioma es instantáneo la segunda vez; precarga idle del otro idioma opcional.
- Assets versionados: mover la salida a imports de Vite (`import index from '@/data/…'`) o
  mantener `public/` con query de hash; cabeceras de caché largas. Para offline, Cache API o
  IndexedDB (fase posterior, opcional).
- `SpellDetailDrawer` / `SpellDescription` reciben segmentos ya hechos → memoización trivial.

## Fase 4 — Integración en la app (1–2 días)

- `useSpells` → loader tipado con caché; `SpellViewModel` se simplifica (fuera `altId`,
  `schoolBase`, `searchBlob`).
- Filtros (`spellFilter`, `useSpellFilterOptions`, `spellClassification`) leen enums canónicos;
  etiquetas visibles vía i18n. Se borran los diccionarios de strings con tildes.
- **Migración de spellbooks guardados**: una migración única en `spellbookStore` traduce slugs ES
  persistidos a ids canónicos usando el campo `alias` de cada hechizo (ya no se emite
  `aliases.json`); después, los libros son bilingües por diseño.
- Eliminar `spellLocales.ts` y el fallback de fichero entero en `useSpells`.

## Fase 5 — QA, CI y métricas (1 día)

- Tests: validación Zod de los artefactos; integridad referencial (todo `ref` existe);
  cobertura ES por campo; snapshot del linker; migración de spellbooks.
- `report.json` como artefacto de CI: cobertura, refs rotas, ambigüedades, resúmenes pendientes.
- Presupuesto de rendimiento: índice < 80 KB gzip; apertura de drawer sin escaneo de texto;
  cambio de idioma < 50 ms con datos en caché.

---

## Orden de ejecución y dependencias

| Semana | Entregable | Riesgo principal |
|---|---|---|
| 1 | Fases 0–1: schema, auditoría, datos unificados con id canónico | Mapa ES→EN con errores → revisión manual del report |
| 2 | Fase 2: linker en build + segmentos + tests de equivalencia | Falsos positivos/negativos del heurístico → diff revisable |
| 3 | Fases 3–4: loader con caché, índice/detalle, migración de libros | Romper libros guardados → migración con aliases + test |
| 4 | Fase 5 + limpieza (borrar código runtime muerto) | — |

Compatibilidad hacia atrás: durante la transición, el build puede emitir también los dos JSON
en formato antiguo para que la app actual siga funcionando hasta completar la Fase 4.

## Métricas esperadas

- Datos servidos por idioma: de ~283 KB gzip (todo) a ~60 KB gzip (índice) + detalle bajo demanda.
- Hechizos visibles en ES: de 605 a 831 (fallback por campo).
- Coste de render de una descripción: de O(párrafos × 831 nombres + regex por palabra) a O(segmentos).
- Cambio de idioma: de re-fetch + re-normalización completa a lectura de caché.
- Fuentes de verdad: de 2 JSON + 1 mapa TS generado a 2 fuentes + 1 pipeline reproducible.
