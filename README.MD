# Dofus Retro Glossary

## 1. Propósito

O Dofus Retro Glossary é um aplicativo complementar leve para Windows, voltado a jogadores novos e antigos de **Dofus Retro**.

O aplicativo deve organizar informações do jogo que atualmente estão distribuídas entre páginas oficiais, enciclopédias públicas, bases comunitárias, fóruns e verificações manuais.

O projeto é uma ferramenta externa. Ele não deve modificar o cliente do jogo nem acessar banco de produção, memória de servidor, pacotes de rede, APIs privadas ou qualquer outro recurso privado da Ankama.

Quando uma informação não puder ser confirmada, o sistema deve apresentá-la como incerta. Uma base menor e verificada é preferível a uma base extensa e pouco confiável.

## 2. Escopo do produto

### 2.1 MVP

O MVP deve entregar três módulos de consulta:

1. Bestiário;
2. Busca de Itens;
3. Busca de Recursos.

Os módulos compartilham o mesmo comportamento básico de pesquisa, mas possuem filtros e apresentações adequados ao seu domínio.

O MVP compreende tudo que este documento define como obrigatório, exceto os recursos explicitamente classificados como dívida técnica aceitável.

### 2.2 Produto final

O produto final corresponde ao MVP acrescido da quitação das dívidas técnicas aceitáveis, incluindo calculadora de builds, relacionamentos avançados de mapas, missões e progressão, dados de mercado, automação das atualizações e suporte a múltiplos idiomas.

## 3. Premissas funcionais

### 3.1 Pesquisa

- A pesquisa textual consulta o nome completo ou parcial.
- A comparação ignora diferenças entre letras maiúsculas e minúsculas.
- A comparação ignora acentuação.
- Espaços excedentes não alteram o resultado.
- Cada módulo possui uma lista fixa de filtros.
- Os filtros fixos são uma decisão aceita para o MVP e poderão ser remodelados posteriormente.
- O MVP não possui consultas avançadas, operadores personalizados, pesquisa aproximada ou filtros definidos pelo usuário.

### 3.2 Divisão do catálogo

Para fins funcionais:

- **Itens** compreendem objetos equipáveis pelo personagem, Dofus, armas, equipamentos e mascotes.
- **Recursos** compreendem consumíveis, materiais, chaves, itens de missão e demais objetos não equipáveis.
- **Conjuntos** agrupam itens e definem bônus por quantidade equipada.
- **Receitas** relacionam o objeto produzido aos recursos necessários.
- **Drops** relacionam monstros ou suas variações aos itens e recursos que podem ser obtidos.

### 3.3 Localização

No MVP, uma localização é representada pela hierarquia:

```text
Área > Subárea
```

Um monstro pode estar relacionado a múltiplas subáreas. Mapas individuais, coordenadas, rotas e navegação visual não são obrigatórios no MVP.

### 3.4 Incerteza

Informações não devem ser inferidas silenciosamente.

O estado de obtenção por drop deve distinguir:

- `sim`: existe uma relação de drop verificada;
- `não`: existe confirmação de que o objeto não é obtido por drop;
- `desconhecido`: não há informação suficiente para concluir.

Receitas, taxas de drop, condições e demais regras devem ser apresentadas como conhecidas, não verificadas ou desconhecidas, conforme a evidência disponível.

## 4. Política de dados

### 4.1 Fontes permitidas

- páginas oficiais da Ankama e de Dofus Retro;
- enciclopédias públicas;
- bases e APIs comunitárias usadas como referência ou conferência;
- verificação manual dentro do jogo;
- correções submetidas por usuários com origem identificada.

### 4.2 Fontes proibidas

O projeto não deve depender de:

- banco de dados real de produção da Ankama;
- memória ou processos do servidor;
- interceptação de pacotes;
- APIs privadas;
- modificação do cliente do jogo;
- dados obtidos sem origem ou permissão identificável.

### 4.3 Rastreabilidade

Cada snapshot importado deve registrar:

- nome da fonte;
- URL ou descrição da origem;
- data da coleta;
- versão do jogo, quando conhecida;
- nível de confiança;
- situação da verificação manual.

Registros normalizados e relacionamentos relevantes, como drops e receitas, devem permanecer vinculados ao snapshot que os originou.

