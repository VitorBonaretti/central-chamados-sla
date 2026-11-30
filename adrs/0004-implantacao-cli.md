# ADR 0004 — Implantação como CLI Node.js

## Status

Aceito na implementação.

## Contexto

O operador executa comandos locais e encerra o processo após cada operação.

## Decisão

Distribuir o código para execução direta em Node.js 22.13 ou superior. Usar as ferramentas npm na verificação de desenvolvimento.

```json
  "engines": {
    "node": ">=22.13"
  },
  "scripts": {
    "start": "node src/main.js",
    "test": "node --test",
    "lint": "eslint .",
    "format:check": "prettier --check src test"
  },
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/package.json#L5-L13)

## Alternativas consideradas

Uma aplicação web requer serviço residente. Um contêiner acrescentaria montagem de volume para acessar o arquivo local.

## Consequências

- Positiva. Execução sob demanda sem serviço residente.
- Negativa. A operação depende de Node.js atualizado e do acionamento externo da varredura.

## Implementação

[Commit da implementação](https://github.com/VitorBonaretti/central-chamados-sla/commit/b22f08d2888328c0c1d0dc5596ebda34bc5bc093). [Pull request da implementação](https://github.com/VitorBonaretti/central-chamados-sla/pull/1).
