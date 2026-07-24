import type { AvailabilityStatus } from "../common";
import type { Item } from "../items/item";
import type { Monster } from "../monsters/monster";
import type { Resource, ResourceCategory } from "../resources/resource";
import { matchesName } from "./normalize-search.ts";

export interface LevelFilter {
  min?: number;
  max?: number;
}

export interface ItemFilters extends LevelFilter {
  text: string;
  type?: string;
  slot?: string;
  setName?: string;
  hasConditions?: boolean;
  dropAvailability?: AvailabilityStatus;
  recipeAvailability?: AvailabilityStatus;
}

export interface ResourceFilters extends LevelFilter {
  text: string;
  category?: ResourceCategory;
  profession?: string;
  dropAvailability?: AvailabilityStatus;
  recipeAvailability?: AvailabilityStatus;
  usedInRecipes?: boolean;
}

export interface MonsterFilters extends LevelFilter {
  text: string;
  family?: string;
  area?: string;
  subarea?: string;
  variation?: string;
  hasKnownDrops?: boolean;
}

function isWithinLevel(
  level: { min: number; max?: number } | undefined,
  filter: LevelFilter,
): boolean {
  if (!level) {
    return filter.min === undefined && filter.max === undefined;
  }

  const entityMax = level.max ?? level.min;
  const aboveMinimum = filter.min === undefined || entityMax >= filter.min;
  const belowMaximum = filter.max === undefined || level.min <= filter.max;
  return aboveMinimum && belowMaximum;
}

export function filterItems(items: Item[], filters: ItemFilters): Item[] {
  return items.filter(
    (item) =>
      matchesName(item.name, filters.text) &&
      isWithinLevel(item.level, filters) &&
      (!filters.type || item.type === filters.type) &&
      (!filters.slot || item.slot === filters.slot) &&
      (!filters.setName || item.set?.name === filters.setName) &&
      (filters.hasConditions === undefined ||
        (item.conditions.length > 0) === filters.hasConditions) &&
      (!filters.dropAvailability ||
        item.dropAvailability === filters.dropAvailability) &&
      (!filters.recipeAvailability ||
        item.recipeAvailability === filters.recipeAvailability),
  );
}

export function filterResources(
  resources: Resource[],
  filters: ResourceFilters,
): Resource[] {
  return resources.filter(
    (resource) =>
      matchesName(resource.name, filters.text) &&
      isWithinLevel(resource.level, filters) &&
      (!filters.category || resource.category === filters.category) &&
      (!filters.profession || resource.profession === filters.profession) &&
      (!filters.dropAvailability ||
        resource.dropAvailability === filters.dropAvailability) &&
      (!filters.recipeAvailability ||
        resource.recipeAvailability === filters.recipeAvailability) &&
      (filters.usedInRecipes === undefined ||
        (resource.usedInRecipeIds.length > 0) === filters.usedInRecipes),
  );
}

export function filterMonsters(
  monsters: Monster[],
  filters: MonsterFilters,
): Monster[] {
  return monsters.filter((monster) => {
    const levels = monster.variations.map((variation) => variation.level);
    const matchesLevel =
      (filters.min === undefined && filters.max === undefined) ||
      levels.some((level) => isWithinLevel(level, filters));

    return (
      matchesName(monster.name, filters.text) &&
      matchesLevel &&
      (!filters.family || monster.family === filters.family) &&
      (!filters.area ||
        monster.locations.some((location) => location.area === filters.area)) &&
      (!filters.subarea ||
        monster.locations.some(
          (location) => location.subarea === filters.subarea,
        )) &&
      (!filters.variation ||
        monster.variations.some(
          (variation) => variation.label === filters.variation,
        )) &&
      (filters.hasKnownDrops === undefined ||
        monster.variations.some((variation) => variation.drops.length > 0) ===
          filters.hasKnownDrops)
    );
  });
}
