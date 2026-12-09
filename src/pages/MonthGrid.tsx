import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type Row, today } from "../lib/api";

const pad = (n: number) => String(n).padStart(2, "0");

export function MonthGrid({ rows, onPick }: { rows: Row[]; onPick: (r: Row) => void }) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const first = new Date(ym.y, ym.m, 1).getDay();
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const iso = (d: number) => `${ym.y}-${pad(ym.m + 1)}-${pad(d)}`;
  const on = (d: number) => rows.filter(r => r.start_date <= iso(d) && iso(d) <= (r.end_date || r.start_date));
  const move = (n: number) => setYm(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });

  return (
    <section className="mb-8 rounded-lg border border-line bg-white p-4 sm:p-5" aria-label="월간 달력">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold">{ym.y}년 {ym.m + 1}월</h2>
        <div className="flex gap-1">
          <button onClick={() => move(-1)} aria-label="이전 달" className="rounded-md border border-line p-1.5 hover:bg-paper"><ChevronLeft size={18} /></button>
          <button onClick={() => setYm({ y: now.getFullYear(), m: now.getMonth() })} className="rounded-md border border-line px-3 text-sm hover:bg-paper">오늘</button>
          <button onClick={() => move(1)} aria-label="다음 달" className="rounded-md border border-line p-1.5 hover:bg-paper"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-mute">
        {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => <div key={d} className={`py-1 ${i === 0 ? "text-crimson" : ""}`}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 border-l border-t border-line">
        {cells.map((d, i) => (
          <div key={i} className={`min-h-14 border-b border-r border-line p-1 sm:min-h-20 ${d && iso(d) === today() ? "bg-blue-50" : ""}`}>
            {d && (
              <>
                <div className={`text-xs ${i % 7 === 0 ? "text-crimson" : "text-mute"}`}>{d}</div>
                {on(d).slice(0, 2).map(r => (
                  <button key={r.id} onClick={() => onPick(r)} title={r.title} className="mt-0.5 block w-full truncate rounded-sm bg-navy px-1 text-left text-[11px] leading-5 text-white hover:bg-navy-2">{r.title.replace(/^예시: /, "")}</button>
                ))}
                {on(d).length > 2 && <div className="text-[11px] text-mute">+{on(d).length - 2}건</div>}
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
