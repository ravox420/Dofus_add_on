# Modelo de domínio

## Limites funcionais

- Item: objeto equipável, Dofus ou mascote.
- Recurso: objeto não equipável, incluindo material, consumível, chave e item de missão.
- Monstro: identidade comum da criatura.
- Variação de monstro: grau que pode alterar nível, atributos, resistências, ataques ou drops.
- Localização: relação normalizada entre Área e Subárea.
- Receita: produção verificada de um item ou recurso a partir de recursos.
- Drop: relação verificada ou não verificada entre monstro, item ou recurso.

## Incerteza

Ausência de uma relação não significa negação.

Campos de disponibilidade usam:

- `yes`: relação conhecida;
- `no`: inexistência confirmada;
- `unknown`: evidência insuficiente.

Efeitos e condições preservam o texto da fonte e podem possuir uma representação estruturada. O MVP não avalia automaticamente condições de equipamento.

## Persistência

O schema inicial está em `scripts/migrations/0001_initial.sql`. Toda mudança estrutural posterior deve ser adicionada como uma nova migração, sem reescrever migrações já distribuídas.
