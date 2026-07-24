export type EntityId = string;

export type VerificationStatus = "verified" | "unverified" | "unknown";

export type ConfidenceLevel = "high" | "medium" | "low" | "unknown";

export type AvailabilityStatus = "yes" | "no" | "unknown";

export interface SourceReference {
  id: EntityId;
  name: string;
  url?: string;
  origin?: string;
  collectedAt: string;
  gameVersion?: string;
  confidence: ConfidenceLevel;
  verificationStatus: VerificationStatus;
}

export interface ImageReference {
  localPath?: string;
  remoteUrl?: string;
  alt: string;
}

export interface NumericRange {
  min: number;
  max?: number;
}

export interface Effect {
  id: EntityId;
  type: string;
  label: string;
  value?: NumericRange;
  unit?: string;
  rawText: string;
  verificationStatus: VerificationStatus;
}

export interface Condition {
  id: EntityId;
  characteristic?: string;
  operator?: string;
  value?: number;
  rawText: string;
  verificationStatus: VerificationStatus;
}

export interface Location {
  area: string;
  subarea: string;
}

export interface CatalogEntity {
  id: EntityId;
  name: string;
  searchName: string;
  level?: NumericRange;
  description?: string;
  image: ImageReference;
  source: SourceReference;
}
