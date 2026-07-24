# Snapshots brutos

Este diretório recebe snapshots JSON antes da normalização.

Um snapshot deve:

- usar `schemaVersion: 1`;
- identificar o snapshot e sua fonte;
- registrar data de coleta, versão do jogo quando conhecida, confiança e verificação;
- separar itens, recursos e monstros;
- preservar os valores observados na fonte.

Dados não confirmados devem usar `unverified` ou `unknown`. Não inclua valores presumidos para completar registros.

Exemplo estrutural mínimo:

```json
{
  "schemaVersion": 1,
  "id": "identificador-do-snapshot",
  "source": {
    "id": "identificador-da-fonte",
    "name": "Nome da fonte",
    "url": "https://exemplo.invalid",
    "collectedAt": "2026-07-24",
    "gameVersion": "unknown",
    "confidence": "unknown",
    "verificationStatus": "unverified"
  },
  "data": {
    "items": [],
    "resources": [],
    "monsters": []
  }
}
```
