# Manutenção e correção de dados

## Objetivo

O processo do MVP é local e manual. Ele deve permitir corrigir dados sem apagar sua origem nem transformar uma hipótese em informação verificada.

## Fluxo de correção

1. Identificar o registro e o campo questionado.
2. Registrar a fonte atual e a evidência da divergência.
3. Criar um novo snapshot; snapshots coletados anteriormente não são alterados.
4. Classificar a nova evidência como `verified`, `unverified` ou `unknown`.
5. Executar `npm run validate:data`.
6. Normalizar o snapshot com `npm run import:snapshot -- <arquivo>`.
7. Executar os testes de integridade.
8. Revisar a alteração antes de substituir o catálogo distribuído.

## Divergências

Quando duas fontes discordarem:

- preservar as duas origens;
- não escolher silenciosamente o valor mais conveniente;
- reduzir o nível de confiança;
- registrar uma observação para revisão manual;
- exibir a incerteza enquanto não existir evidência suficiente.

## Exportação

Um snapshot validado pode ser exportado de forma canônica com:

```powershell
npm run export:snapshot -- data/snapshots/origem.json caminho/destino.json
```

O arquivo exportado mantém os metadados de origem e não contém dados privados de usuário.

## Critério de revisão

Uma correção está pronta quando:

- a origem está identificada;
- o snapshot passa pelo validador;
- identificadores e relacionamentos permanecem íntegros;
- a situação de verificação está explícita;
- a importação é repetível;
- nenhuma informação ausente foi inventada.
