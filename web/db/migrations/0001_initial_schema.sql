-- EnergyTracker initial schema (V1)
-- Target: Neon development branch only
-- Created: 2026-12-30

CREATE TABLE IF NOT EXISTS households (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Mein Haushalt',
  timezone text NOT NULL DEFAULT 'Europe/Berlin',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT households_name_not_blank CHECK (length(trim(name)) > 0)
);

CREATE TABLE IF NOT EXISTS measurement_channels (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('electricity', 'pv', 'gas', 'water', 'battery')),
  unit text NOT NULL CHECK (unit IN ('kWh', 'm3')),
  description text,
  sort_order smallint NOT NULL DEFAULT 0
);

INSERT INTO measurement_channels (id, name, category, unit, description, sort_order)
VALUES
  ('grid_import', 'Netzbezug', 'electricity', 'kWh', 'Kumulativer Strombezug aus dem öffentlichen Netz', 10),
  ('grid_feed_in', 'Netzeinspeisung', 'electricity', 'kWh', 'Kumulative Einspeisung ins öffentliche Netz', 20),
  ('pv_generation', 'PV-Erzeugung', 'pv', 'kWh', 'Kumulative PV-Erzeugung', 30),
  ('battery_discharge', 'Batterieentladung', 'battery', 'kWh', 'Kumulative Batterieentladung', 40),
  ('gas', 'Gas', 'gas', 'm3', 'Gaszählerstand in Kubikmetern', 50),
  ('water', 'Wasser', 'water', 'm3', 'Wasserzählerstand in Kubikmetern', 60)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS meters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES households(id) ON DELETE RESTRICT,
  measurement_channel_id text NOT NULL REFERENCES measurement_channels(id) ON DELETE RESTRICT,
  name text NOT NULL,
  meter_number text,
  installed_on date NOT NULL,
  removed_on date,
  initial_reading numeric(18, 3),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT meters_dates_valid CHECK (removed_on IS NULL OR removed_on >= installed_on),
  CONSTRAINT meters_initial_reading_nonnegative CHECK (initial_reading IS NULL OR initial_reading >= 0),
  CONSTRAINT meters_name_not_blank CHECK (length(trim(name)) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_meters_one_active_per_channel
  ON meters (household_id, measurement_channel_id)
  WHERE removed_on IS NULL;

CREATE INDEX IF NOT EXISTS ix_meters_household_channel
  ON meters (household_id, measurement_channel_id);

CREATE TABLE IF NOT EXISTS meter_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meter_id uuid NOT NULL REFERENCES meters(id) ON DELETE RESTRICT,
  reading_date date NOT NULL,
  value numeric(18, 3) NOT NULL CHECK (value >= 0),
  status text NOT NULL DEFAULT 'actual' CHECK (status IN ('actual', 'corrected', 'void')),
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'import', 'automatic')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_meter_readings_active_meter_date
  ON meter_readings (meter_id, reading_date)
  WHERE status <> 'void';

CREATE INDEX IF NOT EXISTS ix_meter_readings_meter_date
  ON meter_readings (meter_id, reading_date DESC);

CREATE TABLE IF NOT EXISTS meter_reading_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meter_reading_id uuid NOT NULL REFERENCES meter_readings(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (action IN ('updated', 'voided')),
  old_reading_date date NOT NULL,
  new_reading_date date,
  old_value numeric(18, 3) NOT NULL,
  new_value numeric(18, 3),
  old_status text NOT NULL,
  new_status text,
  reason text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT meter_reading_changes_reason_not_blank CHECK (length(trim(reason)) > 0)
);

CREATE INDEX IF NOT EXISTS ix_meter_reading_changes_reading
  ON meter_reading_changes (meter_reading_id, changed_at DESC);

CREATE TABLE IF NOT EXISTS meter_changes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES households(id) ON DELETE RESTRICT,
  measurement_channel_id text NOT NULL REFERENCES measurement_channels(id) ON DELETE RESTRICT,
  change_date date NOT NULL,
  old_meter_id uuid NOT NULL REFERENCES meters(id) ON DELETE RESTRICT,
  new_meter_id uuid NOT NULL REFERENCES meters(id) ON DELETE RESTRICT,
  old_final_reading_id uuid REFERENCES meter_readings(id) ON DELETE RESTRICT,
  new_initial_reading_id uuid REFERENCES meter_readings(id) ON DELETE RESTRICT,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT meter_changes_distinct_meters CHECK (old_meter_id <> new_meter_id),
  CONSTRAINT meter_changes_unique_new_meter UNIQUE (new_meter_id)
);

