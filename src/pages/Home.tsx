import { useEffect, useState } from "react";
import { Link } from "react-router";
import { type Row, fmtDate, list, today } from "../lib/api";
import { Pill } from "./ResourcePage";

export default function Home() {
  const [d, setD] = useState<{ events: Row[]; tasks: Row[]; consultations: Row[] } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([list("events"), list("tasks"), list("consultations")])
      .then(([events, tasks, consultations]) => setD({ events, tasks, consultations }))
      .catch(e => setError(e.message));
  }, []);

  const t = today();
  const week = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const upcoming = d?.events.filter(e => (e.end_date || e.start_date) >= t).sort((a, b) => a.start_date.localeCompare(b.start_date)).slice(0, 5) ?? [];
  const openTasks = d?.tasks.filter(x => x.status !== "완료").sort((a, b) => (a.due_date || "9").localeCompare(b.due_date || "9")).slice(0, 5) ?? [];
  const pending = d?.consultations.filter(c => c.status !== "완료").length ?? 0;
  const soon = d?.events.filter(e => e.start_date >= t && e.start_date <= week).length ?? 0;

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">업무 홈</h1>
      <p className="mt-1 text-[15px] text-mute">{fmtDate(t)} 기준으로 오늘 챙길 일을 모았어요.</p>
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-crimson">{error}</p>}

      <dl className="mt-6 grid grid-cols-1 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          ["처리할 업무", d ? `${d.tasks.filter(x => x.status !== "완료").length}건` : "-", "/tasks"],
          ["처리 중인 상담", d ? `${pending}건` : "-", "/consultations"],
          ["7일 안에 시작하는 일정", d ? `${soon}건` : "-", "/schedule"],
        ].map(([k, v, to]) => (
          <Link key={k} to={to} className="block px-5 py-4 hover:bg-paper">
            <dt className="text-sm text-mute">{k}</dt>
            <dd className="mt-1 text-3xl font-bold text-navy">{v}</dd>
          </Link>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 text-lg font-bold">다가오는 학사일정</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {d && upcoming.length === 0 && <li className="px-4 py-6 text-center text-sm text-mute">예정된 일정이 없어요. 학사일정에서 추가해 보세요.</li>}
            {upcoming.map(e => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="font-medium">{e.title}</span>
                <span className="shrink-0 text-sm text-mute">{fmtDate(e.start_date).slice(6)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold">마감이 가까운 업무</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {d && openTasks.length === 0 && <li className="px-4 py-6 text-center text-sm text-mute">처리할 업무가 없어요.</li>}
            {openTasks.map(x => (
              <li key={x.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0"><span className="font-medium">{x.title}</span>{x.assignee && <span className="ml-2 text-sm text-mute">{x.assignee}</span>}</span>
                <span className="flex shrink-0 items-center gap-2 text-sm text-mute">{x.due_date && fmtDate(x.due_date).slice(6)}<Pill v={x.status} /></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
