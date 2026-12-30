# AI Real Estate Sales Agent - README

AI-powered property engagement and lead-management assistant for real estate businesses.

## Status

Backend: sql.js WASM SQLite; migrations and seed are no-ops; NO authentication; AI qualification is heuristic; no Gateway client.

## Commands

- Backend: npm run dev:backend, npm run db:migrate, npm run db:seed.
- Frontend: npm run dev:frontend.
- Test: npm test.

## AI

/api/qualification/:prospectId uses heuristic functions. Not LLM/Gateway/property-grounded.

## Database

sql.js at ./data/real-estate.db; CREATE_TABLES_SQL from shared schema.

## Security

No authentication. All /api/* open. Critical security gap.
