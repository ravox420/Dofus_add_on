PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  url TEXT,
  origin TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS data_snapshots (
  id TEXT PRIMARY KEY NOT NULL,
  source_id TEXT NOT NULL REFERENCES sources(id),
  collected_at TEXT NOT NULL,
  game_version TEXT,
  confidence TEXT NOT NULL CHECK (
    confidence IN ('high', 'medium', 'low', 'unknown')
  ),
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  imported_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS item_types (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  slot TEXT
);

CREATE TABLE IF NOT EXISTS resource_types (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (
    category IN ('material', 'consumable', 'key', 'quest-item', 'other')
  )
);

CREATE TABLE IF NOT EXISTS item_sets (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  item_type_id TEXT NOT NULL REFERENCES item_types(id),
  level INTEGER,
  description TEXT,
  image_local_path TEXT,
  image_remote_url TEXT,
  is_pet INTEGER NOT NULL DEFAULT 0 CHECK (is_pet IN (0, 1)),
  drop_availability TEXT NOT NULL CHECK (
    drop_availability IN ('yes', 'no', 'unknown')
  ),
  recipe_availability TEXT NOT NULL CHECK (
    recipe_availability IN ('yes', 'no', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE INDEX IF NOT EXISTS idx_items_search_name ON items(search_name);
CREATE INDEX IF NOT EXISTS idx_items_type_level ON items(item_type_id, level);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  resource_type_id TEXT NOT NULL REFERENCES resource_types(id),
  level INTEGER,
  description TEXT,
  profession TEXT,
  image_local_path TEXT,
  image_remote_url TEXT,
  drop_availability TEXT NOT NULL CHECK (
    drop_availability IN ('yes', 'no', 'unknown')
  ),
  recipe_availability TEXT NOT NULL CHECK (
    recipe_availability IN ('yes', 'no', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE INDEX IF NOT EXISTS idx_resources_search_name ON resources(search_name);
CREATE INDEX IF NOT EXISTS idx_resources_type_level
  ON resources(resource_type_id, level);

CREATE TABLE IF NOT EXISTS set_items (
  set_id TEXT NOT NULL REFERENCES item_sets(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  PRIMARY KEY (set_id, item_id)
);

CREATE TABLE IF NOT EXISTS item_effects (
  id TEXT PRIMARY KEY NOT NULL,
  item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  effect_type TEXT NOT NULL,
  label TEXT NOT NULL,
  value_min REAL,
  value_max REAL,
  unit TEXT,
  raw_text TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE INDEX IF NOT EXISTS idx_item_effects_type
  ON item_effects(effect_type, item_id);

CREATE TABLE IF NOT EXISTS resource_effects (
  id TEXT PRIMARY KEY NOT NULL,
  resource_id TEXT NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  effect_type TEXT NOT NULL,
  label TEXT NOT NULL,
  value_min REAL,
  value_max REAL,
  unit TEXT,
  raw_text TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE TABLE IF NOT EXISTS item_conditions (
  id TEXT PRIMARY KEY NOT NULL,
  item_id TEXT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  characteristic TEXT,
  operator TEXT,
  comparison_value REAL,
  raw_text TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE INDEX IF NOT EXISTS idx_item_conditions_characteristic
  ON item_conditions(characteristic, item_id);

CREATE TABLE IF NOT EXISTS set_bonuses (
  id TEXT PRIMARY KEY NOT NULL,
  set_id TEXT NOT NULL REFERENCES item_sets(id) ON DELETE CASCADE,
  equipped_item_count INTEGER NOT NULL CHECK (equipped_item_count > 0),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  UNIQUE (set_id, equipped_item_count)
);

CREATE TABLE IF NOT EXISTS set_bonus_effects (
  id TEXT PRIMARY KEY NOT NULL,
  set_bonus_id TEXT NOT NULL REFERENCES set_bonuses(id) ON DELETE CASCADE,
  effect_type TEXT NOT NULL,
  label TEXT NOT NULL,
  value_min REAL,
  value_max REAL,
  unit TEXT,
  raw_text TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE TABLE IF NOT EXISTS monster_families (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  search_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS monsters (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  family_id TEXT NOT NULL REFERENCES monster_families(id),
  description TEXT,
  notes TEXT,
  image_local_path TEXT,
  image_remote_url TEXT,
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE INDEX IF NOT EXISTS idx_monsters_search_name ON monsters(search_name);
CREATE INDEX IF NOT EXISTS idx_monsters_family ON monsters(family_id);

CREATE TABLE IF NOT EXISTS monster_variations (
  id TEXT PRIMARY KEY NOT NULL,
  monster_id TEXT NOT NULL REFERENCES monsters(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  level_min INTEGER NOT NULL CHECK (level_min >= 0),
  level_max INTEGER CHECK (level_max IS NULL OR level_max >= level_min),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  UNIQUE (monster_id, label)
);

CREATE INDEX IF NOT EXISTS idx_monster_variations_level
  ON monster_variations(level_min, level_max);

CREATE TABLE IF NOT EXISTS monster_characteristics (
  id TEXT PRIMARY KEY NOT NULL,
  variation_id TEXT NOT NULL REFERENCES monster_variations(id) ON DELETE CASCADE,
  characteristic TEXT NOT NULL,
  value_min REAL,
  value_max REAL,
  raw_text TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE TABLE IF NOT EXISTS monster_resistances (
  id TEXT PRIMARY KEY NOT NULL,
  variation_id TEXT NOT NULL REFERENCES monster_variations(id) ON DELETE CASCADE,
  element TEXT NOT NULL,
  percentage_min REAL NOT NULL,
  percentage_max REAL,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  UNIQUE (variation_id, element)
);

CREATE TABLE IF NOT EXISTS monster_attacks (
  id TEXT PRIMARY KEY NOT NULL,
  variation_id TEXT NOT NULL REFERENCES monster_variations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id)
);

CREATE TABLE IF NOT EXISTS areas (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  search_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subareas (
  id TEXT PRIMARY KEY NOT NULL,
  area_id TEXT NOT NULL REFERENCES areas(id),
  name TEXT NOT NULL,
  search_name TEXT NOT NULL,
  UNIQUE (area_id, name)
);

CREATE TABLE IF NOT EXISTS monster_locations (
  monster_id TEXT NOT NULL REFERENCES monsters(id) ON DELETE CASCADE,
  variation_id TEXT REFERENCES monster_variations(id) ON DELETE CASCADE,
  subarea_id TEXT NOT NULL REFERENCES subareas(id),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  PRIMARY KEY (monster_id, variation_id, subarea_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_monster_locations_unique
  ON monster_locations(monster_id, ifnull(variation_id, ''), subarea_id);

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY NOT NULL,
  output_item_id TEXT REFERENCES items(id) ON DELETE CASCADE,
  output_resource_id TEXT REFERENCES resources(id) ON DELETE CASCADE,
  profession TEXT,
  profession_level INTEGER,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  CHECK (
    (output_item_id IS NOT NULL AND output_resource_id IS NULL)
    OR (output_item_id IS NULL AND output_resource_id IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  recipe_id TEXT NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL REFERENCES resources(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  PRIMARY KEY (recipe_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_resource
  ON recipe_ingredients(resource_id);

CREATE TABLE IF NOT EXISTS drops (
  id TEXT PRIMARY KEY NOT NULL,
  monster_id TEXT NOT NULL REFERENCES monsters(id) ON DELETE CASCADE,
  variation_id TEXT REFERENCES monster_variations(id) ON DELETE CASCADE,
  item_id TEXT REFERENCES items(id) ON DELETE CASCADE,
  resource_id TEXT REFERENCES resources(id) ON DELETE CASCADE,
  rate_min REAL,
  rate_max REAL,
  conditions TEXT,
  verification_status TEXT NOT NULL CHECK (
    verification_status IN ('verified', 'unverified', 'unknown')
  ),
  snapshot_id TEXT NOT NULL REFERENCES data_snapshots(id),
  CHECK (
    (item_id IS NOT NULL AND resource_id IS NULL)
    OR (item_id IS NULL AND resource_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_drops_monster ON drops(monster_id, variation_id);
CREATE INDEX IF NOT EXISTS idx_drops_item ON drops(item_id);
CREATE INDEX IF NOT EXISTS idx_drops_resource ON drops(resource_id);
