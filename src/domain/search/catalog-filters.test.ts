import { describe, expect, it } from "vitest";
import type { SourceReference } from "../common";
import type { Item } from "../items/item";
import type { Monster } from "../monsters/monster";
import type { Resource } from "../resources/resource";
import {
  filterItems,
  filterMonsters,
  filterResources,
} from "./catalog-filters";

const source: SourceReference = {
  id: "source",
  name: "Fonte de teste",
  collectedAt: "2026-07-24",
  confidence: "high",
  verificationStatus: "verified",
};

const common = {
  searchName: "registro",
  image: { alt: "Imagem de teste" },
  source,
};

const item: Item = {
  ...common,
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

const resource: Resource = {
  ...common,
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

const monster: Monster = {
  ...common,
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

describe("filtros de catálogo", () => {
  it("combina nome e filtros de item", () => {
    expect(
      filterItems([item], {
        text: "elmo aureo",
        slot: "Cabeça",
        recipeAvailability: "yes",
      }),
    ).toEqual([item]);
  });

  it("filtra recursos por categoria e nível", () => {
    expect(
      filterResources([resource], {
        text: "pao",
        category: "consumable",
        max: 10,
      }),
    ).toEqual([resource]);
  });

  it("filtra monstros por localização e variação", () => {
    expect(
      filterMonsters([monster], {
        text: "criatura",
        area: "Área",
        variation: "Grau 1",
      }),
    ).toEqual([monster]);
  });
});
