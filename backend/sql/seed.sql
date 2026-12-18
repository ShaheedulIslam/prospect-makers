-- Loads the district and rent data. Run after schema.sql, from backend/:
--   psql prospect -f sql/seed.sql
-- Safe to run again: it empties the tables and reloads them.

\set ON_ERROR_STOP on

BEGIN;

TRUNCATE district CASCADE;

\copy district FROM 'data/district_with_coords.csv' WITH (FORMAT csv, HEADER true)

-- Give every district one of the 10 London photos. Districts are taken in code order
-- and the photos repeat 1, 2, ... 10, 1, 2 ... so the same district always gets the same photo.
CREATE TEMP TABLE london_photo (n INTEGER, alt_text TEXT, credit TEXT, licence TEXT, source_url TEXT);
\copy london_photo FROM 'data/london_photo.csv' WITH (FORMAT csv, HEADER true)

INSERT INTO district_image (district_code, image_url, alt_text, credit, licence, source_url)
SELECT d.code, '/images/london/' || LPAD(p.n::text, 2, '0') || '.jpg',
       p.alt_text, p.credit, p.licence, p.source_url
FROM (SELECT code, (row_number() OVER (ORDER BY code) - 1) % 10 + 1 AS n FROM district) d
JOIN london_photo p ON p.n = d.n;

-- TODO: uncomment once the rent table is in schema.sql (DONE) 17/12/2026
\copy rent (district_code, bedrooms, monthly_rent) FROM 'data/rent.csv' WITH (FORMAT csv, HEADER true)

COMMIT;
