import catalog from "../../src/data/generated/catalog.json" with {
  type: "json",
};
import { BestiaryPage } from "../../src/features/bestiary/BestiaryPage.tsx";
import { ItemSearchPage } from "../../src/features/item-search/ItemSearchPage.tsx";
import { ResourceSearchPage } from "../../src/features/resource-search/ResourceSearchPage.tsx";
import type { Item } from "../../src/domain/items/item.ts";
import type { Monster } from "../../src/domain/monsters/monster.ts";
import type { Resource } from "../../src/domain/resources/resource.ts";
import { Fragment, type SmokeElement } from "./react-jsx-runtime.ts";

function collectText(value: unknown): string[] {
  if (value === null || value === undefined || typeof value === "boolean") {
    return [];
  }

  if (typeof value === "string" || typeof value === "number") {
    return [String(value)];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectText);
  }

  const element = value as SmokeElement;

  if (typeof element.type === "function") {
    return collectText(
      element.type(element.properties as Record<string, never>),
    );
  }

  if (element.type === Fragment || typeof element.type === "string") {
    return collectText(element.properties?.children);
  }

  return [];
}

function assertIncludes(renderedText: string, expected: string): void {
  if (!renderedText.includes(expected)) {
    throw new Error(`Renderização não contém "${expected}".`);
  }
}

function collectElements(value: unknown): SmokeElement[] {
  if (
    value === null ||
    value === undefined ||
    typeof value === "boolean" ||
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectElements);
  }

  const element = value as SmokeElement;

  if (typeof element.type === "function") {
    return collectElements(
      element.type(element.properties as Record<string, never>),
    );
  }

  return [
    element,
    ...collectElements(element.properties?.children),
  ];
}

function assertClickableLabel(value: unknown, label: string): void {
  const match = collectElements(value).some(
    (element) =>
      element.type === "button" &&
      typeof element.properties?.onClick === "function" &&
      collectText(element.properties?.children).join(" ").includes(label),
  );

  if (!match) {
    throw new Error(`Não foi encontrado botão navegável para "${label}".`);
  }
}

const items = catalog.data.items as Item[];
const resources = catalog.data.resources as Resource[];
const monsters = catalog.data.monsters as Monster[];

const detailItems = structuredClone(items);
detailItems[0].conditions = [
  {
    id: "condition:test",
    rawText: "Condição exclusiva de teste",
    verificationStatus: "unknown",
  },
];
detailItems[0].set = {
  id: "set:test",
  name: "Conjunto de Teste",
  itemIds: ["item:39"],
  bonuses: [
    {
      equippedItemCount: 1,
      effects: [
        {
          id: "set-effect:test",
          type: "test",
          label: "Efeito",
          rawText: "Bônus exclusivo de teste",
          verificationStatus: "unknown",
        },
      ],
    },
  ],
};

const detailResources = structuredClone(resources);
detailResources[0].effects = [
  {
    id: "resource-effect:test",
    type: "test",
    label: "Efeito",
    rawText: "Efeito de recurso exclusivo de teste",
    verificationStatus: "unknown",
  },
];
detailResources[0].recipe = {
  id: "recipe:resource:test",
  verificationStatus: "unknown",
  ingredients: [
    {
      resourceId: "resource:473",
      name: "Bois de Châtaignier",
      quantity: 2,
    },
  ],
};

const detailMonsters = structuredClone(monsters);
detailMonsters[0].locations = [
  { area: "Área de Teste", subarea: "Subárea de Teste" },
];
detailMonsters[0].notes = "Observação exclusiva de teste";
detailMonsters[0].variations[0].attacks = [
  {
    id: "attack:test",
    name: "Ataque de Teste",
    description: "Descrição exclusiva de teste",
    verificationStatus: "unknown",
  },
];
detailMonsters[0].variations[0].drops = [
  {
    id: "drop:resource:test",
    resourceId: "resource:441",
    rate: { min: 1 },
    conditions: "Condição de drop exclusiva de teste",
    source: detailMonsters[0].source,
  },
  {
    id: "drop:item:test",
    itemId: "item:39",
    source: detailMonsters[0].source,
  },
];