O MVP trabalha com a versão oficial vigente na data da coleta. Compatibilidade histórica entre versões não é obrigatória.

### 4.4 Imagens

Imagens podem ser armazenadas localmente quando seu uso for permitido. Caso o armazenamento local não seja autorizado ou a imagem não esteja disponível, o aplicativo deve utilizar a URL permitida e apresentar um placeholder quando estiver offline.

## 5. Modelo de domínio

### 5.1 Entidades principais

- Item;
- Tipo de Item;
- Recurso;
- Tipo de Recurso;
- Mascote;
- Conjunto;
- Bônus de Conjunto;
- Receita;
- Ingrediente de Receita;
- Monstro;
- Família de Monstro;
- Variação ou Grau de Monstro;
- Drop;
- Área;
- Subárea;
- Fonte;
- Snapshot de Dados;
- Verificação.

### 5.2 Relacionamentos essenciais

- um item pertence a um tipo;
- um recurso pertence a um tipo;
- um item pode ocupar um slot de equipamento;
- um item pode pertencer a um conjunto;
- um conjunto possui bônus por quantidade de itens equipados;
- uma receita produz um item ou recurso;
- uma receita utiliza recursos como ingredientes;
- um monstro pertence a uma família;
- um monstro possui uma ou mais variações;
- uma variação pode modificar nível, características, resistências, comportamento ou drops;
- um monstro ou variação pode aparecer em múltiplas subáreas;
- um monstro ou variação pode dropar itens ou recursos;
- efeitos e condições permanecem estruturados e pesquisáveis, mesmo antes da calculadora de builds.

## 6. Direção técnica

Stack adotada:

- **Tauri** para o aplicativo desktop leve;
- **TypeScript** para modelos de domínio e validações;
- **React + Vite** para a interface;
- **SQLite** para os dados locais normalizados;
- **JSON** para snapshots brutos de importação;
- cache local de imagens quando permitido.

O aplicativo deve funcionar prioritariamente de forma local no Windows. Uma versão web poderá ser avaliada no futuro, mas não é requisito do MVP.

## 7. Princípios de arquitetura

- separar dados brutos importados dos dados normalizados;
- manter o domínio independente da interface;
- separar domínio, acesso a dados e apresentação;
- manter os módulos funcionais isolados;
- utilizar relacionamentos explícitos em vez de texto duplicado;
- preservar a origem e a verificação dos dados;
- evitar abstrações sem necessidade atual;
- implementar o glossário e o bestiário antes da calculadora de builds;
- preservar uma estrutura que permita testes e inspeção.

Estrutura inicial sugerida:

```text
src/
  app/
  domain/
    items/
    resources/
    monsters/
    recipes/
    locations/
    sources/
  features/
    bestiary/
    item-search/
    resource-search/
  data/
  components/
  assets/

scripts/
  import/
  normalize/
  validate/

docs/
  data-sources.md
  domain-model.md
  roadmap.md
```

## 8. Checklist funcional do MVP

### 8.1 Barra de pesquisa

#### 8.1.1 Comportamento compartilhado

- [x] Disponibilizar uma barra de pesquisa no Bestiário.
- [x] Disponibilizar uma barra na Busca de Itens.
- [x] Disponibilizar uma barra na Busca de Recursos.
- [x] Pesquisar pelo nome completo ou parcial.
- [x] Ignorar diferenças entre maiúsculas e minúsculas.
- [x] Ignorar acentuação.
- [x] Desconsiderar espaços excedentes.
- [x] Atualizar os resultados conforme o termo pesquisado.
- [x] Permitir limpar pesquisa e filtros.
- [x] Exibir estado vazio quando nenhum resultado for encontrado.
- [x] Combinar o nome pesquisado com os filtros selecionados.

#### 8.1.2 Filtros fixos do Bestiário

- [x] Família.
- [x] Faixa de nível.
- [x] Área.
- [x] Subárea.
- [x] Variação ou grau do monstro.
- [x] Presença de drops conhecidos.

#### 8.1.3 Filtros fixos de Itens

- [x] Tipo de item.
- [x] Slot de equipamento.
- [x] Faixa de nível.
- [x] Conjunto.
- [x] Presença de condições.
- [x] Estado de obtenção por drop.
- [x] Estado de obtenção por receita.

#### 8.1.4 Filtros fixos de Recursos

