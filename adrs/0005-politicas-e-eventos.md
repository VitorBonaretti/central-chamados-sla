# ADR 0005 — Políticas por prioridade e eventos locais

## Status

Aceito na implementação.

## Contexto

Chamados críticos e padrão têm prazos diferentes e o operador precisa rastrear alterações.

## Decisão

Registrar uma estratégia por prioridade e publicar mudanças locais após persistir.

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

## Alternativas consideradas

Um condicional central acumularia regras. Logs no serviço acoplariam o caso de uso ao terminal.

## Consequências

- Positiva. Prazos e formato de log podem evoluir em pontos independentes.
- Negativa. Mais indireção e uma saída de logs sem retenção própria.

## Implementação

[Commit da implementação](https://github.com/VitorBonaretti/central-chamados-sla/commit/b22f08d2888328c0c1d0dc5596ebda34bc5bc093). [Pull request da implementação](https://github.com/VitorBonaretti/central-chamados-sla/pull/1).
