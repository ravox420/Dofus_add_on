import type {
  AvailabilityStatus,
  CatalogEntity,
  Effect,
  EntityId,
} from "../common";
import type { Recipe } from "../recipes/recipe";

export type ResourceCategory =
  | "material"
  | "consumable"
  | "key"
  | "quest-item"
  | "other";

export interface Resource extends CatalogEntity {
  kind: "resource";
  type: string;
  category: ResourceCategory;
  profession?: string;
  effects: Effect[];
  recipe?: Recipe;
  dropAvailability: AvailabilityStatus;
  recipeAvailability: AvailabilityStatus;
  usedInRecipeIds: EntityId[];
}
