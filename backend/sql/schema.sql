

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
