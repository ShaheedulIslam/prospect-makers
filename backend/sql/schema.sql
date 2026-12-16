

-- ============================================================
-- 01 app_user (Ben)
-- TODO: paste CREATE TABLE app_user here
-- ============================================================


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
-- TODO: paste CREATE TABLE rent here
-- ============================================================


-- ============================================================
-- 04 search (Zdravko)  -- references app_user
-- TODO: paste CREATE TABLE search here
-- ============================================================


-- ============================================================
-- 05 destination (Riasat)  -- references search
-- TODO: paste CREATE TABLE destination here
-- ============================================================
