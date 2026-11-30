# Conclusão

O relógio injetado permitiu testar o instante exato de vencimento. A execução sob demanda depende de alguém chamar `sweep`. Uma implantação contínua precisaria agendar a varredura e medir o atraso real do escalonamento.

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

## Referências

- Refactoring Guru, Alexander Shvets. *Padrões de Projeto*. Sem data indicada. [Catálogo](https://refactoring.guru/pt-br/design-patterns)
- Refactoring Guru, Alexander Shvets. *Refactoring*. Sem data indicada. [Catálogo](https://refactoring.guru/pt-br/refactoring)
- ISO e IEC. *ISO/IEC 25010:2023 — Product quality model*. 2023. [Registro ISO](https://www.iso.org/standard/78176.html)
- Livro da disciplina. Referência bibliográfica pendente de identificação.
