import { Hono } from "hono";
import { mountNews } from "./news";
import { mountNotices } from "./notices";
import { type Bindings, bad, clean, describeError } from "./lib";

type Field = { max: number; required?: boolean; options?: string[] };
const RESOURCES: Record<string, Record<string, Field>> = {
  events: { title: { max: 100, required: true }, category: { max: 20, options: ["수강신청", "성적", "졸업", "휴복학", "장학", "행사", "기타"] }, start_date: { max: 10, required: true }, end_date: { max: 10 }, note: { max: 500 } },
  tasks: { title: { max: 120, required: true }, assignee: { max: 40 }, due_date: { max: 10 }, status: { max: 10, options: ["예정", "진행중", "완료"] }, note: { max: 500 } },
  consultations: { student_name: { max: 40, required: true }, student_no: { max: 20 }, type: { max: 10, options: ["휴학", "복학", "성적", "장학", "수강", "해외교류", "기타"] }, content: { max: 1500 }, status: { max: 10, options: ["접수", "처리중", "완료"] }, handler: { max: 40 } },
  documents: { title: { max: 120, required: true }, category: { max: 20, options: ["규정", "서식", "장학제도", "안내", "기타"] }, description: { max: 500 }, url: { max: 500 } },
  staff: { name: { max: 40, required: true }, dept: { max: 60 }, position: { max: 30 }, phone: { max: 30 }, duty: { max: 200 } },
};

const app = new Hono<{ Bindings: Bindings }>().basePath("/api");

app.onError((err, c) => {
  console.error(describeError(err));
  return c.json({ error: "서버에서 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요" }, 500);
});

app.get("/health", c => c.json({ ok: true }));
mountNews(app);
mountNotices(app);

function parse(res: string, b: Record<string, unknown>) {
  const spec = RESOURCES[res];
  const out: Record<string, string> = {};
  for (const [k, f] of Object.entries(spec)) {
    let v = clean(b[k], f.max);
    if (f.options && v && !f.options.includes(v)) return { error: "선택할 수 없는 값이에요" };
    if (f.required && !v) return { error: "필수 항목을 모두 적어 주세요" };
    if (k.endsWith("_date") && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: "날짜 형식이 맞지 않아요" };
    if (k === "url" && v && !/^https?:\/\//i.test(v)) return { error: "링크는 http:// 또는 https://로 시작해야 해요" };
    out[k] = v;
  }
  return { out };
}

app.get("/:res", async c => {
  const res = c.req.param("res");
  if (!RESOURCES[res]) return bad(c, "없는 항목이에요", 404);
  const { results } = await c.env.DB.prepare(`SELECT * FROM ${res} ORDER BY id DESC LIMIT 2000`).all();
  return c.json({ rows: results });
});

app.post("/:res", async c => {
  const res = c.req.param("res");
  if (!RESOURCES[res]) return bad(c, "없는 항목이에요", 404);
  const p = parse(res, (await c.req.json().catch(() => ({}))) as Record<string, unknown>);
  if (!p.out) return bad(c, p.error!);
  const keys = Object.keys(p.out);
  const r = await c.env.DB.prepare(`INSERT INTO ${res} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`).bind(...Object.values(p.out)).run();
  return c.json({ id: r.meta.last_row_id }, 201);
});

app.put("/:res/:id", async c => {
  const res = c.req.param("res");
  if (!RESOURCES[res]) return bad(c, "없는 항목이에요", 404);
  const p = parse(res, (await c.req.json().catch(() => ({}))) as Record<string, unknown>);
  if (!p.out) return bad(c, p.error!);
  const keys = Object.keys(p.out);
  const r = await c.env.DB.prepare(`UPDATE ${res} SET ${keys.map(k => `${k}=?`).join(",")} WHERE id=?`).bind(...Object.values(p.out), Number(c.req.param("id"))).run();
  if (!r.meta.changes) return bad(c, "이미 지워진 항목이에요", 404);
  return c.json({ ok: true });
});

app.delete("/:res/:id", async c => {
  const res = c.req.param("res");
  if (!RESOURCES[res]) return bad(c, "없는 항목이에요", 404);
  await c.env.DB.prepare(`DELETE FROM ${res} WHERE id=?`).bind(Number(c.req.param("id"))).run();
  return c.json({ ok: true });
});

app.all("*", c => c.json({ error: "not found" }, 404));

export default app;
