import Database from "@tauri-apps/plugin-sql";
import type {
  Condition,
  Effect,
  SourceReference,
  VerificationStatus,
} from "../domain/common";
import type { Item, ItemSet, SetBonus } from "../domain/items/item";
import type {
  Drop,
  Monster,
  MonsterAttack,
  MonsterVariation,
  Resistance,
} from "../domain/monsters/monster";
import type {
  Resource,
  ResourceCategory,
} from "../domain/resources/resource";
import type { Recipe, RecipeIngredient } from "../domain/recipes/recipe";
import type { CatalogRepository } from "./catalog-repository";

const DATABASE_URL = "sqlite:dofus-retro-glossary.db";

interface SourceRow {
  source_id: string;
  source_name: string;
  source_url: string | null;
  source_origin: string | null;
  collected_at: string;
  game_version: string | null;
  confidence: SourceReference["confidence"];
  verification_status: VerificationStatus;
}

interface ItemRow extends SourceRow {
  id: string;
  name: string;
  search_name: string;
  type: string;
  slot: string | null;
  level: number | null;
  description: string | null;
  image_local_path: string | null;
  image_remote_url: string | null;
  is_pet: number;
  drop_availability: Item["dropAvailability"];
  recipe_availability: Item["recipeAvailability"];
}

interface ResourceRow extends SourceRow {
  id: string;
  name: string;
  search_name: string;
  type: string;
  category: ResourceCategory;
  level: number | null;
  description: string | null;
  profession: string | null;
  image_local_path: string | null;
  image_remote_url: string | null;
  drop_availability: Resource["dropAvailability"];
  recipe_availability: Resource["recipeAvailability"];
}

interface EffectRow {
  id: string;
  owner_id: string;
  effect_type: string;
  label: string;
  value_min: number | null;
  value_max: number | null;
  unit: string | null;
  raw_text: string;
  verification_status: VerificationStatus;
}

interface ConditionRow {
  id: string;
  item_id: string;
  characteristic: string | null;
  operator: string | null;
  comparison_value: number | null;
  raw_text: string;
  verification_status: VerificationStatus;
}

interface SetRow {
  item_id: string;
  set_id: string;
  set_name: string;
}

interface SetBonusRow extends EffectRow {
  set_id: string;
  equipped_item_count: number;
}

interface MonsterRow extends SourceRow {
  id: string;
  name: string;
  search_name: string;
  family: string;
  description: string | null;
  notes: string | null;
  image_local_path: string | null;
  image_remote_url: string | null;
}

interface VariationRow {
  id: string;
  monster_id: string;
  label: string;
  level_min: number;
  level_max: number | null;
}

interface LocationRow {
  monster_id: string;
  variation_id: string | null;
  area: string;
  subarea: string;
}

interface CharacteristicRow {
  id: string;
  variation_id: string;
  characteristic: string;
  value_min: number | null;
  value_max: number | null;
  raw_text: string;
  verification_status: VerificationStatus;
}

interface ResistanceRow {
  variation_id: string;
  element: string;
  percentage_min: number;
  percentage_max: number | null;
  verification_status: VerificationStatus;
}

interface AttackRow {
  id: string;
  variation_id: string;
  name: string;
  description: string | null;
  verification_status: VerificationStatus;
}

interface DropRow extends SourceRow {
  id: string;
  monster_id: string;
  variation_id: string | null;
  item_id: string | null;
  resource_id: string | null;
  rate_min: number | null;
  rate_max: number | null;
  conditions: string | null;
}

interface RecipeRow {
  id: string;
  output_item_id: string | null;
  output_resource_id: string | null;
  profession: string | null;
  profession_level: number | null;
  verification_status: VerificationStatus;
}

interface RecipeIngredientRow {
  recipe_id: string;
  resource_id: string;
  resource_name: string;
  quantity: number;
}

function sourceFromRow(row: SourceRow): SourceReference {
  return {
    id: row.source_id,
    name: row.source_name,
    url: row.source_url ?? undefined,
    origin: row.source_origin ?? undefined,
    collectedAt: row.collected_at,
    gameVersion: row.game_version ?? undefined,
    confidence: row.confidence,
    verificationStatus: row.verification_status,
  };
}

function effectFromRow(row: EffectRow): Effect {
  return {
    id: row.id,
    type: row.effect_type,
    label: row.label,
    value:
      row.value_min === null
        ? undefined
        : {
            min: row.value_min,
            max: row.value_max ?? undefined,
          },
    unit: row.unit ?? undefined,
    rawText: row.raw_text,
    verificationStatus: row.verification_status,
  };
}

function groupBy<T>(values: T[], key: (value: T) => string): Map<string, T[]> {
  const grouped = new Map<string, T[]>();

  for (const value of values) {
    const groupKey = key(value);
    grouped.set(groupKey, [...(grouped.get(groupKey) ?? []), value]);
  }

  return grouped;
}

