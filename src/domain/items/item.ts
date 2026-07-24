import type {
  AvailabilityStatus,
  CatalogEntity,
  Condition,
  Effect,
  EntityId,
} from "../common";
import type { Recipe } from "../recipes/recipe";

export interface SetBonus {
  equippedItemCount: number;
  effects: Effect[];
}

export interface ItemSet {
  id: EntityId;
  name: string;
  itemIds: EntityId[];
  bonuses: SetBonus[];
}

export interface Item extends CatalogEntity {
  kind: "item";
  type: string;
  slot?: string;
  isPet: boolean;
  effects: Effect[];
  conditions: Condition[];
  set?: ItemSet;
  recipe?: Recipe;
  dropAvailability: AvailabilityStatus;
  recipeAvailability: AvailabilityStatus;
}
