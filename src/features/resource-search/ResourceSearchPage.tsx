import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "../../components/EmptyState";
import { EntityImage } from "../../components/EntityImage";
import { LevelFilter } from "../../components/LevelFilter";
import { RelationButton } from "../../components/RelationButton";
import { SearchInput } from "../../components/SearchInput";
import { SelectFilter } from "../../components/SelectFilter";
import { VerificationBadge } from "../../components/VerificationBadge";
import type { AvailabilityStatus } from "../../domain/common";
import type { Item } from "../../domain/items/item";
import type { Monster } from "../../domain/monsters/monster";
import type { Resource, ResourceCategory } from "../../domain/resources/resource";
import { filterResources } from "../../domain/search/catalog-filters";
import {
  AVAILABILITY_OPTIONS,
  availabilityLabel,
  RESOURCE_CATEGORIES,
  resourceCategoryLabel,
} from "../../domain/taxonomy";

interface ResourceSearchPageProps {
  resources: Resource[];
  items?: Item[];
  monsters?: Monster[];
  initialSelectionId?: string;
  onNavigateToItem?: (itemId: string) => void;
  onNavigateToMonster?: (monsterId: string) => void;
  onNavigateToResource?: (resourceId: string) => void;
}

export function ResourceSearchPage({
  resources,
  items = [],
  monsters = [],
  initialSelectionId,
  onNavigateToItem,
  onNavigateToMonster,
  onNavigateToResource,
}: ResourceSearchPageProps) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [profession, setProfession] = useState("");
  const [levelMin, setLevelMin] = useState("");
  const [levelMax, setLevelMax] = useState("");
  const [dropAvailability, setDropAvailability] = useState("");
  const [recipeAvailability, setRecipeAvailability] = useState("");
  const [usedInRecipes, setUsedInRecipes] = useState("");
  const [selected, setSelected] = useState<Resource | undefined>(() =>
    resources.find((resource) => resource.id === initialSelectionId),
  );

  useEffect(() => {
    if (initialSelectionId) {
      setSelected(
        resources.find((resource) => resource.id === initialSelectionId),
      );
    }
  }, [initialSelectionId, resources]);

  const professions = [
    ...new Set(
      resources
        .map((resource) => resource.profession)
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort();

  const results = useMemo(
    () =>
      filterResources(resources, {
        text,
        category: category ? (category as ResourceCategory) : undefined,
        profession,
        min: levelMin === "" ? undefined : Number(levelMin),
        max: levelMax === "" ? undefined : Number(levelMax),
        dropAvailability: dropAvailability
          ? (dropAvailability as AvailabilityStatus)
          : undefined,
        recipeAvailability: recipeAvailability
          ? (recipeAvailability as AvailabilityStatus)
          : undefined,
        usedInRecipes:
          usedInRecipes === "" ? undefined : usedInRecipes === "yes",
      }),
    [
      category,
      dropAvailability,
      levelMax,
      levelMin,
      profession,
      recipeAvailability,
      resources,
      text,
      usedInRecipes,
    ],
  );

  const clear = () => {
    setText("");
    setCategory("");
    setProfession("");
    setLevelMin("");
    setLevelMax("");
    setDropAvailability("");
    setRecipeAvailability("");
    setUsedInRecipes("");
  };

  const dropSources = selected
    ? monsters.flatMap((monster) =>
        monster.variations.flatMap((variation) =>
          variation.drops
            .filter((drop) => drop.resourceId === selected.id)
            .map((drop) => ({ drop, monster, variation })),
        ),
      )
    : [];

  const recipeUsages = selected
    ? selected.usedInRecipeIds.map((recipeId) => {
        const item = items.find(
          (candidate) => candidate.recipe?.id === recipeId,
        );
        const resource = resources.find(
          (candidate) => candidate.recipe?.id === recipeId,
        );

        return { recipeId, item, resource };
      })
    : [];

  return (
    <section className="catalog-panel" aria-label="Busca de Recursos">
      <SearchInput
        moduleName="Recursos"
        value={text}
        onChange={setText}
        onClear={clear}
      />
      <div className="filter-row">
        <SelectFilter
          label="Categoria"
          value={category}
          options={RESOURCE_CATEGORIES.map((option) => option.value)}
          formatOption={(value) => resourceCategoryLabel(value as ResourceCategory)}
          onChange={setCategory}
        />
        <SelectFilter
          label="Profissão"
          value={profession}
          options={professions}
          onChange={setProfession}
        />
        <LevelFilter
          min={levelMin}
          max={levelMax}
          onMinChange={setLevelMin}
          onMaxChange={setLevelMax}
        />
        <SelectFilter
          label="Drop"
          value={dropAvailability}
          options={AVAILABILITY_OPTIONS.map((option) => option.value)}
          formatOption={(value) =>
            availabilityLabel(value as AvailabilityStatus)
          }
          onChange={setDropAvailability}
        />
        <SelectFilter
          label="Receita"
          value={recipeAvailability}
          options={AVAILABILITY_OPTIONS.map((option) => option.value)}
          formatOption={(value) =>
            availabilityLabel(value as AvailabilityStatus)
          }
          onChange={setRecipeAvailability}
        />
        <SelectFilter
          label="Usado em receitas"
          value={usedInRecipes}
          options={["yes", "no"]}
          formatOption={(value) => (value === "yes" ? "Sim" : "Não")}
          onChange={setUsedInRecipes}
        />
      </div>

      {results.length === 0 ? (
        <EmptyState
          title={
            resources.length === 0
              ? "Nenhum recurso importado"
              : "Nenhum recurso encontrado"
          }
          description={
            resources.length === 0
              ? "Importe um snapshot verificado para habilitar o catálogo."
              : "Altere o nome pesquisado ou limpe os filtros."
          }
        />
      ) : (
        <div className="entity-grid">
          {results.map((resource) => (
            <button
              className="entity-card"
              key={resource.id}
              onClick={() => setSelected(resource)}
              type="button"
            >
              <EntityImage image={resource.image} />
              <span className="entity-card-body">
                <span className="entity-type">
                  {resourceCategoryLabel(resource.category)}
                </span>
                <strong>{resource.name}</strong>
                <span>Nível {resource.level?.min ?? "desconhecido"}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <article className="detail-panel">
          <button onClick={() => setSelected(undefined)} type="button">
            Fechar
          </button>
          <p className="eyebrow">{resourceCategoryLabel(selected.category)}</p>
          <h2>{selected.name}</h2>
          <VerificationBadge status={selected.source.verificationStatus} />
          <p>{selected.description ?? "Descrição não informada."}</p>
          <dl>
            <div>
              <dt>Drop</dt>
              <dd>{availabilityLabel(selected.dropAvailability)}</dd>
            </div>
            <div>
              <dt>Receita</dt>
              <dd>{availabilityLabel(selected.recipeAvailability)}</dd>
            </div>
          </dl>
          {selected.effects.length > 0 && (
            <section className="detail-section">
              <h3>Efeitos</h3>
              <ul>
                {selected.effects.map((effect) => (
                  <li key={effect.id}>
                    {effect.rawText}{" "}
                    <VerificationBadge status={effect.verificationStatus} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {selected.recipe && (
            <section className="detail-section">
              <h3>Receita de obtenção</h3>
              <ul>
                {selected.recipe.ingredients.map((ingredient) => (
                  <li key={ingredient.resourceId}>
                    {ingredient.quantity} ×{" "}
                    <RelationButton
                      label={
                        resources.find(
                          (resource) => resource.id === ingredient.resourceId,
                        )?.name ?? ingredient.name
                      }
                      onNavigate={
                        onNavigateToResource
                          ? () => onNavigateToResource(ingredient.resourceId)
                          : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {selected.usedInRecipeIds.length > 0 && (
            <section className="detail-section">
              <h3>Utilizado em receitas</h3>
              <ul>
                {recipeUsages.map(({ recipeId, item, resource }) => (
                  <li key={recipeId}>
                    <RelationButton
                      label={item?.name ?? resource?.name ?? recipeId}
                      onNavigate={
                        item && onNavigateToItem
                          ? () => onNavigateToItem(item.id)
                          : resource && onNavigateToResource
                            ? () => onNavigateToResource(resource.id)
                            : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {dropSources.length > 0 && (
            <section className="detail-section">
              <h3>Monstros relacionados ao drop</h3>
              <ul>
                {dropSources.map(({ drop, monster, variation }) => (
                  <li key={drop.id}>
                    <RelationButton
                      label={`${monster.name} — ${variation.label}`}
                      onNavigate={
                        onNavigateToMonster
                          ? () => onNavigateToMonster(monster.id)
                          : undefined
                      }
                    />
                    {drop.rate
                      ? ` (${drop.rate.min}%${
                          drop.rate.max !== undefined
                            ? `–${drop.rate.max}%`
                            : ""
                        })`
                      : " (taxa desconhecida)"}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <footer className="source-reference">
            Fonte:{" "}
            {selected.source.url ? (
              <a
                href={selected.source.url}
                target="_blank"
                rel="noreferrer"
              >
                {selected.source.name}
              </a>
            ) : (
              selected.source.name
            )}
          </footer>
        </article>
      )}
    </section>
  );
}
