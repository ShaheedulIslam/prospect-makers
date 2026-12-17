-- DEV ONLY: drops every table so schema.sql can be run again from scratch.
-- Never run this against real data. Children are dropped before parents.
DROP TABLE IF EXISTS destination;
DROP TABLE IF EXISTS search;
DROP TABLE IF EXISTS rent;
DROP TABLE IF EXISTS district_image;
DROP TABLE IF EXISTS district;
DROP TABLE IF EXISTS app_user;
