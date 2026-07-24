import type {
  CatalogEntity,
  Effect,
  EntityId,
  Location,
  NumericRange,
  SourceReference,
  VerificationStatus,
} from "../common";

export interface Resistance {
  element: string;
  percentage: NumericRange;
  verificationStatus: VerificationStatus;
}

export interface MonsterAttack {
  id: EntityId;
  name: string;
  description?: string;
  verificationStatus: VerificationStatus;
}

export interface Drop {
  id: EntityId;
  itemId?: EntityId;
  resourceId?: EntityId;
  rate?: NumericRange;
  conditions?: string;
  source: SourceReference;
}

export interface MonsterVariation {
  id: EntityId;
  label: string;
  level: NumericRange;
  characteristics: Effect[];
  resistances: Resistance[];
  attacks: MonsterAttack[];
  drops: Drop[];
}

export interface Monster extends CatalogEntity {
  kind: "monster";
  family: string;
  locations: Location[];
  variations: MonsterVariation[];
  notes?: string;
}
