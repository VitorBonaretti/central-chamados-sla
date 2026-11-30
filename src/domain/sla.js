import { TicketError } from "./ticket.js";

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
