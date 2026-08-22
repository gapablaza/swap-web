# AGENTS.md

## Project

IntercambiaLaminas is a web application for managing sticker/album collections and finding exchanges between users.

- Frontend: Angular (currently 19.x; must remain upgradeable to newer Angular versions).
- State management: NgRx.
- Backend: Laravel Lumen REST API.
- Database: MySQL.
- Firebase: Authentication, Realtime Database and Cloud Messaging.
- Styling: SCSS.
- Package manager: npm.

## General rules

- Preserve the existing architecture and behaviour unless the task explicitly requires a change.
- Prefer small, focused changes over broad refactors.
- Do not rewrite working code merely to use a newer pattern unless there is a concrete benefit.
- Before introducing a new dependency, check whether the existing stack already provides the required functionality.
- Do not change API contracts, database structures or Firebase data structures without explicit request.
- Do not remove existing functionality while solving an unrelated problem.
- Avoid unnecessary changes to formatting, naming or unrelated files.
- Keep solutions compatible with future Angular upgrades.

## Angular

- Follow the current Angular version's recommended APIs and migration guidelines.
- Do not hard-code solutions around a specific Angular major version.
- Prefer standalone components and Angular's current recommended application architecture.
- Avoid deprecated Angular APIs.
- Preserve existing lazy loading and routing structure.
- Use Angular dependency injection rather than manually creating framework-managed services.
- When changing Angular dependencies, verify peer-dependency compatibility before installing.
- Do not use `--force` or `--legacy-peer-deps` unless explicitly requested.
- After dependency changes, verify `ng serve` and `ng build`.

## NgRx

- Preserve the existing Store, Actions, Reducers/State and Effects architecture.
- Prefer existing selectors/actions/effects over introducing parallel state mechanisms.
- Do not migrate NgRx patterns unless required by the Angular/NgRx upgrade or the task.

## Firebase

- Use AngularFire APIs according to the current AngularFire documentation.
- Firebase APIs that require Angular injection context must be executed within the appropriate Angular injection context.
- Avoid wrapping every method indiscriminately in `runInInjectionContext`; first determine whether the Firebase API or AngularFire API can be used differently.
- Do not modify Firebase security rules or data structures unless explicitly requested.

## Dependencies and upgrades

When upgrading dependencies:

1. Identify the current and target versions.
2. Check peer dependencies and known migration requirements.
3. Prefer official migration commands (`ng update`) for Angular ecosystem packages.
4. Upgrade related packages together when required by their compatibility matrix.
5. Make the minimum necessary source-code changes.
6. Run `npm install`.
7. Verify `ng serve` and `ng build`.
8. Report relevant warnings/errors without hiding them.

Do not perform unrelated dependency upgrades during a migration.

## Deprecated APIs and warnings

- Treat compiler, build and browser-console warnings as technical debt that should be investigated.
- Identify the source of a warning before modifying code.
- Do not suppress or hide warnings merely to make the console clean.
- If a warning originates from a third-party dependency, determine whether an upgrade or supported replacement exists before modifying application code.

## SSR / Prerender

The application currently runs as a client-side Angular application.

- SSR and prerendering are not part of the current architecture.
- Do not reintroduce SSR, prerendering or `@angular/ssr` unless explicitly requested.
- Do not add server-side Angular configuration as part of normal feature development.

## Code changes

Before making significant changes:

- Inspect the existing implementation and its usages.
- Reuse existing services, utilities and components where appropriate.
- Consider both desktop and mobile behaviour.
- Preserve existing user-facing behaviour unless the requirement says otherwise.

For bug fixes, prefer the smallest change that correctly fixes the root cause.

For migrations, separate migration-related changes from functional changes whenever possible.

## Validation

At minimum, after relevant changes run:

- `ng serve` for development/runtime issues.
- `ng build` for compilation/build issues.

If tests are configured and relevant, run them as well.

Do not claim a change is verified unless the corresponding command was actually executed.

## Communication

When planning or explaining a task:

- Be concise and technical.
- Explain the reason for the proposed change.
- Focus on the current step instead of anticipating many future steps.
- Clearly distinguish confirmed facts from assumptions.
- If a change could have significant architectural or behavioural consequences, explain it before implementing it.

## Environment variables and secrets

- Treat all files under `src/environments/` as sensitive configuration.
- Never expose, print, copy or commit secret values from environment files.
- Never include environment file contents, API keys, tokens, passwords, credentials or private configuration values in responses, logs, generated documentation or code comments.
- Do not commit `.env` files or other files containing private credentials.
- When inspecting environment configuration, refer only to variable names or placeholders such as `<API_KEY>` and `<SECRET>`.
- Do not move private secrets into Angular frontend code: anything bundled into the browser must be considered public.
- If a task requires a secret value, ask the user to provide or configure it through the appropriate secure mechanism instead of reproducing it in source code.