- [x] Categoria: consumível, material, chave, item de missão ou outro.
- [x] Faixa de nível.
- [x] Profissão relacionada.
- [x] Estado de obtenção por drop.
- [x] Estado de obtenção por receita.
- [x] Utilização conhecida em receitas.

### 8.2 Bestiário

#### 8.2.1 Catálogo

- [x] Listar monstros com imagem, nome, família e nível.
- [x] Permitir acesso aos detalhes do monstro.
- [x] Exibir placeholder quando a imagem não puder ser armazenada ou carregada.

#### 8.2.2 Informações do monstro

- [x] Exibir nome e família.
- [x] Exibir áreas e subáreas relacionadas.
- [x] Exibir nível ou faixa de níveis.
- [x] Exibir características.
- [x] Exibir resistências.
- [x] Exibir ataques ou feitiços quando conhecidos.
- [x] Exibir observações especiais.
- [x] Exibir referências e situação de verificação.

#### 8.2.3 Variações

- [x] Modelar o monstro separadamente de seus graus ou variações.
- [x] Exibir nível e atributos específicos de cada variação.
- [x] Permitir drops diferentes entre variações.
- [x] Manter dados comuns no monstro principal.
- [x] Indicar quando uma informação não foi confirmada para determinada variação.

#### 8.2.4 Localização

- [x] Modelar Área e Subárea como registros relacionados.
- [x] Permitir que um monstro exista em múltiplas subáreas.
- [x] Apresentar localização como `Área > Subárea`.
- [x] Não exigir mapas, coordenadas ou rotas no MVP.

#### 8.2.5 Drops

- [x] Relacionar cada drop ao monstro ou à sua variação.
- [x] Informar item ou recurso obtido.
- [x] Exibir taxa de drop quando conhecida.
- [x] Exibir condições do drop quando conhecidas.
- [x] Registrar fonte e confiança da informação.

### 8.3 Busca de Itens

#### 8.3.1 Categorias obrigatórias

- [ ] Armas.
- [ ] Elmos.
- [ ] Capas.
- [ ] Amuletos.
- [ ] Anéis.
- [ ] Cintos.
- [ ] Botas.
- [ ] Escudos.
- [ ] Dofus e objetos equipáveis equivalentes.
- [ ] Mascotes.
- [ ] Demais tipos equipáveis existentes na taxonomia validada do jogo.

#### 8.3.2 Informações do item

- [x] Imagem.
- [x] Nome.
- [x] Tipo e slot.
- [x] Nível.
- [x] Descrição.
- [x] Características e efeitos.
- [x] Condições de equipamento.
- [x] Conjunto relacionado.
- [x] Receita conhecida.
- [x] Estado de obtenção por drop.
- [ ] Monstros relacionados ao drop.
- [x] Fonte e situação de verificação.

#### 8.3.3 Conjuntos

- [x] Relacionar itens pertencentes ao mesmo conjunto.
- [ ] Exibir todos os itens do conjunto.
- [x] Exibir bônus conforme a quantidade de itens equipados.
- [x] Não calcular uma build completa no MVP.

#### 8.3.4 Condições e efeitos

- [x] Armazenar condições e efeitos de maneira pesquisável.
- [x] Preservar o texto original da fonte.
- [x] Marcar regras não verificadas.
- [x] Não implementar validação automática de condições no MVP.

### 8.4 Busca de Recursos

#### 8.4.1 Categorias obrigatórias

- [ ] Materiais e recursos de profissão.
- [ ] Consumíveis.
- [ ] Itens não consumíveis.
- [ ] Chaves.
- [ ] Itens de missão.
- [ ] Demais recursos não equipáveis da taxonomia validada.

#### 8.4.2 Informações do recurso

- [x] Imagem.
- [x] Nome.
- [x] Categoria e tipo.
- [x] Nível.
- [x] Descrição.
- [x] Características ou efeitos quando aplicáveis.
- [x] Profissão relacionada.
- [x] Estado de obtenção por drop.
- [ ] Monstros relacionados ao drop.
- [x] Receita de obtenção quando existente.
- [x] Receitas verificadas que utilizam o recurso.
- [x] Fonte e situação de verificação.

#### 8.4.3 Integridade da informação

