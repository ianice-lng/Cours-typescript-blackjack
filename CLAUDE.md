# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A blackjack game against a bot, built for an M1 TypeScript course. The UI text is in French and addresses the player as "tu". There are two independent npm packages, `backend/` and `frontend/`. There is no root `package.json` and no workspace, so run each command from inside its own folder.

## Commands

The backend runs `.ts` files through `tsx` (esbuild). There is no build step. Plain `node index.ts` does not work, because Node's type stripping cannot parse the decorators used by class-validator and class-transformer. Use the nvm Node (v26), not the system `/usr/bin/node` (v22). Non-interactive shells must load it first with `source ~/.nvm/nvm.sh`.

```bash
# backend/
npm run dev         # tsx watch index.ts, listens on :8080
npm start           # tsx index.ts
npm run typecheck   # tsc (noEmit)

# frontend/
npm run dev         # Vite on :5173
npm run build       # tsc -b && vite build
npm run lint        # eslint .
```

Neither package has a test suite.

## Working in this repo

- The user keeps their own servers running on :8080 (backend) and :5173 (Vite). Never kill them.
  - Test a backend route with `server.inject`, or start the app from another working directory. The SQLite path is relative to the cwd, so that gives you a throwaway database.
  - Outside `backend/`, run tsx with `--tsconfig backend/tsconfig.json`. Without it, esbuild emits standard decorators and class-transformer breaks. Name a scratch script `.mts` so it runs as ESM.
  - Find your own processes by port with `ss -ltnp`. `pkill -f` and `pgrep -f` also match the agent's own shell.
- Never delete or move `backend/blackjack.db`. It is the user's live data, and the running server keeps it open.
- Ask before installing any package.
- Don't commit unless asked.
- Don't write code comments. The user does not want comments in the code.

## TypeScript constraints (backend)

`tsconfig.json` (`erasableSyntaxOnly`, `experimentalDecorators`, `verbatimModuleSyntax`, `allowImportingTsExtensions`) imposes these rules:

- **Erasable syntax only.** No `enum`, `namespace` or parameter properties.
  - For a closed set of values, use an `as const` array plus `typeof arr[number]`, as `listCardsColor` does in `types.ts`.
- **Decorators.** Legacy (`experimentalDecorators`) decorators are used only for class-validator and class-transformer.
  - `index.ts` imports `reflect-metadata` first, because class-transformer's `@Type` needs it.
  - TypeORM entities stay `EntitySchema` objects, not decorated classes.
  - Never put a decorated class in `dto/game.dto.ts`. The frontend type-checks that file without `experimentalDecorators`.
- **Imports.** Relative imports must end in `.ts`. Types must be imported with `import { type X }`.
- **Strict typing.** `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are on. Guard indexed access, or use `for…of`, rather than reaching for `!`.

## Architecture

The backend is an n-tier Fastify 5 app. A request goes through these layers:

1. **`controllers/`**: a Fastify plugin that declares the routes. It validates the body and params with `utils/validateDto.ts`, which runs `plainToInstance` on a class from `dto/game.request.ts` and then class-validator's `validate`. A failure throws `BadRequestError` (400). There are no Fastify JSON schemas.
2. **`services/`**: orchestration, which loads a game, applies a rule, then saves it.
3. **`game/`**: pure domain rules (`setup.ts`, `play.ts`), with no I/O.
4. **`repositories/`**: TypeORM data access.
5. **`db/`**: the TypeORM data source.

How the pieces fit together:

- **A game is one SQLite row.** `db/gameEntity.ts` stores `Users` and `Bot` as `simple-json` columns, and every action rewrites the whole row.
  - Services do read-modify-write with no locking.
  - `synchronize: true` creates the schema.
- **Domain shape vs API shape.**
  - The domain type `game` in `types.ts` uses `Users` and `Bot`. The bot is typed as a `User` with the fixed `id: 3`, and the single player has `id: 1`.
  - `presenters/game.presenter.ts` turns these into the API shape with `plainToInstance` and `excludeExtraneousValues: true`. Each presenter class `implements` a type from `dto/game.dto.ts`. Only `@Expose()` fields are kept, and `@Expose({ name: 'Users' })` renames `Users` to `players`.
  - Always return presenters from controllers, never domain objects.
- **Game flow.**
  - `setupGame` deals 2 cards to the player and 1 to the bot.
  - Once every player has stood or busted, `finishGameIfReady` runs the bot (it draws while under 17), then computes the results.
  - Cards are drawn at random from an infinite deck (`utils/createCard.ts`), so duplicates can occur.
- **Errors.**
  - `errors.ts` classes carry a `statusCode` (400, 404 or 409), which Fastify's default error handler turns into the HTTP status.
  - Error messages are in English. The French UI shows them as they are.
- **`POST /games` body.** It may have no body. The controller passes `request.body ?? {}` to `validateDto`.

The frontend is React 19 on Vite.

- `src/App.tsx` holds all the game state and calls `src/api.ts`.
- `api.ts` requests `/api/...`. The Vite dev proxy forwards these to `:8080` and strips the `/api` prefix, because the backend has no prefix. This only works under `vite dev`, not in a production build.
- **Type sharing.** The frontend reuses backend DTO types with `import type … from '../../backend/dto/game.dto.ts'`.
  - Use type-only imports here. Vite does not serve runtime imports from `backend/`.
- **Visual design.** It comes from the CSS tokens in `src/index.css`: a bordeaux felt, ivory cards, Bodoni Moda and Karla fonts.
  - The deal animation is staggered by the delay constants in `App.tsx`.
  - Keep `prefers-reduced-motion` support when you touch animations.

## Code style

Match the existing code:

- `export const` arrow functions rather than `function` declarations.
- No semicolons, and single quotes.
- `if(` and `while(` with no space before the parenthesis, as in most of the code.
- Namespace imports for layers, as in `import * as gameService`.
