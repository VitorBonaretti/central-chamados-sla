# ADR 0002 — Dados em SQLite

## Status

Aceito na implementação.

## Contexto

A base precisa manter o histórico e localizar chamados vencidos.

## Decisão

Usar SQLite com índice composto por status e prazo.

```js
    // O índice combina os filtros usados na varredura periódica.
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        priority TEXT NOT NULL,
        deadline INTEGER NOT NULL,
        status TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS tickets_due ON tickets(status, deadline);
    `);
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/infrastructure/stores.js#L29-L39)

## Alternativas consideradas

JSON exigiria ler o histórico para identificar vencidos e coordenar escritas. PostgreSQL exigiria um servidor.

## Consequências

- Positiva. Persistência embutida e busca indexável.
- Negativa. O índice encarece escritas e o arquivo precisa de backup.

## Implementação

[Commit da implementação](https://github.com/VitorBonaretti/central-chamados-sla/commit/b22f08d2888328c0c1d0dc5596ebda34bc5bc093). [Pull request da implementação](https://github.com/VitorBonaretti/central-chamados-sla/pull/1).
