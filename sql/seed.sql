-- Fishing Log: species seed data
-- Run after schema.sql. Re-running schema.sql clears this table first.
-- image_path is left NULL; the grid can show the name until images are added.

USE fishing_log;

INSERT INTO species (common_name, scientific_name, image_path) VALUES
  ('Largemouth Bass',  'Micropterus salmoides',   NULL),
  ('Smallmouth Bass',  'Micropterus dolomieu',    NULL),
  ('Bluegill',         'Lepomis macrochirus',     NULL),
  ('Pumpkinseed',      'Lepomis gibbosus',        NULL),
  ('Black Crappie',    'Pomoxis nigromaculatus',  NULL),
  ('Yellow Perch',     'Perca flavescens',        NULL),
  ('Walleye',          'Sander vitreus',          NULL),
  ('Sauger',           'Sander canadensis',       NULL),
  ('Northern Pike',    'Esox lucius',             NULL),
  ('Muskellunge',      'Esox masquinongy',        NULL),
  ('Channel Catfish',  'Ictalurus punctatus',     NULL),
  ('Flathead Catfish', 'Pylodictis olivaris',     NULL),
  ('White Bass',       'Morone chrysops',         NULL),
  ('Rainbow Trout',    'Oncorhynchus mykiss',     NULL),
  ('Brown Trout',      'Salmo trutta',            NULL),
  ('Common Carp',      'Cyprinus carpio',         NULL);
