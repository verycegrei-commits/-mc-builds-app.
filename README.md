# Craftix — Minecraft Builds Mini App

Статическое веб-приложение (ES-модули без этапа бандлинга) с локальным Express-сервером для разработки и Preview.

## Архитектура и отсутствие bundler

Фронтенд состоит из нативных ES-модулей (`index.html`, `styles.css`, `app.js`, `models.js`, `src/`, `data/builds.json` и `textures/`), которые браузер загружает напрямую без этапа бандлинга (Vite/Webpack проекту не требуется).

### Ключевые модули (`src/`)
- `src/palette.js` — палитра блоков Minecraft с проверенными текстурами VanillaHD Mosaic и реальными размерами стаков (`64` / `16` / `1`).
- `src/categories.js` — 14 категорий каталога, уровни сложности, классы размеров и прозрачный расчёт времени строительства.
- `src/blueprint-core.js` — единый источник истины (Single Source of Truth): детерминированная компиляция в типизированные массивы, пространственные чанки `16×16`, нормализованное начало координат `(0, 0, 0)`, точные размеры, секции, этажи, этапы, материалы и 2D-проекции (Top / Front / Side).
- `src/blueprints/` — 5 новых архитектурных 3D-проектов (`asymmetric-castle`, `asymmetric-manor`, `cliff-fortress`, `gothic-cathedral`, `sky-archipelago`) + обёртка для 3 классических построек из `models.js` (`forest-cabin`, `watchtower`, `modern-villa`).
- `src/viewer-3d.js` — масштабируемый Three.js 3D-движок с чанковым `InstancedMesh`, frustum culling, поэтапной загрузкой и управлением слоями/этапами/материалами/секциями.
- `src/blueprint-plans.js` — интерактивный 2D-движок координатных чертежей с линейками, масштабированием и переносом в мировые координаты игрока `(X₀, Y₀, Z₀)`.

## Команды `package.json`

- `npm run dev` — запускает `node server.js` на `0.0.0.0:3000` (отдаёт только разрешённые публичные файлы браузера: `index.html`, `styles.css`, `app.js`, `models.js`, `/src/*`, `/data/*`, `/textures/*`, а также `/health` и `/favicon.ico`; служебные файлы и конфигурации возвращают `404`).
- `npm start` — то же, что `npm run dev`.
- `npm run lint` — запускает **ESLint** (`eslint.config.js`) для `server.js`, `app.js`, `models.js`, `src/**/*.js`, `tests/**/*.mjs` и `eslint.config.js`.
- `npm run check` — проверяет синтаксис через `node --check`, запускает smoke-тесты `tests/smoke.mjs` и тесты точности чертежей `tests/verify-blueprints.mjs` (10 инвариантов по всем 8 моделям).
- `npm run build` — **не выполняет сборку бандла** (bundler не используется архитектурой); выводит пояснение об этом и запускает `npm run check`.