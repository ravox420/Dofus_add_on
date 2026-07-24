import type { Item } from "../domain/items/item";
import type { Monster } from "../domain/monsters/monster";
import type { Resource } from "../domain/resources/resource";

export interface CatalogRepository {
  listItems(): Promise<Item[]>;
  listResources(): Promise<Resource[]>;
  listMonsters(): Promise<Monster[]>;
}

export class EmptyCatalogRepository implements CatalogRepository {
  async listItems(): Promise<Item[]> {
    return [];
  }

  async listResources(): Promise<Resource[]> {
    return [];
  }

  async listMonsters(): Promise<Monster[]> {
    return [];
  }
}