function mapRecipes(
  recipeRows: RecipeRow[],
  ingredientRows: RecipeIngredientRow[],
): Map<string, Recipe> {
  const ingredientsByRecipe = groupBy(
    ingredientRows,
    (ingredient) => ingredient.recipe_id,
  );

  return new Map(
    recipeRows.map((recipe) => {
      const ingredients: RecipeIngredient[] = (
        ingredientsByRecipe.get(recipe.id) ?? []
      ).map((ingredient) => ({
        resourceId: ingredient.resource_id,
        name: ingredient.resource_name,
        quantity: ingredient.quantity,
      }));

      return [
        recipe.id,
        {
          id: recipe.id,
          profession: recipe.profession ?? undefined,
          professionLevel: recipe.profession_level ?? undefined,
          ingredients,
          verificationStatus: recipe.verification_status,
        },
      ];
    }),
  );
}

export class SqliteCatalogRepository implements CatalogRepository {
  private readonly database = Database.load(DATABASE_URL);

  async listItems(): Promise<Item[]> {
    const database = await this.database;
    const [
      rows,
      effectRows,
      conditionRows,
      setRows,
      setBonusRows,
      recipeRows,
      recipeIngredientRows,
    ] =
      await Promise.all([
        database.select<ItemRow[]>(`
          SELECT
            i.*,
            it.name AS type,
            it.slot,
            so.id AS source_id,
            so.name AS source_name,
            so.url AS source_url,
            so.origin AS source_origin,
            ds.collected_at,
            ds.game_version,
            ds.confidence,
            ds.verification_status
          FROM items i
          JOIN item_types it ON it.id = i.item_type_id
          JOIN data_snapshots ds ON ds.id = i.snapshot_id
          JOIN sources so ON so.id = ds.source_id
          ORDER BY i.search_name
        `),
        database.select<EffectRow[]>(`
          SELECT
            id,
            item_id AS owner_id,
            effect_type,
            label,
            value_min,
            value_max,
            unit,
            raw_text,
            verification_status
          FROM item_effects
        `),
        database.select<ConditionRow[]>("SELECT * FROM item_conditions"),
        database.select<SetRow[]>(`
          SELECT si.item_id, s.id AS set_id, s.name AS set_name
          FROM set_items si
          JOIN item_sets s ON s.id = si.set_id
        `),
        database.select<SetBonusRow[]>(`
          SELECT
            sb.set_id,
            sb.equipped_item_count,
            sbe.id,
            sbe.set_bonus_id AS owner_id,
            sbe.effect_type,
            sbe.label,
            sbe.value_min,
            sbe.value_max,
            sbe.unit,
            sbe.raw_text,
            sbe.verification_status
          FROM set_bonuses sb
          JOIN set_bonus_effects sbe ON sbe.set_bonus_id = sb.id
        `),
        database.select<RecipeRow[]>(
          "SELECT * FROM recipes WHERE output_item_id IS NOT NULL",
        ),
        database.select<RecipeIngredientRow[]>(`
          SELECT
            ri.recipe_id,
            ri.resource_id,
            r.name AS resource_name,
            ri.quantity
          FROM recipe_ingredients ri
          JOIN resources r ON r.id = ri.resource_id
        `),
      ]);

    const effectsByItem = groupBy(effectRows, (row) => row.owner_id);
    const conditionsByItem = groupBy(conditionRows, (row) => row.item_id);
    const setByItem = new Map(setRows.map((row) => [row.item_id, row]));
    const itemIdsBySet = groupBy(setRows, (row) => row.set_id);
    const bonusesBySet = groupBy(setBonusRows, (row) => row.set_id);
    const recipesById = mapRecipes(recipeRows, recipeIngredientRows);
    const recipeByItem = new Map(
      recipeRows
        .filter((recipe) => recipe.output_item_id)
        .map((recipe) => [recipe.output_item_id as string, recipesById.get(recipe.id)]),
    );

    return rows.map((row) => {
      const setRow = setByItem.get(row.id);
      let itemSet: ItemSet | undefined;

      if (setRow) {
        const bonusesByCount = groupBy(
          bonusesBySet.get(setRow.set_id) ?? [],
          (bonus) => String(bonus.equipped_item_count),
        );

        const bonuses: SetBonus[] = [...bonusesByCount.entries()]
          .map(([count, bonusEffects]) => ({
            equippedItemCount: Number(count),
            effects: bonusEffects.map(effectFromRow),
          }))
          .sort((left, right) => left.equippedItemCount - right.equippedItemCount);

        itemSet = {
          id: setRow.set_id,
          name: setRow.set_name,
          itemIds: (itemIdsBySet.get(setRow.set_id) ?? []).map(
            (setItem) => setItem.item_id,
          ),
          bonuses,
        };
      }

      const conditions: Condition[] = (conditionsByItem.get(row.id) ?? []).map(
        (condition) => ({
          id: condition.id,
          characteristic: condition.characteristic ?? undefined,
          operator: condition.operator ?? undefined,
          value: condition.comparison_value ?? undefined,
          rawText: condition.raw_text,
          verificationStatus: condition.verification_status,
        }),
      );

      return {
        id: row.id,
        kind: "item",
        name: row.name,
        searchName: row.search_name,
        type: row.type,
        slot: row.slot ?? undefined,
        level: row.level === null ? undefined : { min: row.level },
        description: row.description ?? undefined,
        image: {
          localPath: row.image_local_path ?? undefined,
          remoteUrl: row.image_remote_url ?? undefined,
          alt: `Imagem de ${row.name}`,
        },
        isPet: Boolean(row.is_pet),
        effects: (effectsByItem.get(row.id) ?? []).map(effectFromRow),
        conditions,
        set: itemSet,
        recipe: recipeByItem.get(row.id),
        dropAvailability: row.drop_availability,
        recipeAvailability: row.recipe_availability,
        source: sourceFromRow(row),
      };
    });
  }

