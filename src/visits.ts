import { open } from '@op-engineering/op-sqlite';

export const outcomes = [
  'Order placed',
  'Follow up',
  'No order',
  'Shop closed',
] as const;
export type Draft = {
  shop: string;
  outcome: (typeof outcomes)[number];
  note: string;
};
export type Visit = Draft & {
  id: string;
  createdAt: number;
  syncedAt: number | null;
  attempts: number;
  retryAt: number;
};

let connection: ReturnType<typeof open> | undefined;

export async function openVisits() {
  const db = (connection ??= open({ name: 'fieldlog.sqlite' }));
  await db.execute(`CREATE TABLE IF NOT EXISTS visits (
    id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
    shop TEXT NOT NULL, outcome TEXT NOT NULL, note TEXT NOT NULL,
    createdAt INTEGER NOT NULL, syncedAt INTEGER,
    attempts INTEGER NOT NULL DEFAULT 0, retryAt INTEGER NOT NULL DEFAULT 0
  )`);
  await db.execute('CREATE INDEX IF NOT EXISTS byDate ON visits(createdAt)');
  await db.execute(`CREATE INDEX IF NOT EXISTS queue
    ON visits(retryAt, createdAt) WHERE syncedAt IS NULL`);
  await db.execute(`CREATE TABLE IF NOT EXISTS stubInbox (
    id TEXT PRIMARY KEY, payload TEXT NOT NULL
  )`);

  return {
    async save({ shop, outcome, note }: Draft) {
      await db.execute(
        'INSERT INTO visits(shop, outcome, note, createdAt) VALUES (?, ?, ?, ?)',
        [shop.trim(), outcome, note.trim(), Date.now()],
      );
    },
    async today(now: Date) {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);
      const result = await db.execute(
        `SELECT * FROM visits WHERE createdAt >= ? AND createdAt < ?
         ORDER BY createdAt DESC, rowid DESC`,
        [start.getTime(), end.getTime()],
      );
      return result.rows as Visit[];
    },
    async next() {
      const result = await db.execute(
        `SELECT * FROM visits WHERE syncedAt IS NULL
         ORDER BY retryAt, createdAt LIMIT 1`,
      );
      return result.rows[0] as Visit | undefined;
    },
    async retry(id: string, timestamp: number) {
      await db.execute(
        `UPDATE visits SET attempts = attempts + 1, retryAt = ?
         WHERE id = ? AND syncedAt IS NULL`,
        [timestamp, id],
      );
    },
    async acknowledge(id: string) {
      await db.execute('UPDATE visits SET syncedAt = ? WHERE id = ?', [
        Date.now(),
        id,
      ]);
    },
    async receive({ id, shop, outcome, note, createdAt }: Visit) {
      await db.execute(
        'INSERT INTO stubInbox(id,payload) VALUES (?,?) ON CONFLICT(id) DO NOTHING',
        [id, JSON.stringify({ shop, outcome, note, createdAt })],
      );
    },
  };
}

export type VisitStore = Awaited<ReturnType<typeof openVisits>>;
