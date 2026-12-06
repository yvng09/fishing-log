-- Fishing Log: database schema
-- Matches the Milestone 2 ERD (users, species, catches, personal_bests).
-- Works on MySQL 8.0.16+ and MariaDB 10.2+ (XAMPP).
-- Run this first, then seed.sql.

CREATE DATABASE IF NOT EXISTS fishing_log
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fishing_log;

-- Drop in reverse dependency order so the script can be re-run safely
DROP TABLE IF EXISTS personal_bests;
DROP TABLE IF EXISTS catches;
DROP TABLE IF EXISTS species;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------
-- users: one row per registered account
-- ---------------------------------------------------------------
CREATE TABLE users (
  user_id        INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  username       VARCHAR(50)   NOT NULL,
  email          VARCHAR(100)  NOT NULL,
  password_hash  VARCHAR(255)  NOT NULL,          -- password_hash() output (bcrypt)
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- species: fixed list, loaded by seed.sql (users pick from a dropdown)
-- ---------------------------------------------------------------
CREATE TABLE species (
  species_id       INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  common_name      VARCHAR(100)  NOT NULL,
  scientific_name  VARCHAR(100)  NULL,
  image_path       VARCHAR(255)  NULL,             -- optional tile image for the grid
  PRIMARY KEY (species_id),
  UNIQUE KEY uq_species_common_name (common_name)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- catches: every logged catch
-- Units are fixed: inches and pounds (domain requirement).
-- ---------------------------------------------------------------
CREATE TABLE catches (
  catch_id    INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED   NOT NULL,
  species_id  INT UNSIGNED   NOT NULL,
  length_in   DECIMAL(5,2)   NOT NULL,             -- required: PB is ranked by length
  weight_lb   DECIMAL(6,2)   NULL,                 -- optional
  bait        VARCHAR(100)   NULL,
  location    VARCHAR(150)   NULL,
  caught_on   DATE           NOT NULL,
  photo_path  VARCHAR(255)   NOT NULL,             -- file saved in public/uploads/
  is_public   BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at  DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (catch_id),
  KEY idx_catches_user_species (user_id, species_id),
  KEY idx_catches_feed (is_public, created_at),
  CONSTRAINT fk_catches_user
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
  CONSTRAINT fk_catches_species
    FOREIGN KEY (species_id) REFERENCES species (species_id) ON DELETE RESTRICT,
  CONSTRAINT chk_catches_length CHECK (length_in > 0 AND length_in <= 120),
  CONSTRAINT chk_catches_weight CHECK (weight_lb IS NULL OR (weight_lb > 0 AND weight_lb <= 500))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- personal_bests: one row per (user, species) pointing at the best catch
-- Maintained by PersonalBestUpdater (Observer pattern).
-- ---------------------------------------------------------------
CREATE TABLE personal_bests (
  user_id     INT UNSIGNED  NOT NULL,
  species_id  INT UNSIGNED  NOT NULL,
  catch_id    INT UNSIGNED  NOT NULL,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, species_id),
  UNIQUE KEY uq_pb_catch (catch_id),
  CONSTRAINT fk_pb_user
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE,
  CONSTRAINT fk_pb_species
    FOREIGN KEY (species_id) REFERENCES species (species_id) ON DELETE RESTRICT,
  CONSTRAINT fk_pb_catch
    FOREIGN KEY (catch_id) REFERENCES catches (catch_id) ON DELETE CASCADE
) ENGINE=InnoDB;