const itemText = collectText(ItemSearchPage({ items })).join(" ");
const resourceText = collectText(ResourceSearchPage({ resources })).join(" ");
const bestiaryText = collectText(BestiaryPage({ monsters })).join(" ");
const itemDetailText = collectText(
  ItemSearchPage({
    items: detailItems,
    monsters: detailMonsters,
    resources,
    initialSelectionId: "item:39",
    onNavigateToMonster: () => undefined,
    onNavigateToResource: () => undefined,
  }),
).join(" ");
const resourceDetailText = collectText(
  ResourceSearchPage({
    items,
    monsters: detailMonsters,
    resources: detailResources,
    initialSelectionId: "resource:441",
    onNavigateToItem: () => undefined,
    onNavigateToMonster: () => undefined,
    onNavigateToResource: () => undefined,
  }),
).join(" ");
const bestiaryDetailText = collectText(
  BestiaryPage({
    items,
    monsters: detailMonsters,
    resources,
    initialSelectionId: "monster:37",
    onNavigateToItem: () => undefined,
    onNavigateToResource: () => undefined,
  }),
).join(" ");

assertIncludes(itemText, "Petite Amulette du Hibou");
assertIncludes(itemText, "◇");
assertIncludes(resourceText, "Cuivre");
assertIncludes(resourceText, "Bois de Châtaignier");
assertIncludes(bestiaryText, "Craqueleur");
assertIncludes(itemDetailText, "+2 en intelligence");
assertIncludes(itemDetailText, "Cuivre");
assertIncludes(itemDetailText, "Condição exclusiva de teste");
assertIncludes(itemDetailText, "Conjunto de Teste");
assertIncludes(itemDetailText, "Bônus exclusivo de teste");
assertIncludes(itemDetailText, "Craqueleur");
assertIncludes(resourceDetailText, "Petite Amulette du Hibou");
assertIncludes(resourceDetailText, "Efeito de recurso exclusivo de teste");
assertIncludes(resourceDetailText, "Receita de obtenção");
assertIncludes(bestiaryDetailText, "Grau 1");
assertIncludes(bestiaryDetailText, "Terra");
assertIncludes(bestiaryDetailText, "25");
assertIncludes(bestiaryDetailText, "Não verificado");
assertIncludes(bestiaryDetailText, "Área de Teste");
assertIncludes(bestiaryDetailText, "Subárea de Teste");
assertIncludes(bestiaryDetailText, "Observação exclusiva de teste");
assertIncludes(bestiaryDetailText, "Ataque de Teste");
assertIncludes(bestiaryDetailText, "Cuivre");
assertIncludes(bestiaryDetailText, "Petite Amulette du Hibou");
assertIncludes(bestiaryDetailText, "Condição de drop exclusiva de teste");

assertClickableLabel(
  ItemSearchPage({
    items: detailItems,
    monsters: detailMonsters,
    resources,
    initialSelectionId: "item:39",
    onNavigateToMonster: () => undefined,
    onNavigateToResource: () => undefined,
  }),
  "Craqueleur",
);
assertClickableLabel(
  ResourceSearchPage({
    items,
    monsters: detailMonsters,
    resources: detailResources,
    initialSelectionId: "resource:441",
    onNavigateToItem: () => undefined,
    onNavigateToMonster: () => undefined,
    onNavigateToResource: () => undefined,
  }),
  "Petite Amulette du Hibou",
);
assertClickableLabel(
  BestiaryPage({
    items,
    monsters: detailMonsters,
    resources,
    initialSelectionId: "monster:37",
    onNavigateToItem: () => undefined,
    onNavigateToResource: () => undefined,
  }),
  "Cuivre",
);

console.log(
  "Smoke render: lists and details for item, resource and bestiary rendered.",
);
