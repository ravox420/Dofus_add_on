import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import {
  normalizeSearchText,
  normalizeSnapshot,
  validateSnapshot,
} from "../lib/snapshot.mjs";
import {
  matchesName as matchesApplicationName,
  normalizeSearchText as normalizeApplicationSearchText,
} from "../../src/domain/search/normalize-search.ts";
import {
  filterItems,
  filterMonsters,
  filterResources,
} from "../../src/domain/search/catalog-filters.ts";

const validSnapshot = {
  schemaVersion: 1,
  id: "test-snapshot",
  source: {
    id: "test-source",
    name: "Fonte exclusiva de teste",
    collectedAt: "2026-07-24",
    confidence: "unknown",
    verificationStatus: "unverified",
  },
  data: {
    items: [{ id: "test-item", name: "Elmo Áureo" }],
    resources: [{ id: "test-resource", name: "Pão Dourado" }],
    monsters: [{ id: "test-monster", name: "Criatura de Teste" }],
  },
};

const applicationSource = {
  id: "test-source",
  name: "Fonte de teste",
  collectedAt: "2026-07-24",
  confidence: "high",
  verificationStatus: "verified",
};

const applicationEntity = {
  searchName: "registro",
  image: { alt: "Imagem de teste" },
  source: applicationSource,
};

const applicationItem = {
  ...applicationEntity,
  id: "item",
  kind: "item",
  name: "Elmo Áureo",
  type: "Elmo",
  slot: "Cabeça",
  level: { min: 30 },
  isPet: false,
  effects: [],
  conditions: [],
  dropAvailability: "unknown",
  recipeAvailability: "yes",
};

const applicationResource = {
  ...applicationEntity,
  id: "resource",
  kind: "resource",
  name: "Pão Dourado",
  type: "Pão",
  category: "consumable",
  level: { min: 10 },
  effects: [],
  dropAvailability: "no",
  recipeAvailability: "yes",
  usedInRecipeIds: [],
};

const applicationMonster = {
  ...applicationEntity,
  id: "monster",
  kind: "monster",
  name: "Criatura de Teste",
  family: "Família",
  locations: [{ area: "Área", subarea: "Subárea" }],
  variations: [
    {
      id: "grade",
      label: "Grau 1",
      level: { min: 20 },
      characteristics: [],
      resistances: [],
      attacks: [],
      drops: [],
    },
  ],
};

test("normalização ignora caixa, acentos e espaços excedentes", () => {
  assert.equal(normalizeSearchText("  PÃO   DOURADO "), "pao dourado");
  assert.equal(
    normalizeApplicationSearchText("  PÃO   DOURADO "),
    "pao dourado",
  );
  assert.equal(matchesApplicationName("Geleia de Morango", "geléia"), true);
});

test("filtros da aplicação combinam nome e critérios fixos", () => {
  assert.deepEqual(
    filterItems([applicationItem], {
      text: "elmo aureo",
      slot: "Cabeça",
      recipeAvailability: "yes",
    }),
    [applicationItem],
  );

  assert.deepEqual(
    filterResources([applicationResource], {
      text: "pao",
      category: "consumable",
      max: 10,
    }),
    [applicationResource],
  );

  assert.deepEqual(
    filterMonsters([applicationMonster], {
      text: "criatura",
      area: "Área",
      variation: "Grau 1",
    }),
    [applicationMonster],
  );
});

test("snapshot válido é normalizado de forma determinística", () => {
  const normalized = normalizeSnapshot(validateSnapshot(validSnapshot));

  assert.equal(normalized.data.items[0].searchName, "elmo aureo");
  assert.equal(normalized.data.items[0].kind, "item");
  assert.equal(normalized.data.items[0].dropAvailability, "unknown");
  assert.equal(normalized.data.resources[0].searchName, "pao dourado");
  assert.equal(normalized.data.resources[0].category, "other");
  assert.equal(normalized.data.monsters[0].family, "Desconhecida");
});