  async listResources(): Promise<Resource[]> {
    const database = await this.database;
    const [
      rows,
      effectRows,
      recipeUsageRows,
      recipeRows,
      recipeIngredientRows,
    ] = await Promise.all([
      database.select<ResourceRow[]>(`
        SELECT
          r.*,
          rt.name AS type,
          rt.category,
          so.id AS source_id,
          so.name AS source_name,
          so.url AS source_url,
          so.origin AS source_origin,
          ds.collected_at,
          ds.game_version,
          ds.confidence,
          ds.verification_status
        FROM resources r
        JOIN resource_types rt ON rt.id = r.resource_type_id
        JOIN data_snapshots ds ON ds.id = r.snapshot_id
        JOIN sources so ON so.id = ds.source_id
        ORDER BY r.search_name
      `),
      database.select<EffectRow[]>(`
        SELECT
          id,
          resource_id AS owner_id,
          effect_type,
          label,
          value_min,
          value_max,
          unit,
          raw_text,
          verification_status
        FROM resource_effects
      `),
      database.select<Array<{ resource_id: string; recipe_id: string }>>(
        "SELECT resource_id, recipe_id FROM recipe_ingredients",
      ),
      database.select<RecipeRow[]>(
        "SELECT * FROM recipes WHERE output_resource_id IS NOT NULL",
      ),
      database.select<RecipeIngredientRow[]>(`
        SELECT
          ri.recipe_id,
          ri.resource_id,
          r.name AS resource_name,
          ri.quantity
        FROM recipe_ingredients ri
        JOIN resources r ON r.id = ri.resource_id
      `),
    ]);

    const effectsByResource = groupBy(effectRows, (row) => row.owner_id);
    const recipesByResource = groupBy(recipeUsageRows, (row) => row.resource_id);
    const recipesById = mapRecipes(recipeRows, recipeIngredientRows);
    const recipeByResource = new Map(
      recipeRows
        .filter((recipe) => recipe.output_resource_id)
        .map((recipe) => [
          recipe.output_resource_id as string,
          recipesById.get(recipe.id),
        ]),
    );

    return rows.map((row) => ({
      id: row.id,
      kind: "resource",
      name: row.name,
      searchName: row.search_name,
      type: row.type,
      category: row.category,
      level: row.level === null ? undefined : { min: row.level },
      description: row.description ?? undefined,
      profession: row.profession ?? undefined,
      image: {
        localPath: row.image_local_path ?? undefined,
        remoteUrl: row.image_remote_url ?? undefined,
        alt: `Imagem de ${row.name}`,
      },
      effects: (effectsByResource.get(row.id) ?? []).map(effectFromRow),
      recipe: recipeByResource.get(row.id),
      dropAvailability: row.drop_availability,
      recipeAvailability: row.recipe_availability,
      usedInRecipeIds: (recipesByResource.get(row.id) ?? []).map(
        (usage) => usage.recipe_id,
      ),
      source: sourceFromRow(row),
    }));
  }

