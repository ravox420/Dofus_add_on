import type { AvailabilityStatus } from "./common";
import type { ResourceCategory } from "./resources/resource";

export const ITEM_TYPES = [
  "Arma",
  "Elmo",
  "Capa",
  "Amuleto",
  "Anel",
  "Cinto",
  "Botas",
  "Escudo",
  "Dofus",
  "Mascote",
  "Outro",
] as const;

export const ITEM_SLOTS = [
  "Arma",
  "Cabeça",
  "Capa",
  "Amuleto",
  "Anel esquerdo",
  "Anel direito",
  "Cinto",
  "Botas",
  "Escudo",
  "Dofus",
  "Mascote",
] as const;

export const RESOURCE_CATEGORIES: ReadonlyArray<{
  value: ResourceCategory;
  label: string;
}> = [
  { value: "material", label: "Material" },
  { value: "consumable", label: "Consumível" },
  { value: "key", label: "Chave" },
  { value: "quest-item", label: "Item de missão" },
  { value: "other", label: "Outro" },
];

export const AVAILABILITY_OPTIONS: ReadonlyArray<{
  value: AvailabilityStatus;
  label: string;
}> = [
  { value: "yes", label: "Sim" },
  { value: "no", label: "Não" },
  { value: "unknown", label: "Desconhecido" },
];

export function availabilityLabel(status: AvailabilityStatus): string {
  return (
    AVAILABILITY_OPTIONS.find((option) => option.value === status)?.label ??
    "Desconhecido"
  );
}

export function resourceCategoryLabel(category: ResourceCategory): string {
  return (
    RESOURCE_CATEGORIES.find((option) => option.value === category)?.label ??
    "Outro"
  );
}
