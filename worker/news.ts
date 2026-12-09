import type { Hono } from "hono";
import type { Bindings } from "./lib";

const MONTH_FROM = "2026-12-01T00:00:00";
const MONTH_TO = "2027-01-01T00:00:00";
const CATS: Record<number, string> = { 14: "교내소식", 15: "연구·교류", 17: "수상·수여", 201: "원광Focus", 1: "원광뉴스" };
const API = `https://www.wku.ac.kr/wp-json/wp/v2/posts?categories=1,14,15,17,201&after=${MONTH_FROM}&before=${MONTH_TO}&per_page=100&_embed=wp:featuredmedia&_fields=id,date,link,title,excerpt,categories,_embedded,_links`;

export const decode = (s: string) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&hellip;/g, "…").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const text = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().replace(/\s*\[…\]$/, "…");

/** 가장 최근 월요일 오전 10시(한국 시간)의 실제 시각(ms). */
export function lastMondayTen(now = Date.now()) {
  const k = new Date(now + 9 * 3600e3);
  const back = (k.getUTCDay() + 6) % 7;
  let b = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - back, 10, 0);
  if (b > k.getTime()) b -= 7 * 864e5;
  return b - 9 * 3600e3;
}

async function sync(db: D1Database) {
  const res = await fetch(API, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`news source ${res.status}`);
  const posts = (await res.json()) as any[];
  const stmts = posts.map(p => {
    const media = p._embedded?.["wp:featuredmedia"]?.[0];
    const cat = (p.categories as number[]).map(c => CATS[c]).find(c => c && c !== "원광뉴스") ?? "원광뉴스";
    return db.prepare(
      `INSERT INTO news (wp_id, title, excerpt, url, image, category, published_at) VALUES (?,?,?,?,?,?,?)
       ON CONFLICT(wp_id) DO UPDATE SET title=excluded.title, excerpt=excluded.excerpt, url=excluded.url, image=excluded.image, category=excluded.category, published_at=excluded.published_at`,
    ).bind(p.id, text(p.title.rendered), text(p.excerpt.rendered).slice(0, 300), p.link, media?.source_url ?? "", cat, p.date);
  });
  stmts.push(db.prepare("INSERT INTO news_meta (key, value) VALUES ('synced_at', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(String(Date.now())));
  await db.batch(stmts);
}

export function mountNews(app: Hono<{ Bindings: Bindings }>) {
  app.get("/news", async c => {
    const db = c.env.DB;
    const meta = await db.prepare("SELECT value FROM news_meta WHERE key='synced_at'").first<{ value: string }>();
    const due = lastMondayTen();
    let stale = false;
    if (!meta || Number(meta.value) < due) {
      try { await sync(db); } catch (e) { console.error("news sync failed", String(e)); stale = true; }
    }
    const m2 = await db.prepare("SELECT value FROM news_meta WHERE key='synced_at'").first<{ value: string }>();
    const { results } = await db.prepare("SELECT * FROM news WHERE published_at >= ? AND published_at < ? ORDER BY published_at DESC").bind(MONTH_FROM, MONTH_TO).all();
    return c.json({ rows: results, synced_at: m2 ? Number(m2.value) : null, next_at: due + 7 * 864e5, stale });
  });
}
