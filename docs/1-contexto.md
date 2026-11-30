# Contexto

Equipes pequenas de suporte precisam detectar chamados que ultrapassam o prazo de atendimento. Esta central oferece abertura por prioridade, consulta de pendências, escalonamento por vencimento e resolução. O operador aciona a varredura pelo terminal. Autenticação, calendário comercial, atribuição, aplicação web e notificações externas estão fora do escopo. Este é um projeto novo.

```js
const commands = new Map([
  [
    "open",
    () => service.open({ priority: args[0], title: args.slice(1).join(" ") }),
  ],
  ["resolve", () => service.resolve(args[0])],
  ["sweep", () => ({ escalated: service.sweep() })],
  ["list", () => query.pending()],
]);
```

[Ver linhas no GitHub](https://github.com/VitorBonaretti/central-chamados-sla/blob/b22f08d2888328c0c1d0dc5596ebda34bc5bc093/src/main.js#L32-L40)
