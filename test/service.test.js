import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import { TicketService } from "../src/application/service.js";
import { CriticalSla, SlaPolicy, StandardSla } from "../src/domain/sla.js";
import { MemoryStore, SqliteStore } from "../src/infrastructure/stores.js";

for (const [name, create] of [
  ["memória", () => new MemoryStore()],
  ["SQLite", () => new SqliteStore(":memory:")],
]) {
  test(`contrato de SLA e transições com ${name}`, (context) => {
    const store = create();
    context.after(() => store.close?.());
    const events = new EventEmitter();
    const escalations = [];
    events.on("ticket.escalated", ({ id }) => escalations.push(id));
    let now = 0;
    let id = 0;
    const service = new TicketService({
      store,
      events,
      clock: () => now,
      ids: () => String(++id),
      sla: new SlaPolicy(
        new Map([
          ["critical", new CriticalSla()],
          ["standard", new StandardSla()],
        ]),
      ),
    });
    const critical = service.open({
      title: "Rede indisponível",
      priority: "critical",
    });
    const standard = service.open({
      title: "Impressora",
      priority: "standard",
    });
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
    assert.throws(() => service.resolve(critical.id), /já foi resolvido/);
    assert.throws(
      () => service.open({ title: "A", priority: "other" }),
      /Prioridade/,
    );
    assert.equal(service.resolve(standard.id).status, "resolved");
    now = standard.deadline;
    assert.equal(service.sweep(), 0);
  });
}
