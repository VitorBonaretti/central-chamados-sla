# Atributos de qualidade

## Adequação funcional

Cumprir a regra de prazo tem prioridade sobre incluir canais de atendimento. Pela política do [ADR 0005](../adrs/0005-politicas-e-eventos.md), a meta é 30 minutos para críticos, quatro horas para padrão e uma transição no limite exato do prazo.

```js
    assert.equal(critical.deadline, 1_800_000);
    assert.equal(standard.deadline, 14_400_000);
    assert.equal(store.get("inexistente"), undefined);
    now = critical.deadline - 1;
    assert.equal(service.sweep(), 0);
    now++;
    assert.equal(service.sweep(), 1);
    assert.equal(service.sweep(), 0);
    assert.deepEqual(escalations, [critical.id]);
    assert.equal(service.resolve(critical.id).status, "resolved");
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/test/service.test.js#L40-L49)

## Manutenibilidade

Os prazos mudam conforme o acordo de atendimento. Isolar as políticas tem prioridade sobre adicionar extensões para integrações externas. A medida conforme o [ADR 0003](../adrs/0003-organizacao-interna.md) é incluir uma prioridade na composição sem modificar o serviço.

```js
export class SlaPolicy {
  constructor(strategies) {
    this.strategies = strategies;
  }

  deadline(priority, now) {
    const strategy = this.strategies.get(priority);
    if (!strategy) throw new TicketError("Prioridade inválida.");
    return strategy.deadline(now);
  }
}
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/domain/sla.js#L15-L25)

## Eficiência de desempenho

A consulta de vencidos é a operação recorrente. A busca local tem prioridade sobre otimizar chamadas pela rede. O [ADR 0002](../adrs/0002-persistencia-sqlite.md) define como meta que o plano SQL use o índice `tickets_due` na varredura.

```js
    return this.db.prepare("SELECT * FROM tickets WHERE id = ?").get(id);
  }

  due(now) {
    return this.db
      .prepare("SELECT * FROM tickets WHERE status = 'open' AND deadline <= ?")
      .all(now);
  }
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/infrastructure/stores.js#L58-L65)

## Trade-off

O índice reduz o trabalho da busca em troca de armazenamento e manutenção adicional durante as escritas.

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
