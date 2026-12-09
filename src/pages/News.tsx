import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { fmtDate } from "../lib/api";

type Item = { id: number; title: string; excerpt: string; url: string; image: string; category: string; published_at: string };
type Data = { rows: Item[]; synced_at: number | null; next_at: number; stale: boolean };

const stamp = (ms: number) => {
  const k = new Date(ms + 9 * 3600e3);
  return `${k.getUTCFullYear()}년 ${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일 ${String(k.getUTCHours()).padStart(2, "0")}:${String(k.getUTCMinutes()).padStart(2, "0")}`;
};
const clean = (t: string) => t.replace(/\[원광대학교\]\s*$/, "").trim();

export default function News() {
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("전체");

  useEffect(() => {
    fetch("/api/news").then(r => r.json().then(j => (r.ok ? setD(j) : setError(j.error ?? "소식을 불러오지 못했어요")))).catch(() => setError("네트워크에 연결되지 않았어요. 연결을 확인하고 다시 시도해 주세요"));
  }, []);

  const cats = useMemo(() => ["전체", ...Array.from(new Set(d?.rows.map(r => r.category)))], [d]);
  const shown = (d?.rows ?? []).filter(r => (cat === "전체" || r.category === cat) && (!q || r.title.includes(q) || r.excerpt.includes(q)));

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">원광소식</h1>
      <p className="mt-1 text-[15px] text-mute">원광대학교 홈페이지 원광뉴스 중 2026년 12월 소식을 모았어요. 제목을 누르면 원문이 열려요.</p>
      {d && (
        <p className="mt-2 text-sm text-mute">
          {d.synced_at ? `마지막 갱신 ${stamp(d.synced_at)}` : "아직 갱신 전이에요"} · 매주 월요일 오전 10시 이후 처음 열 때 새 소식을 가져와요 · 총 {d.rows.length}건
        </p>
      )}
      {d?.stale && <p role="alert" className="mt-3 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">홈페이지에서 새 소식을 가져오지 못해 지난번 내용을 보여 드려요. 잠시 뒤 다시 열어 주세요.</p>}
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-crimson">{error}</p>}

      <div className="mb-4 mt-6 flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input aria-label="검색" value={q} onChange={e => setQ(e.target.value)} placeholder="제목·내용 검색" className="w-full rounded-md border border-line bg-white py-2 pl-9 pr-3 text-[15px]" />
        </div>
        <select aria-label="구분 필터" value={cat} onChange={e => setCat(e.target.value)} className="rounded-md border border-line bg-white px-3 py-2 text-[15px]">
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {!d && !error && <p className="py-12 text-center text-mute">홈페이지에서 소식을 가져오는 중이에요</p>}
      {d && shown.length === 0 && <p className="rounded-lg border border-dashed border-line bg-white py-12 text-center text-mute">{d.rows.length === 0 ? "가져온 소식이 없어요." : "조건에 맞는 소식이 없어요."}</p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {shown.map(r => (
          <li key={r.id} className="overflow-hidden rounded-lg border border-line bg-white">
            <a href={r.url} target="_blank" rel="noreferrer" className="block hover:bg-paper">
              {r.image && <img src={r.image} alt="" loading="lazy" className="aspect-[900/482] w-full bg-paper object-cover" />}
              <div className="p-4">
                <div className="flex items-center gap-2 text-xs text-mute">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">{r.category}</span>
                  <span>{fmtDate(r.published_at.slice(0, 10))}</span>
                </div>
                <h2 className="mt-2 font-semibold leading-snug">{clean(r.title)} <ExternalLink size={13} aria-hidden className="inline text-mute" /></h2>
                <p className="mt-1 line-clamp-3 text-sm text-mute">{r.excerpt}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
