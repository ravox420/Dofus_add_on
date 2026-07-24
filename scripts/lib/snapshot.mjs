import { readFile } from "node:fs/promises";

const confidenceLevels = new Set(["high", "medium", "low", "unknown"]);
const verificationStatuses = new Set(["verified", "unverified", "unknown"]);

export function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim()
    .replace(/\s+/g, " ");
}

function assertNonEmptyString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} deve ser uma string não vazia.`);
  }
}

function assertArray(value, field) {
  if (!Array.isArray(value)) {
    throw new Error(`${field} deve ser uma lista.`);
  }
}

function validateSource(source) {
  if (!source || typeof source !== "object") {
    throw new Error("snapshot.source deve ser um objeto.");
  }

  assertNonEmptyString(source.id, "snapshot.source.id");
  assertNonEmptyString(source.name, "snapshot.source.name");
  assertNonEmptyString(source.collectedAt, "snapshot.source.collectedAt");

  if (!confidenceLevels.has(source.confidence)) {
    throw new Error("snapshot.source.confidence possui valor inválido.");
  }

  if (!verificationStatuses.has(source.verificationStatus)) {
    throw new Error("snapshot.source.verificationStatus possui valor inválido.");
  }
}

function validateNamedRecords(records, field) {
  assertArray(records, field);
  const ids = new Set();

  for (const [index, record] of records.entries()) {
    if (!record || typeof record !== "object") {
      throw new Error(`${field}[${index}] deve ser um objeto.`);
    }

    assertNonEmptyString(record.id, `${field}[${index}].id`);
    assertNonEmptyString(record.name, `${field}[${index}].name`);

    if (ids.has(record.id)) {
      throw new Error(`${field} contém o id duplicado "${record.id}".`);
    }

    ids.add(record.id);
  }
}

export function validateSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new Error("O snapshot deve ser um objeto JSON.");
  }

  if (snapshot.schemaVersion !== 1) {
    throw new Error("schemaVersion deve ser igual a 1.");
  }

  assertNonEmptyString(snapshot.id, "snapshot.id");
  validateSource(snapshot.source);

  if (!snapshot.data || typeof snapshot.data !== "object") {
    throw new Error("snapshot.data deve ser um objeto.");
  }

  validateNamedRecords(snapshot.data.items, "snapshot.data.items");
  validateNamedRecords(snapshot.data.resources, "snapshot.data.resources");
  validateNamedRecords(snapshot.data.monsters, "snapshot.data.monsters");

  return snapshot;
}

export async function readSnapshot(filePath) {
  const content = await readFile(filePath, "utf8");
  return validateSnapshot(JSON.parse(content));
}

export function normalizeSnapshot(snapshot) {
  const commonFields = (record) => ({
    ...record,
    searchName: normalizeSearchText(record.name),
    level:
      typeof record.level === "number"
        ? { min: record.level }
        : record.level,
    description: record.description,
    image: {
      ...(record.image ?? {}),
      alt: record.image?.alt ?? `Imagem de ${record.name}`,
    },
    source: snapshot.source,
  });

  return {
    schemaVersion: snapshot.schemaVersion,
    snapshot: {
      id: snapshot.id,
      source: snapshot.source,
    },
    data: {
      items: snapshot.data.items.map((record) => ({
        ...commonFields(record),
        kind: "item",
        type: record.type ?? "Outro",
        isPet: record.isPet ?? false,
        effects: record.effects ?? [],
        conditions: record.conditions ?? [],
        dropAvailability: record.dropAvailability ?? "unknown",
        recipeAvailability: record.recipeAvailability ?? "unknown",
      })),
      resources: snapshot.data.resources.map((record) => ({
        ...commonFields(record),
        kind: "resource",
        type: record.type ?? "Outro",
        category: record.category ?? "other",
        effects: record.effects ?? [],
        dropAvailability: record.dropAvailability ?? "unknown",
        recipeAvailability: record.recipeAvailability ?? "unknown",
        usedInRecipeIds: record.usedInRecipeIds ?? [],
      })),
      monsters: snapshot.data.monsters.map((record) => ({
        ...commonFields(record),
        kind: "monster",
        family: record.family ?? "Desconhecida",
        locations: record.locations ?? [],
        variations: (record.variations ?? []).map((variation) => ({
          ...variation,
          characteristics: variation.characteristics ?? [],
          resistances: variation.resistances ?? [],
          attacks: variation.attacks ?? [],
          drops: variation.drops ?? [],
        })),
      })),
    },
  };
}
