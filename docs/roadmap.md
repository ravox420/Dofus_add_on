# Roadmap de execução

## Fase 1 — Fundação

- ambiente Tauri, React, Vite e TypeScript;
- contratos de domínio;
- schema SQLite versionado;
- snapshots, validação e importação manual;
- shell da interface.

### Preparação do Windows

Em um terminal interativo normal, a preparação e validação completas podem ser executadas com:

```powershell
npm run setup:windows
```

O script instala Rustup quando necessário, instala as dependências npm, gera os ícones e executa testes e builds. Ele deve ser inspecionado antes da execução e requer acesso aos registros oficiais do Rust, npm e winget.

## Fase 2 — Glossário

- pesquisa compartilhada;
- filtros fixos;
- Busca de Itens;
- Busca de Recursos;
- detalhes, receitas e conjuntos.

## Fase 3 — Bestiário

- pesquisa e filtros;
- famílias e variações;
- áreas e subáreas;
- atributos, resistências, ataques e drops.

## Fase 4 — Liberação do MVP

- revisão de fontes;
- importação e exportação;
- testes e validação de integridade;
- funcionamento offline;
- build Windows.
