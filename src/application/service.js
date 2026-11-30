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
    return ticket;
  }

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
}

export class TicketQuery {
  constructor({ list }) {
    this.list = list;
  }

  pending() {
    return this.list().filter(({ status }) => status !== "resolved");
  }
}