  async listMonsters(): Promise<Monster[]> {
    const database = await this.database;
    const [
      rows,
      variationRows,
      locationRows,
      characteristicRows,
      resistanceRows,
      attackRows,
      dropRows,
    ] = await Promise.all([
      database.select<MonsterRow[]>(`
        SELECT
          m.*,
          mf.name AS family,
          so.id AS source_id,
          so.name AS source_name,
          so.url AS source_url,
          so.origin AS source_origin,
          ds.collected_at,
          ds.game_version,
          ds.confidence,
          ds.verification_status
        FROM monsters m
        JOIN monster_families mf ON mf.id = m.family_id
        JOIN data_snapshots ds ON ds.id = m.snapshot_id
        JOIN sources so ON so.id = ds.source_id
        ORDER BY m.search_name
      `),
      database.select<VariationRow[]>("SELECT * FROM monster_variations"),
      database.select<LocationRow[]>(`
        SELECT
          ml.monster_id,
          ml.variation_id,
          a.name AS area,
          sa.name AS subarea
        FROM monster_locations ml
        JOIN subareas sa ON sa.id = ml.subarea_id
        JOIN areas a ON a.id = sa.area_id
      `),
      database.select<CharacteristicRow[]>(
        "SELECT * FROM monster_characteristics",
      ),
      database.select<ResistanceRow[]>("SELECT * FROM monster_resistances"),
      database.select<AttackRow[]>("SELECT * FROM monster_attacks"),
      database.select<DropRow[]>(`
        SELECT
          d.*,
          so.id AS source_id,
          so.name AS source_name,
          so.url AS source_url,
          so.origin AS source_origin,
          ds.collected_at,
          ds.game_version,
          ds.confidence,
          d.verification_status
        FROM drops d
        JOIN data_snapshots ds ON ds.id = d.snapshot_id
        JOIN sources so ON so.id = ds.source_id
      `),
    ]);

    const variationsByMonster = groupBy(
      variationRows,
      (variation) => variation.monster_id,
    );
    const locationsByMonster = groupBy(
      locationRows,
      (location) => location.monster_id,
    );
    const characteristicsByVariation = groupBy(
      characteristicRows,
      (characteristic) => characteristic.variation_id,
    );
    const resistancesByVariation = groupBy(
      resistanceRows,
      (resistance) => resistance.variation_id,
    );
    const attacksByVariation = groupBy(
      attackRows,
      (attack) => attack.variation_id,
    );
    const dropsByVariation = groupBy(
      dropRows,
      (drop) => drop.variation_id ?? `monster:${drop.monster_id}`,
    );

    return rows.map((row) => {
      const variations: MonsterVariation[] = (
        variationsByMonster.get(row.id) ?? []
      ).map((variation) => {
        const characteristics: Effect[] = (
          characteristicsByVariation.get(variation.id) ?? []
        ).map((characteristic) => ({
          id: characteristic.id,
          type: characteristic.characteristic,
          label: characteristic.characteristic,
          value:
            characteristic.value_min === null
              ? undefined
              : {
                  min: characteristic.value_min,
                  max: characteristic.value_max ?? undefined,
                },
          rawText: characteristic.raw_text,
          verificationStatus: characteristic.verification_status,
        }));

        const resistances: Resistance[] = (
          resistancesByVariation.get(variation.id) ?? []
        ).map((resistance) => ({
          element: resistance.element,
          percentage: {
            min: resistance.percentage_min,
            max: resistance.percentage_max ?? undefined,
          },
          verificationStatus: resistance.verification_status,
        }));

        const attacks: MonsterAttack[] = (
          attacksByVariation.get(variation.id) ?? []
        ).map((attack) => ({
          id: attack.id,
          name: attack.name,
          description: attack.description ?? undefined,
          verificationStatus: attack.verification_status,
        }));

        const drops: Drop[] = [
          ...(dropsByVariation.get(`monster:${row.id}`) ?? []),
          ...(dropsByVariation.get(variation.id) ?? []),
        ].map((drop) => ({
          id: drop.id,
          itemId: drop.item_id ?? undefined,
          resourceId: drop.resource_id ?? undefined,
          rate:
            drop.rate_min === null
              ? undefined
              : {
                  min: drop.rate_min,
                  max: drop.rate_max ?? undefined,
                },
          conditions: drop.conditions ?? undefined,
          source: sourceFromRow(drop),
        }));

        return {
          id: variation.id,
          label: variation.label,
          level: {
            min: variation.level_min,
            max: variation.level_max ?? undefined,
          },
          characteristics,
          resistances,
          attacks,
          drops,
        };
      });

      return {
        id: row.id,
        kind: "monster",
        name: row.name,
        searchName: row.search_name,
        family: row.family,
        description: row.description ?? undefined,
        notes: row.notes ?? undefined,
        image: {
          localPath: row.image_local_path ?? undefined,
          remoteUrl: row.image_remote_url ?? undefined,
          alt: `Imagem de ${row.name}`,
        },
        locations: (locationsByMonster.get(row.id) ?? []).map((location) => ({
          area: location.area,
          subarea: location.subarea,
        })),
        variations,
        level:
          variations.length === 0
            ? undefined
            : {
                min: Math.min(
                  ...variations.map((variation) => variation.level.min),
                ),
                max: Math.max(
                  ...variations.map(
                    (variation) =>
                      variation.level.max ?? variation.level.min,
                  ),
                ),
              },
        source: sourceFromRow(row),
      };
    });
  }
}
