import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { TicketQuery, TicketService } from "./application/service.js";
import { CriticalSla, SlaPolicy, StandardSla } from "./domain/sla.js";
import { TicketError } from "./domain/ticket.js";
import { SqliteStore } from "./infrastructure/stores.js";

const [command, ...args] = process.argv.slice(2);
const store = new SqliteStore(process.env.SLA_DATABASE ?? "tickets.sqlite");
const events = new EventEmitter();
for (const type of ["ticket.opened", "ticket.resolved", "ticket.escalated"]) {
  events.on(type, (details) => {
    console.error(
      JSON.stringify({ type, ...details, at: new Date().toISOString() }),
    );
  });
}

const service = new TicketService({
  store,
  sla: new SlaPolicy(
    new Map([
      ["critical", new CriticalSla()],
      ["standard", new StandardSla()],
    ]),
  ),
  clock: Date.now,
  ids: randomUUID,
  events,
});
const query = new TicketQuery({ list: () => store.list() });
const commands = new Map([
  [
    "open",
    () => service.open({ priority: args[0], title: args.slice(1).join(" ") }),
  ],
  ["resolve", () => service.resolve(args[0])],
  ["sweep", () => ({ escalated: service.sweep() })],
  ["list", () => query.pending()],
]);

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
