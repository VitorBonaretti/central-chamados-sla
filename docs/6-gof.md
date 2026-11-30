# Padrões GoF

As interfaces dos diagramas representam contratos estruturais de JavaScript. O assinante do log é uma função.

## Strategy — Comportamental

O prazo muda por prioridade. A política seleciona e delega o cálculo ao algoritmo configurado. As regras podem evoluir separadamente, ao custo de mais classes e um nível de indireção.

```js
export class CriticalSla {
  deadline(now) {
    return now + 30 * 60_000;
  }
}

export class StandardSla {
  deadline(now) {
    return now + 4 * 60 * 60_000;
  }
}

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

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/domain/sla.js#L3-L25)

```mermaid
classDiagram
  class SlaPolicy {
    +deadline(priority, now)
  }
  class SlaStrategy {
    <<interface>>
    +deadline(now)
  }
  class CriticalSla
  class StandardSla
  SlaPolicy --> SlaStrategy : delega
  SlaStrategy <|.. CriticalSla
  SlaStrategy <|.. StandardSla
```

## Adapter — Estrutural

O serviço precisa consultar e atualizar chamados. `SqliteStore` adapta essas chamadas à API do SQLite com SQL parametrizado. O isolamento do SQL custa uma camada de tradução e exige manter o contrato da aplicação.

```js
  list() {
    return this.db.prepare("SELECT * FROM tickets ORDER BY deadline, id").all();
  }

  get(id) {
    return this.db.prepare("SELECT * FROM tickets WHERE id = ?").get(id);
  }

  due(now) {
    return this.db
      .prepare("SELECT * FROM tickets WHERE status = 'open' AND deadline <= ?")
      .all(now);
  }
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/infrastructure/stores.js#L53-L65)

```mermaid
classDiagram
  class TicketService
  class TicketStore {
    <<interface>>
    +save(ticket)
    +get(id)
    +due(now)
  }
  class SqliteStore
  class DatabaseSync
  TicketService --> TicketStore
  TicketStore <|.. SqliteStore
  SqliteStore --> DatabaseSync : traduz chamadas em SQL
```

## Observer — Comportamental

A operação precisa acompanhar mudanças no ciclo de vida dos chamados. O serviço publica eventos e o assinante do `EventEmitter` registra os dados. Adicionar um assinante dispensa alterar o serviço. A chamada indireta dificulta seguir o fluxo e a execução síncrona pode propagar falhas depois da gravação.

```js
  save(ticket, type) {
    this.store.save(ticket);
    this.events.emit(type, { id: ticket.id, priority: ticket.priority });
  }
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L42-L45)

```js
const store = new SqliteStore(process.env.SLA_DATABASE ?? "tickets.sqlite");
const events = new EventEmitter();
for (const type of ["ticket.opened", "ticket.resolved", "ticket.escalated"]) {
  events.on(type, (details) => {
    console.error(
      JSON.stringify({ type, ...details, at: new Date().toISOString() }),
    );
  });
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/main.js#L9-L16)

```mermaid
classDiagram
  class TicketService
  class EventEmitter {
    +emit(type, details)
    +on(type, listener)
  }
  class LogListener {
    <<function>>
    +handle(details)
  }
  TicketService --> EventEmitter : publica
  EventEmitter --> LogListener : notifica
```

[Catálogo do Refactoring Guru](https://refactoring.guru/pt-br/design-patterns)
