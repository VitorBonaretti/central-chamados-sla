# ADR 0001 — Monólito em camadas

## Status

Aceito na implementação.

## Contexto

A equipe usa o terminal e guarda os chamados no mesmo computador.

## Decisão

Executar cada comando em um processo que compõe a aplicação e acessa a base embutida.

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

## Alternativas consideradas

Microsserviços exigiriam rede e serviços separados. Distribuição por eventos demandaria um intermediário e regras de entrega.

## Consequências

- Positiva. Operação e diagnóstico em um processo.
- Negativa. Falhas do ambiente local podem afetar todo o fluxo.

## Implementação

[Commit da implementação](https://github.com/VitorBonaretti/central-chamados-sla/commit/b22f08d2888328c0c1d0dc5596ebda34bc5bc093). [Pull request da implementação](https://github.com/VitorBonaretti/central-chamados-sla/pull/1).
