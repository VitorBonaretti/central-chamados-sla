# ADR 0003 — Organização interna por camadas

## Status

Aceito na implementação.

## Contexto

Prazos e transições precisam ser testados sem relógio real ou terminal.

## Decisão

Separar domínio, aplicação, infraestrutura e composição de dependências.

```js
import {
  escalate,
  openTicket,
  resolve,
  TicketError,
} from "../domain/ticket.js";

export class TicketService {
  constructor({ store, sla, clock, ids, events }) {
    Object.assign(this, { store, sla, clock, ids, events });
  }

  open({ title, priority }) {
    const ticket = openTicket({
      id: this.ids(),
      title,
      priority,
      deadline: this.sla.deadline(priority, this.clock()),
    });
    this.save(ticket, "ticket.opened");
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L1-L20)

## Alternativas consideradas

Uma camada acumularia regras e I/O. MVC adicionaria uma fronteira de apresentação que o terminal não exige.

## Consequências

- Positiva. Colaboradores substituíveis para testar tempo e armazenamento.
- Negativa. Para acompanhar o fluxo, é preciso navegar pela composição e pelo serviço.

## Implementação

[Commit da implementação](https://github.com/VitorBonaretti/central-chamados-sla/commit/b22f08d2888328c0c1d0dc5596ebda34bc5bc093). [Pull request da implementação](https://github.com/VitorBonaretti/central-chamados-sla/pull/1).
