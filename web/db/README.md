# Database

## Neon environments

- Local development: `DATABASE_URL` in `web/.env.local` (never commit credentials).
- Vercel Preview for `feature/dashboard-startseite`: encrypted `DATABASE_URL` points to Neon branch `development`.
- Vercel Production: not configured yet; do not point production at the development branch.

The application uses the pooled Neon URL for runtime queries. Schema migrations must use the direct, non-pooled Neon URL.

## Migrations

SQL migrations are stored in `migrations/` and are applied in order. The current initial schema has been applied to the Neon `development` branch:

1. `0001_initial_schema.sql` — household, channels, meters, readings, meter changes, tariffs and activity log.
2. `0002_seed_default_household.sql` — migration ledger and one initial household.

The schema is intentionally single-household for V1 and does not include authentication tables yet. The authentication provider and ownership mapping must be decided before exposing user-specific data.

## Database check

After configuring `DATABASE_URL`, the server-side status endpoint is available at:

`GET /api/health/database`

It returns only connection status and aggregate counts, never credentials or household details.