- [x] Diferenciar “não dropável” de “drop desconhecido”.
- [x] Não apresentar receitas apenas presumidas.
- [x] Identificar informações incompletas ou não verificadas.
- [ ] Manter relações navegáveis entre recursos, receitas, monstros e itens.

### 8.5 Requisitos transversais

#### 8.5.1 Dados

- [x] Utilizar banco SQLite normalizado e versionado.
- [x] Separar snapshots brutos dos dados normalizados.
- [x] Registrar fonte, URL ou origem, data de coleta e versão do jogo.
- [x] Registrar confiança e verificação manual.
- [x] Permitir importação manual repetível.
- [x] Permitir exportação dos snapshots.
- [x] Documentar o processo de correção e revisão.

#### 8.5.2 Aplicação

- [ ] Executar localmente no Windows.
- [ ] Funcionar com os dados essenciais sem internet.
- [x] Separar domínio, acesso a dados e interface.
- [ ] Manter imagens locais somente quando seu uso for permitido.
- [ ] Exibir fallback para imagens indisponíveis.

#### 8.5.3 Critérios de liberação

- [ ] Entregar o catálogo conforme as categorias obrigatórias.
- [ ] Entregar o Bestiário com variações, localizações e drops.
- [ ] Validar pesquisas e filtros nos três módulos.
- [ ] Disponibilizar dados conectando os relacionamentos principais.
- [ ] Validar a repetibilidade da importação.
- [ ] Testar regras de pesquisa, normalização e integridade.
- [ ] Gerar o build para Windows sem erros.
- [ ] Não deixar pendente nenhum requisito classificado como dívida não aceitável.

## 9. Roadmap

### Fase 1 — Fundação

- definir e documentar o modelo de domínio;
- definir e versionar o schema SQLite;
- criar a estrutura do aplicativo;
- implementar snapshots e importação manual;
- importar um conjunto inicial verificado;
- implementar componentes básicos de listagem.

### Fase 2 — Glossário

- implementar a pesquisa compartilhada;
- implementar filtros fixos;
- entregar a Busca de Itens;
- entregar a Busca de Recursos;
- implementar detalhes, receitas, conjuntos e relações;
- adicionar validações de dados.

### Fase 3 — Bestiário

- entregar a pesquisa do Bestiário;
- implementar famílias, variações, áreas e subáreas;
- implementar características, resistências e ataques;
- relacionar drops a itens e recursos;
- validar fontes e confiança.

### Fase 4 — Governança e liberação do MVP

- documentar correções e revisão de fontes;
- validar importação e exportação manual;
- executar testes de domínio, busca e integridade;
- validar funcionamento offline;
- gerar e validar o build Windows;
- concluir todos os critérios de liberação do MVP.

### Pós-MVP — Quitação de dívida técnica

- calculadora completa de builds;
- relações avançadas de mapas;
- missões e acompanhamento de progressão;
- preços e informações de mercado;
- pipeline automatizado de atualização;
- suporte a múltiplos idiomas;
- filtros dinâmicos e critérios avançados de consulta;
- fluxo comunitário hospedado.

## 10. Dívida técnica

### 10.1 Dívida técnica aceitável no MVP

- ausência da calculadora completa de builds;
- ausência de validação automática das condições dos itens;
- ausência de mapas avançados, coordenadas e rotas;
- ausência de acompanhamento de missões e progressão;
- ausência de preços e dados de mercado;
- atualização de dados manual;
- interface disponível somente em português do Brasil;
- filtros fixos e busca simples;
- correções comunitárias realizadas por processo local e documentado.

### 10.2 Dívida técnica não aceitável

O MVP não pode ser liberado sem:

- agrupamento claro de itens e recursos por tipo;
- propriedades obrigatórias pesquisáveis;
- drops relacionados ao Bestiário quando conhecidos;
- rastreamento de fontes e verificação;
- distinção entre informação negativa e desconhecida;
- domínio separado dos dados e da interface;
- banco local normalizado e versionado;
- funcionamento local em runtime leve para Windows;
- pesquisa sem diferenciação de caixa e acentuação;
- validação dos critérios de liberação.

## 11. Regra orientadora

Quando uma informação for incerta, o aplicativo deve informar essa incerteza. Nenhuma receita, drop, condição, taxa ou regra do jogo deve ser inventada para preencher uma lacuna de dados.
