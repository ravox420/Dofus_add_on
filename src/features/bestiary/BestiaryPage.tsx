import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "../../components/EmptyState";
import { EntityImage } from "../../components/EntityImage";
import { LevelFilter } from "../../components/LevelFilter";
import { RelationButton } from "../../components/RelationButton";
import { SearchInput } from "../../components/SearchInput";
import { SelectFilter } from "../../components/SelectFilter";
import { VerificationBadge } from "../../components/VerificationBadge";
import type { Item } from "../../domain/items/item";
import type { Monster } from "../../domain/monsters/monster";
import type { Resource } from "../../domain/resources/resource";
import { filterMonsters } from "../../domain/search/catalog-filters";

interface BestiaryPageProps {
  monsters: Monster[];
  items?: Item[];
  resources?: Resource[];
  initialSelectionId?: string;
  onNavigateToItem?: (itemId: string) => void;
  onNavigateToResource?: (resourceId: string) => void;
}

export function BestiaryPage({
  monsters,
  items = [],
  resources = [],
  initialSelectionId,
  onNavigateToItem,
  onNavigateToResource,
}: BestiaryPageProps) {
  const [text, setText] = useState("");
  const [family, setFamily] = useState("");
  const [area, setArea] = useState("");
  const [subarea, setSubarea] = useState("");
  const [variation, setVariation] = useState("");
  const [levelMin, setLevelMin] = useState("");
  const [levelMax, setLevelMax] = useState("");
  const [hasKnownDrops, setHasKnownDrops] = useState("");
  const [selected, setSelected] = useState<Monster | undefined>(() =>
    monsters.find((monster) => monster.id === initialSelectionId),
  );

  useEffect(() => {
    if (initialSelectionId) {
      setSelected(
        monsters.find((monster) => monster.id === initialSelectionId),
      );
    }
  }, [initialSelectionId, monsters]);

  const unique = (values: string[]) => [...new Set(values)].sort();
  const families = unique(monsters.map((monster) => monster.family));
  const areas = unique(
    monsters.flatMap((monster) =>
      monster.locations.map((location) => location.area),
    ),
  );
  const subareas = unique(
    monsters.flatMap((monster) =>
      monster.locations
        .filter((location) => !area || location.area === area)
        .map((location) => location.subarea),
    ),
  );
  const variations = unique(
    monsters.flatMap((monster) =>
      monster.variations.map((monsterVariation) => monsterVariation.label),
    ),
  );

  const results = useMemo(
    () =>
      filterMonsters(monsters, {
        text,
        family,
        area,
        subarea,
        variation,
        min: levelMin === "" ? undefined : Number(levelMin),
        max: levelMax === "" ? undefined : Number(levelMax),
        hasKnownDrops:
          hasKnownDrops === "" ? undefined : hasKnownDrops === "yes",
      }),
    [
      area,
      family,
      hasKnownDrops,
      levelMax,
      levelMin,
      monsters,
      subarea,
      text,
      variation,
    ],
  );

  const clear = () => {
    setText("");
    setFamily("");
    setArea("");
    setSubarea("");
    setVariation("");
    setLevelMin("");
    setLevelMax("");
    setHasKnownDrops("");
  };

  return (
    <section className="catalog-panel" aria-label="Bestiário">
      <SearchInput
        moduleName="Bestiário"
        value={text}
        onChange={setText}
        onClear={clear}
      />
      <div className="filter-row">
        <SelectFilter
          label="Família"
          value={family}
          options={families}
          onChange={setFamily}
        />
        <SelectFilter
          label="Área"
          value={area}
          options={areas}
          onChange={(value) => {
            setArea(value);
            setSubarea("");
          }}
        />
        <SelectFilter
          label="Subárea"
          value={subarea}
          options={subareas}
          onChange={setSubarea}
        />
        <SelectFilter
          label="Variação"
          value={variation}
          options={variations}
          onChange={setVariation}
        />
        <LevelFilter
          min={levelMin}
          max={levelMax}
          onMinChange={setLevelMin}
          onMaxChange={setLevelMax}
        />
        <SelectFilter
          label="Drops conhecidos"
          value={hasKnownDrops}
          options={["yes", "no"]}
          formatOption={(value) => (value === "yes" ? "Com drops" : "Sem drops")}
          onChange={setHasKnownDrops}
        />
      </div>

      {results.length === 0 ? (
        <EmptyState
          title={
            monsters.length === 0
              ? "Nenhum monstro importado"
              : "Nenhum monstro encontrado"
          }
          description={
            monsters.length === 0
              ? "Importe um snapshot verificado para habilitar o Bestiário."
              : "Altere o nome pesquisado ou limpe os filtros."
          }
        />
      ) : (
        <div className="entity-grid">
          {results.map((monster) => {
            const levels = monster.variations.map((variation) => variation.level.min);
            return (
              <button
                className="entity-card"
                key={monster.id}
                onClick={() => setSelected(monster)}
                type="button"
              >
                <EntityImage image={monster.image} />
                <span className="entity-card-body">
                  <span className="entity-type">{monster.family}</span>
                  <strong>{monster.name}</strong>
                  <span>
                    Nível {levels.length > 0 ? `${Math.min(...levels)}+` : "desconhecido"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <article className="detail-panel">
          <button onClick={() => setSelected(undefined)} type="button">
            Fechar
          </button>
          <p className="eyebrow">{selected.family}</p>
          <h2>{selected.name}</h2>
          <VerificationBadge status={selected.source.verificationStatus} />
          <p>
            {selected.locations
              .map((location) => `${location.area} > ${location.subarea}`)
              .join(" · ") || "Localização desconhecida"}
          </p>
          {selected.notes && <p>{selected.notes}</p>}
          <div className="variation-list">
            {selected.variations.map((variation) => (
              <section key={variation.id}>
                <h3>{variation.label}</h3>
                <VerificationBadge
                  status={selected.source.verificationStatus}
                />
                <p>
                  Nível {variation.level.min}
                  {variation.level.max ? `–${variation.level.max}` : ""}
                </p>
                <p>{variation.drops.length} drop(s) conhecido(s)</p>
                {variation.characteristics.length > 0 && (
                  <ul>
                    {variation.characteristics.map((characteristic) => (
                      <li key={characteristic.id}>
                        {characteristic.rawText}{" "}
                        <VerificationBadge
                          status={characteristic.verificationStatus}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {variation.resistances.length > 0 && (
                  <div>
                    <strong>Resistências</strong>
                    <ul>
                      {variation.resistances.map((resistance) => (
                        <li key={resistance.element}>
                          {resistance.element}: {resistance.percentage.min}%
                          {resistance.percentage.max !== undefined
                            ? `–${resistance.percentage.max}%`
                            : ""}{" "}
                          <VerificationBadge
                            status={resistance.verificationStatus}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {variation.attacks.length > 0 && (
                  <div>
                    <strong>Ataques</strong>
                    <ul>
                      {variation.attacks.map((attack) => (
                        <li key={attack.id}>
                          {attack.name}
                          {attack.description ? ` — ${attack.description}` : ""}{" "}
                          <VerificationBadge
                            status={attack.verificationStatus}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {variation.drops.length > 0 && (
                  <div>
                    <strong>Drops</strong>
                    <ul>
                      {variation.drops.map((drop) => (
                        <li key={drop.id}>
                          <RelationButton
                            label={
                              (drop.itemId
                                ? items.find((item) => item.id === drop.itemId)
                                    ?.name
                                : resources.find(
                                    (resource) =>
                                      resource.id === drop.resourceId,
                                  )?.name) ??
                              drop.itemId ??
                              drop.resourceId ??
                              "Alvo desconhecido"
                            }
                            onNavigate={
                              drop.itemId && onNavigateToItem
                                ? () => onNavigateToItem(drop.itemId as string)
                                : drop.resourceId && onNavigateToResource
                                  ? () =>
                                      onNavigateToResource(
                                        drop.resourceId as string,
                                      )
                                  : undefined
                            }
                          />
                          {drop.rate
                            ? ` — ${drop.rate.min}%${
                                drop.rate.max !== undefined
                                  ? `–${drop.rate.max}%`
                                  : ""
                              }`
                            : " — taxa desconhecida"}
                          {drop.conditions ? ` (${drop.conditions})` : ""}{" "}
                          <VerificationBadge
                            status={drop.source.verificationStatus}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}
          </div>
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
