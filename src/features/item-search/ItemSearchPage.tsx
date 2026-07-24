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
import type { Resource } from "../../domain/resources/resource";
import { filterItems } from "../../domain/search/catalog-filters";
import {
  AVAILABILITY_OPTIONS,
  availabilityLabel,
  ITEM_SLOTS,
  ITEM_TYPES,
} from "../../domain/taxonomy";

interface ItemSearchPageProps {
  items: Item[];
  monsters?: Monster[];
  resources?: Resource[];
  initialSelectionId?: string;
  onNavigateToMonster?: (monsterId: string) => void;
  onNavigateToResource?: (resourceId: string) => void;
}

export function ItemSearchPage({
  items,
  monsters = [],
  resources = [],
  initialSelectionId,
  onNavigateToMonster,
  onNavigateToResource,
}: ItemSearchPageProps) {
  const [text, setText] = useState("");
  const [type, setType] = useState("");
  const [slot, setSlot] = useState("");
  const [setName, setSetName] = useState("");
  const [levelMin, setLevelMin] = useState("");
  const [levelMax, setLevelMax] = useState("");
  const [hasConditions, setHasConditions] = useState("");
  const [dropAvailability, setDropAvailability] = useState("");
  const [recipeAvailability, setRecipeAvailability] = useState("");
  const [selected, setSelected] = useState<Item | undefined>(() =>
    items.find((item) => item.id === initialSelectionId),
  );

  useEffect(() => {
    if (initialSelectionId) {
      setSelected(items.find((item) => item.id === initialSelectionId));
    }
  }, [initialSelectionId, items]);

  const unique = (values: Array<string | undefined>) =>
    [...new Set(values.filter((value): value is string => Boolean(value)))].sort();

  const results = useMemo(
    () =>
      filterItems(items, {
        text,
        type,
        slot,
        setName,
        min: levelMin === "" ? undefined : Number(levelMin),
        max: levelMax === "" ? undefined : Number(levelMax),
        hasConditions:
          hasConditions === "" ? undefined : hasConditions === "yes",
        dropAvailability: dropAvailability
          ? (dropAvailability as AvailabilityStatus)
          : undefined,
        recipeAvailability: recipeAvailability
          ? (recipeAvailability as AvailabilityStatus)
          : undefined,
      }),
    [
      dropAvailability,
      hasConditions,
      items,
      levelMax,
      levelMin,
      recipeAvailability,
      setName,
      slot,
      text,
      type,
    ],
  );

  const clear = () => {
    setText("");
    setType("");
    setSlot("");
    setSetName("");
    setLevelMin("");
    setLevelMax("");
    setHasConditions("");
    setDropAvailability("");
    setRecipeAvailability("");
  };

  const dropSources = selected
    ? monsters.flatMap((monster) =>
        monster.variations.flatMap((variation) =>
          variation.drops
            .filter((drop) => drop.itemId === selected.id)
            .map((drop) => ({ drop, monster, variation })),
        ),
      )
    : [];

  return (
    <section className="catalog-panel" aria-label="Busca de Itens">
      <SearchInput
        moduleName="Itens"
        value={text}
        onChange={setText}
        onClear={clear}
      />
      <div className="filter-row">
        <SelectFilter
          label="Tipo"
          value={type}
          options={ITEM_TYPES}
          onChange={setType}
        />
        <SelectFilter
          label="Slot"
          value={slot}
          options={ITEM_SLOTS}
          onChange={setSlot}
        />
        <SelectFilter
          label="Conjunto"
          value={setName}
          options={unique(items.map((item) => item.set?.name))}
          onChange={setSetName}
        />
        <LevelFilter
          min={levelMin}
          max={levelMax}
          onMinChange={setLevelMin}
          onMaxChange={setLevelMax}
        />
        <SelectFilter
          label="Condições"
          value={hasConditions}
          options={["yes", "no"]}
          formatOption={(value) => (value === "yes" ? "Com condições" : "Sem condições")}
          onChange={setHasConditions}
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
      </div>

      {results.length === 0 ? (
        <EmptyState
          title={items.length === 0 ? "Nenhum item importado" : "Nenhum item encontrado"}
          description={
            items.length === 0
              ? "Importe um snapshot verificado para habilitar o catálogo."
              : "Altere o nome pesquisado ou limpe os filtros."
          }
        />
      ) : (
        <div className="entity-grid">
          {results.map((item) => (
            <button
              className="entity-card"
              key={item.id}
              onClick={() => setSelected(item)}
              type="button"
            >
              <EntityImage image={item.image} />
              <span className="entity-card-body">
                <span className="entity-type">{item.type}</span>
                <strong>{item.name}</strong>
                <span>Nível {item.level?.min ?? "desconhecido"}</span>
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
          <p className="eyebrow">{selected.type}</p>
          <h2>{selected.name}</h2>
          <VerificationBadge status={selected.source.verificationStatus} />
          <p>{selected.description ?? "Descrição não informada."}</p>
          <dl>
            <div>
              <dt>Nível</dt>
              <dd>{selected.level?.min ?? "Desconhecido"}</dd>
            </div>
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
          {selected.conditions.length > 0 && (
            <section className="detail-section">
              <h3>Condições</h3>
              <ul>
                {selected.conditions.map((condition) => (
                  <li key={condition.id}>
                    {condition.rawText}{" "}
                    <VerificationBadge status={condition.verificationStatus} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {selected.set && (
            <section className="detail-section">
              <h3>{selected.set.name}</h3>
              <p>Itens do conjunto:</p>
              <ul>
                {selected.set.itemIds.map((itemId) => {
                  const setItem = items.find((item) => item.id === itemId);

                  return (
                    <li key={itemId}>
                      <RelationButton
                        label={setItem?.name ?? itemId}
                        onNavigate={
                          setItem ? () => setSelected(setItem) : undefined
                        }
                      />
                    </li>
                  );
                })}
              </ul>
              {selected.set.bonuses.map((bonus) => (
                <div key={bonus.equippedItemCount}>
                  <strong>{bonus.equippedItemCount} itens:</strong>{" "}
                  {bonus.effects.map((effect) => effect.rawText).join(", ")}
                </div>
              ))}
            </section>
          )}
          {selected.recipe && (
            <section className="detail-section">
              <h3>Receita</h3>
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
