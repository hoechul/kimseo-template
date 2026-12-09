import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { fmtDate } from "../lib/api";

type Item = { id: number; title: string; excerpt: string; url: string; published_at: string };
type Data = { rows: Item[]; synced_at: number | null; stale: boolean; latest: { title: string; url: string; date: string } | null };

const stamp = (ms: number) => {
  const k = new Date(ms + 9 * 3600e3);
  return `${k.getUTCFullYear()}년 ${k.getUTCMonth() + 1}월 ${k.getUTCDate()}일 ${String(k.getUTCHours()).padStart(2, "0")}:${String(k.getUTCMinutes()).padStart(2, "0")}`;
};

export default function Notices() {
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/notices").then(r => r.json().then(j => (r.ok ? setD(j) : setError(j.error ?? "공고를 불러오지 못했어요")))).catch(() => setError("네트워크에 연결되지 않았어요. 연결을 확인하고 다시 시도해 주세요"));
  }, []);

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">결산공고</h1>
      <p className="mt-1 text-[15px] text-mute">원광대학교 홈페이지 예·결산 공고 중 2026년 12월에 올라온 공고를 모았어요.</p>
      {d && (
        <p className="mt-2 text-sm text-mute">
          {d.synced_at ? `마지막 갱신 ${stamp(d.synced_at)}` : "아직 갱신 전이에요"} · 매주 월요일 오전 10시 이후 처음 열 때 새 공고를 가져와요 · 총 {d.rows.length}건
        </p>
      )}
      {d?.stale && <p role="alert" className="mt-3 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900">홈페이지에서 새 공고를 가져오지 못해 지난번 내용을 보여 드려요. 잠시 뒤 다시 열어 주세요.</p>}
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-crimson">{error}</p>}
      {!d && !error && <p className="py-12 text-center text-mute">홈페이지에서 공고를 가져오는 중이에요</p>}

      {d && d.rows.length === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-white px-5 py-10 text-center">
          <p className="font-medium">2026년 12월에 올라온 공고가 아직 없어요.</p>
          <p className="mt-1 text-sm text-mute">새 공고가 올라오면 다음 월요일 오전 10시 이후에 이곳에 나타나요.</p>
          {d.latest && (
            <p className="mt-4 text-sm text-mute">
              가장 최근 공고: <a href={d.latest.url} target="_blank" rel="noreferrer" className="font-medium text-navy-2 underline">{d.latest.title}</a> ({fmtDate(d.latest.date.slice(0, 10))})
            </p>
          )}
        </div>
      )}

      <ul className="mt-6 space-y-2">
        {d?.rows.map(r => (
          <li key={r.id}>
            <a href={r.url} target="_blank" rel="noreferrer" className="block rounded-lg border border-line bg-white p-4 hover:bg-paper">
              <div className="font-semibold">{r.title} <ExternalLink size={13} aria-hidden className="inline text-mute" /></div>
              <div className="mt-0.5 text-sm text-mute">{fmtDate(r.published_at.slice(0, 10))}</div>
              {r.excerpt && <p className="mt-1 line-clamp-2 text-sm text-mute">{r.excerpt}</p>}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
