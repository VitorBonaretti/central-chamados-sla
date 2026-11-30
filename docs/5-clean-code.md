# Clean Code

## Nomes claros e funções coesas

`escalate(ticket, now)` nomeia a transição, recebe dois parâmetros e concentra a regra de estado e prazo.

```js
export function escalate(ticket, now) {
  if (ticket.status !== "open" || ticket.deadline > now) return ticket;
  return { ...ticket, status: "escalated" };
}
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/domain/ticket.js#L10-L13)

## Duplicação e baixo acoplamento

`save` centraliza a gravação seguida de publicação. Abrir, resolver e escalonar compartilham a operação sem conhecer os assinantes. A centralização previne o smell Duplicate Code. [Catálogo](https://refactoring.guru/pt-br/refactoring/smells/duplicate-code)

```js
  resolve(id) {
    const ticket = this.store.get(id);
    if (!ticket) throw new TicketError("Chamado inexistente.");
    const resolved = resolve(ticket);
    this.save(resolved, "ticket.resolved");
    return resolved;
  }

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

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/application/service.js#L24-L45)

## Comentários de intenção

O comentário registra o motivo para a composição do índice.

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

## Tratamento de erro

Falhas de domínio mostram a mensagem e retornam código 1. Falhas inesperadas são relançadas.

```js
try {
  const run = commands.get(command);
  if (!run) throw new TicketError("Comandos: open, resolve, sweep, list.");
  console.log(JSON.stringify(run(), null, 2));
} catch (error) {
  if (!(error instanceof TicketError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
} finally {
  store.close();
}
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/main.js#L42-L52)

## Verificações

`npm run lint` usa ESLint com regras de identificação, variáveis, igualdade e código inalcançável. `npm run format:check` confere o Prettier. `npm test` cobre abertura, resolução, prioridades inválidas e escalonamento com dois armazenamentos.

```js
export default [
  {
    files: ["src/**/*.js", "test/**/*.js"],
    languageOptions: { globals: { console: "readonly", process: "readonly" } },
    rules: {
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-unreachable": "error",
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
];
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/eslint.config.js#L1-L14)

```yaml
name: Qualidade
on:
  pull_request:
  push:
    branches: [main]
jobs:
  qualidade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run format:check
      - run: npm test
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/.github/workflows/ci.yml#L1-L18)

[Execuções do GitHub Actions](https://github.com/VitorBonaretti/central-chamados-sla/actions/workflows/ci.yml)
