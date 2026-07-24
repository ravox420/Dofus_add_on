INSERT OR IGNORE INTO sources (
  id,
  name,
  url,
  origin,
  created_at
) VALUES (
  'moonbot-api-documentation',
  'Dofus Retro Wiki Public API — exemplos documentados',
  'https://github.com/Brizze0001/dofus-retro-wiki-api',
  'Transcrição manual dos exemplos públicos da documentação; dados não conferidos dentro do jogo.',
  '2026-07-24'
);

INSERT OR IGNORE INTO data_snapshots (
  id,
  source_id,
  collected_at,
  game_version,
  confidence,
  verification_status,
  imported_at
) VALUES (
  'moonbot-api-examples-2026-07-24',
  'moonbot-api-documentation',
  '2026-07-24',
  '1.29 (declarada pela fonte)',
  'low',
  'unverified',
  '2026-07-24'
);

INSERT OR IGNORE INTO item_types (id, name, slot)
VALUES ('item-type:amulet', 'Amuleto', 'Amuleto');

INSERT OR IGNORE INTO resource_types (id, name, category)
VALUES ('resource-type:material', 'Material', 'material');

INSERT OR IGNORE INTO monster_families (id, name, search_name)
VALUES ('monster-family:unknown', 'Desconhecida', 'desconhecida');

INSERT OR IGNORE INTO resources (
  id,
  name,
  search_name,
  resource_type_id,
  level,
  description,
  profession,
  image_local_path,
  image_remote_url,
  drop_availability,
  recipe_availability,
  snapshot_id
) VALUES
  (
    'resource:441',
    'Cuivre',
    'cuivre',
    'resource-type:material',
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    'unknown',
    'unknown',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'resource:473',
    'Bois de Châtaignier',
    'bois de chataignier',
    'resource-type:material',
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    'unknown',
    'unknown',
    'moonbot-api-examples-2026-07-24'
  );

INSERT OR IGNORE INTO items (
  id,
  name,
  search_name,
  item_type_id,
  level,
  description,
  image_local_path,
  image_remote_url,
  is_pet,
  drop_availability,
  recipe_availability,
  snapshot_id
) VALUES (
  'item:39',
  'Petite Amulette du Hibou',
  'petite amulette du hibou',
  'item-type:amulet',
  1,
  'Cette amulette augmente l''intelligence de son porteur.',
  NULL,
  NULL,
  0,
  'unknown',
  'yes',
  'moonbot-api-examples-2026-07-24'
);

INSERT OR IGNORE INTO item_effects (
  id,
  item_id,
  effect_type,
  label,
  value_min,
  value_max,
  unit,
  raw_text,
  verification_status,
  snapshot_id
) VALUES (
  'item-effect:39:intelligence',
  'item:39',
  'intelligence',
  'Inteligência',
  2,
  NULL,
  NULL,
  '+2 en intelligence',
  'unverified',
  'moonbot-api-examples-2026-07-24'
);

INSERT OR IGNORE INTO monsters (
  id,
  name,
  search_name,
  family_id,
  description,
  notes,
  image_local_path,
  image_remote_url,
  snapshot_id
) VALUES (
  'monster:37',
  'Craqueleur',
  'craqueleur',
  'monster-family:unknown',
  NULL,
  NULL,
  NULL,
  NULL,
  'moonbot-api-examples-2026-07-24'
);

INSERT OR IGNORE INTO monster_variations (
  id,
  monster_id,
  label,
  level_min,
  level_max,
  snapshot_id
) VALUES (
  'monster-variation:37:1',
  'monster:37',
  'Grau 1',
  1,
  NULL,
  'moonbot-api-examples-2026-07-24'
);

INSERT OR IGNORE INTO monster_characteristics (
  id,
  variation_id,
  characteristic,
  value_min,
  value_max,
  raw_text,
  verification_status,
  snapshot_id
) VALUES
  (
    'monster-characteristic:37:1:hp',
    'monster-variation:37:1',
    'health-points',
    100,
    NULL,
    'hp: 100',
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-characteristic:37:1:ap',
    'monster-variation:37:1',
    'action-points',
    5,
    NULL,
    'ap: 5',
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-characteristic:37:1:mp',
    'monster-variation:37:1',
    'movement-points',
    2,
    NULL,
    'mp: 2',
    'unverified',
    'moonbot-api-examples-2026-07-24'
  );

INSERT OR IGNORE INTO monster_resistances (
  variation_id,
  element,
  percentage_min,
  percentage_max,
  verification_status,
  snapshot_id
) VALUES
  (
    'monster-variation:37:1',
    'Neutro',
    0,
    NULL,
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-variation:37:1',
    'Terra',
    25,
    NULL,
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-variation:37:1',
    'Fogo',
    -50,
    NULL,
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-variation:37:1',
    'Água',
    6,
    NULL,
    'unverified',
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'monster-variation:37:1',
    'Ar',
    -12,
    NULL,
    'unverified',
    'moonbot-api-examples-2026-07-24'
  );

INSERT OR IGNORE INTO recipes (
  id,
  output_item_id,
  output_resource_id,
  profession,
  profession_level,
  verification_status,
  snapshot_id
) VALUES (
  'recipe:item:39',
  'item:39',
  NULL,
  NULL,
  NULL,
  'unverified',
  'moonbot-api-examples-2026-07-24'
);

INSERT OR IGNORE INTO recipe_ingredients (
  recipe_id,
  resource_id,
  quantity,
  snapshot_id
) VALUES
  (
    'recipe:item:39',
    'resource:441',
    1,
    'moonbot-api-examples-2026-07-24'
  ),
  (
    'recipe:item:39',
    'resource:473',
    1,
    'moonbot-api-examples-2026-07-24'
  );
