import catalog from "./generated/catalog.json";
import type { Item } from "../domain/items/item";
import type { Monster } from "../domain/monsters/monster";
import type { Resource } from "../domain/resources/resource";
import type { CatalogRepository } from "./catalog-repository";

interface GeneratedCatalog {
  data: {
    items: Item[];
    resources: Resource[];
    monsters: Monster[];
  };
}

const generatedCatalog = catalog as GeneratedCatalog;

export class JsonCatalogRepository implements CatalogRepository {
  async listItems(): Promise<Item[]> {
    return generatedCatalog.data.items;
  }

  async listResources(): Promise<Resource[]> {
    return generatedCatalog.data.resources;
  }

  async listMonsters(): Promise<Monster[]> {
    return generatedCatalog.data.monsters;
  }
}
