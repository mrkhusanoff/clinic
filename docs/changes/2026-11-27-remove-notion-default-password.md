# Remove Notion and default the shared password to 123

## What
- Removed every Notion connection: `src/storage/*`, `scripts/notion-*.js`, the `@notionhq/client` dependency, `.env.local` loading, the `notion:*` and `start:memory` npm scripts, the storage sink in the repositories, and the Notion tests/fakes.
- Data is memory only. `GET /api/dev/storage` stays and always answers `memory` (the Postman collection calls it).
- `TRAINING_PASSWORD` is now optional and defaults to `123` for all seeded staff and patients. Setting it overrides the default.
- `npm install && npm start` now works with no environment, no token, no account.

## Why
The app must run with no credentials and no external services.

## How to test
```bash
npm test            # 171 tests
npm run check       # tests + 80% line coverage gate
env -i PATH="$PATH" PORT=3299 node server.js
curl -XPOST localhost:3299/api/staff/login -H 'content-type: application/json' -d '{"email":"admin@clinicbook.test","password":"123"}'   # 200
```

## Risks
- `123` is a known, weak password. Acceptable only because the app is a local QA training build with fake data. Do not deploy it publicly.
- Data no longer survives a restart.
- Postman `ClinicBook` collection text still mentions Notion and storage modes (out of scope here).

## Rollback
`git revert` the commit on `feature_remove_notion` (baseline commit is on `main`), then `npm install`.
