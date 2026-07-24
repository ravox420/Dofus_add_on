import { useEffect, useState } from "react";
import { createCatalogRepository } from "../data/create-catalog-repository";
import type { Item } from "../domain/items/item";
import type { Monster } from "../domain/monsters/monster";
import type { Resource } from "../domain/resources/resource";
import { BestiaryPage } from "../features/bestiary/BestiaryPage";
import { ItemSearchPage } from "../features/item-search/ItemSearchPage";
import { ResourceSearchPage } from "../features/resource-search/ResourceSearchPage";

type ModuleId = "bestiary" | "items" | "resources";

const modules: ReadonlyArray<{
  id: ModuleId;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
}> = [
  {
    id: "bestiary",
    label: "Bestiário",
    eyebrow: "Criaturas e territórios",
    title: "Conheça o que você vai enfrentar.",
    description:
      "Consulte famílias, variações, níveis, atributos, localizações e drops verificados.",
  },
  {
    id: "items",
    label: "Itens",
    eyebrow: "Equipamentos e mascotes",
    title: "Encontre o equipamento certo.",
    description:
      "Pesquise itens equipáveis, conjuntos, condições, efeitos, receitas e origens.",
  },
  {
    id: "resources",
    label: "Recursos",
    eyebrow: "Materiais e consumíveis",
    title: "Descubra onde cada recurso se encaixa.",
    description:
      "Consulte materiais, consumíveis, chaves, itens de missão, receitas e drops.",
  },
];

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>("bestiary");
  const [items, setItems] = useState<Item[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>();
  const [selectedResourceId, setSelectedResourceId] = useState<string>();
  const [selectedMonsterId, setSelectedMonsterId] = useState<string>();
  const [loadError, setLoadError] = useState<string>();
  const active = modules.find((module) => module.id === activeModule) ?? modules[0];

  useEffect(() => {
    const repository = createCatalogRepository();

    Promise.all([
      repository.listItems(),
      repository.listResources(),
      repository.listMonsters(),
    ])
      .then(([loadedItems, loadedResources, loadedMonsters]) => {
        setItems(loadedItems);
        setResources(loadedResources);
        setMonsters(loadedMonsters);
      })
      .catch((error: unknown) => {
        setLoadError(
          error instanceof Error ? error.message : "Falha ao carregar o catálogo.",
        );
      });
  }, []);

  const recordCount = items.length + resources.length + monsters.length;

  const renderActiveModule = () => {
    if (loadError) {
      return (
        <section className="catalog-panel error-panel">
          <h2>Não foi possível carregar os dados</h2>
          <p>{loadError}</p>
        </section>
      );
    }

    switch (activeModule) {
      case "items":
        return (
          <ItemSearchPage
            items={items}
            monsters={monsters}
            resources={resources}
            initialSelectionId={selectedItemId}
            onNavigateToMonster={(monsterId) => {
              setSelectedMonsterId(monsterId);
              setActiveModule("bestiary");
            }}
            onNavigateToResource={(resourceId) => {
              setSelectedResourceId(resourceId);
              setActiveModule("resources");
            }}
          />
        );
      case "resources":
        return (
          <ResourceSearchPage
            items={items}
            monsters={monsters}
            resources={resources}
            initialSelectionId={selectedResourceId}
            onNavigateToItem={(itemId) => {
              setSelectedItemId(itemId);
              setActiveModule("items");
            }}
            onNavigateToMonster={(monsterId) => {
              setSelectedMonsterId(monsterId);
              setActiveModule("bestiary");
            }}
            onNavigateToResource={setSelectedResourceId}
          />
        );
      default:
        return (
          <BestiaryPage
            items={items}
            monsters={monsters}
            resources={resources}
            initialSelectionId={selectedMonsterId}
            onNavigateToItem={(itemId) => {
              setSelectedItemId(itemId);
              setActiveModule("items");
            }}
            onNavigateToResource={(resourceId) => {
              setSelectedResourceId(resourceId);
              setActiveModule("resources");
            }}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="brand-mark" aria-hidden="true">
            DG
          </p>
          <p className="brand-name">Dofus Retro Glossary</p>
          <p className="brand-subtitle">Enciclopédia local e verificável</p>
        </div>

        <nav aria-label="Módulos principais">
          {modules.map((module) => (
            <button
              className={module.id === activeModule ? "nav-item active" : "nav-item"}
              key={module.id}
              onClick={() => setActiveModule(module.id)}
              type="button"
            >
              <span>{module.label}</span>
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </nav>

        <div className="source-note">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>Base local</strong>
            <span>
              {recordCount === 0
                ? "Nenhum dado importado"
                : `${recordCount} registro(s)`}
            </span>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <span>MVP · Fundação</span>
          <span className="verification-pill">Dados rastreáveis</span>
        </header>

        <section className="hero">
          <p className="eyebrow">{active.eyebrow}</p>
          <h1>{active.title}</h1>
          <p>{active.description}</p>
        </section>

        {renderActiveModule()}
      </main>
    </div>
  );
}
