# SOLID

## SRP

As transições ficam no domínio. Alterar o limite do vencimento dispensa editar a persistência ou o fluxo do terminal.

```js
export function escalate(ticket, now) {
  if (ticket.status !== "open" || ticket.deadline > now) return ticket;
  return { ...ticket, status: "escalated" };
}

export function resolve(ticket) {
  if (ticket.status === "resolved") {
    throw new TicketError("O chamado já foi resolvido.");
  }
  return { ...ticket, status: "resolved" };
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/domain/ticket.js#L10-L19)

## OCP

Uma nova prioridade pode ser registrada com uma implementação de `deadline(now)`. A política existente continua delegando a chamada.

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

## LSP

Os dois armazenamentos passam pelo mesmo teste de contrato. Isso permite trocar SQLite por memória em testes preservando o comportamento exercitado pelo serviço.

```js
for (const [name, create] of [
  ["memória", () => new MemoryStore()],
  ["SQLite", () => new SqliteStore(":memory:")],
]) {
  test(`contrato de SLA e transições com ${name}`, (context) => {
    const store = create();
    context.after(() => store.close?.());
    const events = new EventEmitter();
    const escalations = [];
    events.on("ticket.escalated", ({ id }) => escalations.push(id));
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/test/service.test.js#L8-L17)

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

## ISP

A consulta de pendências recebe somente a operação de leitura e pode usar uma fonte sem operações de escrita.

```js
export class TicketQuery {
  constructor({ list }) {
    this.list = list;
  }

  pending() {
    return this.list().filter(({ status }) => status !== "resolved");
  }
}
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L48-L56)

## DIP

O serviço recebe o relógio e o armazenamento como dependências. Dessa forma os testes controlam o tempo e executam o mesmo fluxo com dois armazenamentos.

```js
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
    return ticket;
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L8-L21)
