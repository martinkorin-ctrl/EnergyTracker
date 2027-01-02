-- EnergyTracker migration ledger and initial household seed
CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO schema_migrations (version)
VALUES ('0001_initial_schema')
ON CONFLICT (version) DO NOTHING;

INSERT INTO households (name, timezone)
SELECT 'Mein Haushalt', 'Europe/Berlin'
WHERE NOT EXISTS (SELECT 1 FROM households);

INSERT INTO schema_migrations (version)
VALUES ('0002_seed_default_household')
ON CONFLICT (version) DO NOTHING;