test("importação manual é repetível", () => {
  const temporaryDirectory = mkdtempSync(join(tmpdir(), "dofus-glossary-"));
  const inputPath = join(temporaryDirectory, "snapshot.json");
  const firstOutputPath = join(temporaryDirectory, "catalog-1.json");
  const secondOutputPath = join(temporaryDirectory, "catalog-2.json");

  try {
    writeFileSync(inputPath, JSON.stringify(validSnapshot), "utf8");

    for (const outputPath of [firstOutputPath, secondOutputPath]) {
      const result = spawnSync(
        process.execPath,
        ["scripts/import/import-snapshot.mjs", inputPath, outputPath],
        { encoding: "utf8" },
      );

      assert.equal(result.status, 0, result.stderr);
    }

    assert.equal(
      readFileSync(firstOutputPath, "utf8"),
      readFileSync(secondOutputPath, "utf8"),
    );
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});

test("exportação preserva os metadados do snapshot", () => {
  const temporaryDirectory = mkdtempSync(join(tmpdir(), "dofus-glossary-"));
  const inputPath = join(temporaryDirectory, "snapshot.json");
  const outputPath = join(temporaryDirectory, "exported.json");

  try {
    writeFileSync(inputPath, JSON.stringify(validSnapshot), "utf8");

    const result = spawnSync(
      process.execPath,
      ["scripts/export/export-snapshot.mjs", inputPath, outputPath],
      { encoding: "utf8" },
    );

    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(
      JSON.parse(readFileSync(outputPath, "utf8")),
      validSnapshot,
    );
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});

test("snapshot rejeita identificadores duplicados", () => {
  const invalidSnapshot = structuredClone(validSnapshot);
  invalidSnapshot.data.items.push({
    id: "test-item",
    name: "Outro item",
  });

  assert.throws(
    () => validateSnapshot(invalidSnapshot),
    /id duplicado "test-item"/,
  );
});

test("migrações criam o schema e semeiam o catálogo distribuído", () => {
  const database = new DatabaseSync(":memory:");
  const initialMigration = readFileSync(
    "scripts/migrations/0001_initial.sql",
    "utf8",
  );
  const seedMigration = readFileSync(
    "scripts/migrations/0002_seed_moonbot_documented_examples.sql",
    "utf8",
  );

  database.exec(initialMigration);
  database.exec(seedMigration);
  database.exec(seedMigration);

  const tables = database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    )
    .all();

  assert.equal(tables.length, 25);
  assert.ok(tables.some(({ name }) => name === "items"));
  assert.ok(tables.some(({ name }) => name === "monster_variations"));
  assert.ok(tables.some(({ name }) => name === "drops"));

  const catalog = JSON.parse(
    readFileSync("src/data/generated/catalog.json", "utf8"),
  );
  const itemNames = database
    .prepare("SELECT name FROM items ORDER BY search_name")
    .all()
    .map(({ name }) => name);
  const resourceNames = database
    .prepare("SELECT name FROM resources ORDER BY search_name")
    .all()
    .map(({ name }) => name);
  const monsterNames = database
    .prepare("SELECT name FROM monsters ORDER BY search_name")
    .all()
    .map(({ name }) => name);
  const ingredients = database
    .prepare(`
      SELECT r.name, ri.quantity
      FROM recipe_ingredients ri
      JOIN resources r ON r.id = ri.resource_id
      WHERE ri.recipe_id = 'recipe:item:39'
      ORDER BY r.search_name
    `)
    .all();

  assert.deepEqual(
    itemNames,
    catalog.data.items.map(({ name }) => name).sort(),
  );
  assert.deepEqual(
    resourceNames,
    catalog.data.resources.map(({ name }) => name).sort(),
  );
  assert.deepEqual(
    monsterNames,
    catalog.data.monsters.map(({ name }) => name).sort(),
  );
  assert.deepEqual(ingredients, [
    { name: "Bois de Châtaignier", quantity: 1 },
    { name: "Cuivre", quantity: 1 },
  ]);
  assert.equal(
    database
      .prepare(
        "SELECT verification_status FROM data_snapshots WHERE id = ?",
      )
      .get("moonbot-api-examples-2026-07-24").verification_status,
    "unverified",
  );

  database.close();
});
