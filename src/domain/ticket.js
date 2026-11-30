export class TicketError extends Error {}

export function openTicket({ id, title, priority, deadline }) {
  if (typeof title !== "string" || !title.trim()) {
    throw new TicketError("Informe um título.");
  }
  return { id, title: title.trim(), priority, deadline, status: "open" };
}

export function escalate(ticket, now) {
  if (ticket.status !== "open" || ticket.deadline > now) return ticket;
  return { ...ticket, status: "escalated" };
}

export function resolve(ticket) {
  if (ticket.status === "resolved") {
    throw new TicketError("O chamado já foi resolvido.");
  }
  return { ...ticket, status: "resolved" };
}
