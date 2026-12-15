# Contributing

## Local setup

Use Node.js 20.19 or newer. Install the root formatting tools and both app
dependencies:

```sh
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

Copy `backend/.env.example` to `backend/.env` and set the required local values,
including `JWT_SECRET` and `GEMINI_API_KEY`. The backend uses a local MongoDB
URI by default in development. Copy `frontend/.env.example` to
`frontend/.env.local` only when overriding the local API URL.

Run the backend and frontend in separate terminals:

```sh
npm run dev --prefix backend
npm run dev --prefix frontend
```

The root scripts run linting, unit tests, and builds for both applications:

```sh
npm run lint
npm test
npm run build
```

Backend integration tests are separate from the unit suite. Set
`MONGO_URI_TEST` to a disposable database whose name ends in `_test`, then run:

```sh
npm run test:integration --prefix backend
```

The integration runner does not use `MONGO_URI`.

## Branches and commits

Use short, descriptive branch names with a type prefix:

- `feat/short-feature-name`
- `fix/short-bug-name`
- `docs/short-topic`
- `chore/short-maintenance-task`

Use Conventional Commit messages, such as `feat(auth): protect profile routes`,
`fix(api): scope debtor updates to owner`, or `docs: explain local setup`.

Keep repository-wide formatting changes in one dedicated commit, separate from
behavior changes. Run `npm run format:check` before opening a pull request.

## Pull requests

Keep changes focused, describe user-visible behavior and security implications,
and include the relevant test results. CI runs lint, unit tests, and builds for
both apps; it does not run database integration tests.
