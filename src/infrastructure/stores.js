import { DatabaseSync } from "node:sqlite";

export class MemoryStore {
  #rows = new Map();

  save(ticket) {
    this.#rows.set(ticket.id, { ...ticket });
  }

  list() {
    return [...this.#rows.values()].map((ticket) => ({ ...ticket }));
  }

  get(id) {
    const ticket = this.#rows.get(id);
    return ticket && { ...ticket };
  }

  due(now) {
    return this.list().filter(
      (ticket) => ticket.status === "open" && ticket.deadline <= now,
    );
  }
}

export class SqliteStore {
  constructor(path) {
    this.db = new DatabaseSync(path);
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
  }

  save({ id, title, priority, deadline, status }) {
    this.db
      .prepare(
        `INSERT INTO tickets VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title,
           priority = excluded.priority, deadline = excluded.deadline,
           status = excluded.status`,
      )
      .run(id, title, priority, deadline, status);
  }

  list() {
    return this.db.prepare("SELECT * FROM tickets ORDER BY deadline, id").all();
  }

  get(id) {
    return this.db.prepare("SELECT * FROM tickets WHERE id = ?").get(id);
  }

  due(now) {
    return this.db
      .prepare("SELECT * FROM tickets WHERE status = 'open' AND deadline <= ?")
      .all(now);
  }

  close() {
    this.db.close();
  }
}