CREATE INDEX IF NOT EXISTS ix_meter_changes_household_date
  ON meter_changes (household_id, change_date DESC);

CREATE TABLE IF NOT EXISTS tariffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES households(id) ON DELETE RESTRICT,
  tariff_type text NOT NULL CHECK (tariff_type IN ('electricity', 'gas', 'water')),
  name text NOT NULL,
  valid_from date NOT NULL,
  valid_to date,
  price_basis text CHECK (price_basis IN ('gross', 'net')),
  work_price_ct_per_kwh numeric(12, 5),
  monthly_base_price_eur numeric(12, 4),
  feed_in_price_ct_per_kwh numeric(12, 5),
  calorific_value numeric(10, 5),
  condition_number numeric(10, 6),
  drinking_water_price_eur_per_m3 numeric(12, 5),
  wastewater_price_eur_per_m3 numeric(12, 5),
  drinking_water_base_price_eur_month numeric(12, 4),
  wastewater_base_price_eur_month numeric(12, 4),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tariffs_dates_valid CHECK (valid_to IS NULL OR valid_to >= valid_from),
  CONSTRAINT tariffs_name_not_blank CHECK (length(trim(name)) > 0),
  CONSTRAINT tariffs_nonnegative_prices CHECK (
    (work_price_ct_per_kwh IS NULL OR work_price_ct_per_kwh >= 0) AND
    (monthly_base_price_eur IS NULL OR monthly_base_price_eur >= 0) AND
    (feed_in_price_ct_per_kwh IS NULL OR feed_in_price_ct_per_kwh >= 0) AND
    (drinking_water_price_eur_per_m3 IS NULL OR drinking_water_price_eur_per_m3 >= 0) AND
    (wastewater_price_eur_per_m3 IS NULL OR wastewater_price_eur_per_m3 >= 0) AND
    (drinking_water_base_price_eur_month IS NULL OR drinking_water_base_price_eur_month >= 0) AND
    (wastewater_base_price_eur_month IS NULL OR wastewater_base_price_eur_month >= 0)
  ),
  CONSTRAINT tariffs_required_fields_by_type CHECK (
    (tariff_type = 'electricity'
      AND work_price_ct_per_kwh IS NOT NULL
      AND monthly_base_price_eur IS NOT NULL
      AND feed_in_price_ct_per_kwh IS NOT NULL
      AND calorific_value IS NULL AND condition_number IS NULL
      AND drinking_water_price_eur_per_m3 IS NULL AND wastewater_price_eur_per_m3 IS NULL
      AND drinking_water_base_price_eur_month IS NULL AND wastewater_base_price_eur_month IS NULL)
    OR
    (tariff_type = 'gas'
      AND work_price_ct_per_kwh IS NOT NULL
      AND monthly_base_price_eur IS NOT NULL
      AND calorific_value IS NOT NULL AND calorific_value > 0
      AND condition_number IS NOT NULL AND condition_number > 0
      AND feed_in_price_ct_per_kwh IS NULL
      AND drinking_water_price_eur_per_m3 IS NULL AND wastewater_price_eur_per_m3 IS NULL
      AND drinking_water_base_price_eur_month IS NULL AND wastewater_base_price_eur_month IS NULL)
    OR
    (tariff_type = 'water'
      AND drinking_water_price_eur_per_m3 IS NOT NULL
      AND wastewater_price_eur_per_m3 IS NOT NULL
      AND drinking_water_base_price_eur_month IS NOT NULL
      AND wastewater_base_price_eur_month IS NOT NULL
      AND work_price_ct_per_kwh IS NULL AND monthly_base_price_eur IS NULL
      AND feed_in_price_ct_per_kwh IS NULL AND calorific_value IS NULL AND condition_number IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_tariffs_type_valid_from
  ON tariffs (household_id, tariff_type, valid_from);

CREATE INDEX IF NOT EXISTS ix_tariffs_household_type_dates
  ON tariffs (household_id, tariff_type, valid_from DESC, valid_to);

CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id uuid NOT NULL REFERENCES households(id) ON DELETE RESTRICT,
  entity_type text NOT NULL,
  entity_id uuid,
  action text NOT NULL,
  description text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_activity_log_household_created
  ON activity_log (household_id, created_at DESC);
