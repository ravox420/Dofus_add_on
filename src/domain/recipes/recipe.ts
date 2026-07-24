import type { EntityId, VerificationStatus } from "../common";

export interface RecipeIngredient {
  resourceId: EntityId;
  name: string;
  quantity: number;
}

export interface Recipe {
  id: EntityId;
  profession?: string;
  professionLevel?: number;
  ingredients: RecipeIngredient[];
  verificationStatus: VerificationStatus;
}
