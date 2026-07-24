import type { CatalogRepository } from "./catalog-repository";
import { JsonCatalogRepository } from "./json-catalog-repository";
import { SqliteCatalogRepository } from "./sqlite-catalog-repository";

function isTauriRuntime(): boolean {
  return "__TAURI_INTERNALS__" in window;
}

export function createCatalogRepository(): CatalogRepository {
  return isTauriRuntime()
    ? new SqliteCatalogRepository()
    : new JsonCatalogRepository();
}
