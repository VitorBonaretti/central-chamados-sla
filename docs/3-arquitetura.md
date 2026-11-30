# Arquitetura

## Plano macro

O monólito em camadas executa cada comando em um processo. É adequado para a operação de uma equipe pequena com uma base local. Seria evitado se partes do sistema precisassem escalar ou ser implantadas independentemente. Seu custo é a dependência compartilhada do mesmo ambiente e arquivo. [ADR 0001](../adrs/0001-monolito.md)

```js

const [command, ...args] = process.argv.slice(2);
const store = new SqliteStore(process.env.SLA_DATABASE ?? "tickets.sqlite");
const events = new EventEmitter();
for (const type of ["ticket.opened", "ticket.resolved", "ticket.escalated"]) {
  events.on(type, (details) => {
    console.error(
      JSON.stringify({ type, ...details, at: new Date().toISOString() }),
    );
  });
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/main.js#L7-L16)

Microsserviços foram descartados porque introduziriam rede e coordenação entre serviços para o mesmo ciclo de vida. Uma arquitetura distribuída orientada a eventos foi descartada porque exigiria operar um intermediário e controlar entrega e deduplicação.

## Plano interno

`src/main.js` compõe as dependências. `src/application/` coordena os casos de uso. `src/domain/` concentra políticas e transições. `src/infrastructure/` implementa a persistência. [ADR 0003](../adrs/0003-organizacao-interna.md)

```js
}

const service = new TicketService({
  store,
  sla: new SlaPolicy(
    new Map([
      ["critical", new CriticalSla()],
      ["standard", new StandardSla()],
    ]),
  ),
  clock: Date.now,
  ids: randomUUID,
  events,
});
const query = new TicketQuery({ list: () => store.list() });
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/main.js#L17-L31)

## C4 — Contexto

```mermaid
flowchart LR
  O["Operador de suporte"] -->|chamada: comandos no terminal| S["Central de Chamados SLA"]
  S -->|fluxo: resultados e diagnósticos| O
```

## C4 — Contêineres

```mermaid
flowchart LR
  O["Operador"] -->|chamada: comandos| C
  subgraph S["Central de Chamados SLA"]
    C["CLI Node.js"] -->|chamada: SQL embutido| D[("SQLite")]
    D -->|arquivo: persistência| F["tickets.sqlite"]
  end
  C -->|fluxo: JSON| O
```

## C4 — Componentes

```mermaid
flowchart LR
  subgraph C["CLI Node.js"]
    M["Composição — src/main.js"] -->|chamada: casos de uso| A["Aplicação — src/application"]
    M -->|chamada: composição| I["Adaptador SQLite — src/infrastructure"]
    A -->|chamada: regras| D["Domínio — src/domain"]
    A -->|chamada: contrato de dados| I
    A -->|evento: transições| E["EventEmitter e assinante de log"]
  end
  I -->|chamada: SQL| S[("SQLite")]
  E -->|fluxo: JSON| L["stderr"]
```

## Sequência de escalonamento

```mermaid
sequenceDiagram
  actor O as Operador
  participant C as CLI
  participant A as TicketService
  participant R as SqliteStore
  participant D as Domínio
  participant E as EventEmitter
  O->>C: chamada sweep
  C->>A: chamada sweep()
  A->>R: chamada due(now)
  R-->>A: fluxo de chamados vencidos
  loop Cada chamado vencido
    A->>D: chamada escalate(ticket, now)
    D-->>A: chamado com estado escalado
    A->>R: chamada save(ticket)
    A->>E: evento ticket.escalated
    E-->>O: fluxo JSON em stderr
  end
  A-->>C: quantidade escalada
  C-->>O: fluxo JSON em stdout
```

```js
  sweep() {
    const now = this.clock();
    let count = 0;
    for (const ticket of this.store.due(now)) {
      this.save(escalate(ticket, now), "ticket.escalated");
      count++;
    }
    return count;
  }

  save(ticket, type) {
    this.store.save(ticket);
    this.events.emit(type, { id: ticket.id, priority: ticket.priority });
  }
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L32-L45)
