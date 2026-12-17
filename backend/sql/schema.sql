

-- ============================================================
-- 01 app_user (Ben)
-- ============================================================

-- Emails must be lowercased in application code before saving or looking up.

CREATE TABLE app_user (
    id             SERIAL PRIMARY KEY,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 02 district (Llani)
-- ============================================================
CREATE TABLE district (
    code          TEXT PRIMARY KEY,
    display_name  TEXT,
    borough       TEXT NOT NULL,
    all_boroughs  TEXT,
    latitude      NUMERIC(9,6) NOT NULL,
    longitude     NUMERIC(9,6) NOT NULL
);


-- ============================================================
-- 03 rent (Shaheedul)  -- references district
CREATE TABLE rent (
    id             SERIAL PRIMARY KEY,
    district_code  TEXT NOT NULL REFERENCES district(code),
    bedrooms       TEXT NOT NULL
        CHECK (bedrooms IN ('room', 'studio', 'one_bed', 'two_bed', 'three_bed')),
    monthly_rent   INTEGER NOT NULL CHECK (monthly_rent > 0),
    UNIQUE (district_code, bedrooms)
);

-- ============================================================
-- district_image  -- references district
-- One photo per district. image_url is a path to a file we serve ourselves
-- (frontend/public/images/london/), never the picture itself.
-- credit, licence and source_url are needed to show the photographer's attribution.
CREATE TABLE district_image (
    district_code TEXT PRIMARY KEY REFERENCES district(code) ON DELETE CASCADE,
    image_url     TEXT NOT NULL,
    alt_text      TEXT NOT NULL,
    credit        TEXT NOT NULL,
    licence       TEXT NOT NULL,
    source_url    TEXT NOT NULL
);
-- ============================================================


-- ============================================================
-- 04 search (Zdravko)  -- references app_user
-- store the rental preferences for each saved search
CREATE TABLE search (

    id SERIAL PRIMARY KEY,
    -- link each search to an existing user
    user_id INTEGER NOT NULL REFERENCES app_user(id)
        -- deleting a user also deletes their saved searches
        ON DELETE CASCADE,
    -- allow users to give their search a descriptive name
    -- use 'My search' if no name is provided
    name TEXT NOT NULL DEFAULT 'My search',
    -- store the maximum monthly rental budget in whole pounds
    monthly_rent_budget INTEGER NOT NULL
        -- reject zero and negative budgets
        CHECK (monthly_rent_budget > 0),

    -- only accept property categories supported by the rent table
    bedrooms TEXT NOT NULL
        CHECK (bedrooms IN (
            'room',
            'studio',
            'one_bed',
            'two_bed',
            'three_bed'
        )),

    -- keep track of when the search was originally saved
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- allow searches to be sorted by most recently edited
    -- the application needs to update this whenever a search is edited
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- ============================================================


-- ============================================================
-- 05 destination (Riasat)  -- references search
-- TODO: paste CREATE TABLE destination here
-- ============================================================

CREATE TABLE destination (

    -- Unique id for each destination, generated automatically.
    id              SERIAL PRIMARY KEY,

    -- Which search this destination belongs to.
    -- REFERENCES = must match an existing search.id (no orphan rows).
    -- ON DELETE CASCADE = if the search is deleted, delete this row too.
    search_id       INTEGER NOT NULL REFERENCES search(id) ON DELETE CASCADE,

    -- The label the user gives it, e.g. 'Work', 'Partner'.
    name            TEXT NOT NULL,

    -- The address or postcode the user picked, e.g. 'EC2A 4PX'.
    address         TEXT NOT NULL,

    -- Coordinates from the geocode lookup (postcodes.io etc.).
    -- NUMERIC(9,6) = up to 3 digits before the decimal point, 6 after
    latitude        NUMERIC(9,6) NOT NULL,
    longitude       NUMERIC(9,6) NOT NULL,

    -- How many times a week the user makes this trip.
    -- Must be 1 to 168 (168 = hours in a week). BETWEEN includes both
    -- ends, so 1 and 168 are accepted; 0 and 169 are rejected.
    visits_per_week INTEGER NOT NULL CHECK (visits_per_week BETWEEN 1 AND 168),

    -- How the user travels there. Anything not in this list is rejected.
    -- CHECK THIS LIST against the supplied schema SQL and use its exact
    -- values - the frontend and backend must send the same words.
    mode            TEXT NOT NULL CHECK (mode IN ('transit', 'walking', 'cycling', 'driving')),

    -- TRUE = return trip (counts twice in the weekly time),
    -- FALSE = one way. Defaults to a return trip if not given.
    is_return       BOOLEAN NOT NULL DEFAULT TRUE,

    -- Order the destination cards appear in on the search page
    -- (0 = first). Lets users keep their list in the order they chose.
    position        INTEGER NOT NULL DEFAULT 0
);

-- Postgres does NOT index foreign keys automatically.
-- GET /api/searches/:id always loads destinations by search_id,
-- so this index keeps that lookup fast.
CREATE INDEX destination_search_id_idx ON destination (search_id);