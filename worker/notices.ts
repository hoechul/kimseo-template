import type { Hono } from "hono";
import type { Bindings } from "./lib";
import { lastMondayTen, text } from "./news";

const FROM = "2026-12-01T00:00:00";
const TO = "2027-01-01T00:00:00";
const BASE = "https://www.wku.ac.kr/wp-json/wp/v2/posts?categories=219&_fields=id,date,link,title,content";
const KEY = "notices_synced_at";

async function getJson(url: string) {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`notice source ${res.status}`);
  return (await res.json()) as any[];
}

async function sync(db: D1Database) {
  const [posts, latest] = await Promise.all([
    getJson(`${BASE}&after=${FROM}&before=${TO}&per_page=100`),
    getJson(`${BASE}&per_page=1`),
  ]);
  const stmts = posts.map(p =>
    db.prepare(
      `INSERT INTO notices (wp_id, title, excerpt, url, published_at) VALUES (?,?,?,?,?)
       ON CONFLICT(wp_id) DO UPDATE SET title=excluded.title, excerpt=excluded.excerpt, url=excluded.url, published_at=excluded.published_at`,
    ).bind(p.id, text(p.title.rendered), text(p.content.rendered).slice(0, 200), p.link, p.date),
  );
  const l = latest[0];
  if (l) stmts.push(db.prepare("INSERT INTO news_meta (key, value) VALUES ('notices_latest', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify({ title: text(l.title.rendered), url: l.link, date: l.date })));
  stmts.push(db.prepare("INSERT INTO news_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(KEY, String(Date.now())));
  await db.batch(stmts);
}

export function mountNotices(app: Hono<{ Bindings: Bindings }>) {
  app.get("/notices", async c => {
    const db = c.env.DB;
    const get = (k: string) => db.prepare("SELECT value FROM news_meta WHERE key=?").bind(k).first<{ value: string }>();
    const due = lastMondayTen();
    let stale = false;
    const m = await get(KEY);
    if (!m || Number(m.value) < due) {
      try { await sync(db); } catch (e) { console.error("notice sync failed", String(e)); stale = true; }
    }
    const [m2, latest] = await Promise.all([get(KEY), get("notices_latest")]);
    const { results } = await db.prepare("SELECT * FROM notices WHERE published_at >= ? AND published_at < ? ORDER BY published_at DESC").bind(FROM, TO).all();
    return c.json({ rows: results, synced_at: m2 ? Number(m2.value) : null, next_at: due + 7 * 864e5, stale, latest: latest ? JSON.parse(latest.value) : null });
  });
}
