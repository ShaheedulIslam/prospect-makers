-- Loads the district and rent data. Run after schema.sql, from backend/:
--   psql prospect -f sql/seed.sql
-- Safe to run again: it empties the tables and reloads them.

\set ON_ERROR_STOP on

BEGIN;

TRUNCATE district CASCADE;

\copy district FROM 'data/district_with_coords.csv' WITH (FORMAT csv, HEADER true)

-- TODO: uncomment once the rent table is in schema.sql
-- \copy rent (district_code, bedrooms, monthly_rent) FROM 'data/rent.csv' WITH (FORMAT csv, HEADER true)

COMMIT;
