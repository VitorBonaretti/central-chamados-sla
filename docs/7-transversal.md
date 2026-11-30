# Observabilidade

Os eventos de abertura, resolução e escalonamento saem como JSON em `stderr`, com tipo, identificador, prioridade e horário UTC. Isso permite rastrear mudanças de estado por chamado e preservar `stdout` para o resultado do comando. O evento é publicado depois da gravação. A retenção depende da captura de `stderr`.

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

```js
  save(ticket, type) {
    this.store.save(ticket);
    this.events.emit(type, { id: ticket.id, priority: ticket.priority });
  }
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L42-L45)
