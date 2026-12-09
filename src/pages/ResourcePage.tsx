import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { type Row, create, fmtDate, list, remove, update } from "../lib/api";
import type { FieldDef, ResourceDef } from "../lib/config";

const pill: Record<string, string> = {
  예정: "bg-slate-100 text-slate-700", 진행중: "bg-blue-100 text-blue-800", 완료: "bg-emerald-100 text-emerald-800",
  접수: "bg-amber-100 text-amber-800", 처리중: "bg-blue-100 text-blue-800",
};

export function Pill({ v }: { v: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pill[v] ?? "bg-slate-100 text-slate-700"}`}>{v}</span>;
}

function Input({ f, value, onChange }: { f: FieldDef; value: string; onChange: (v: string) => void }) {
  const cls = "w-full rounded-md border border-line bg-white px-3 py-2 text-[15px]";
  const id = `f-${f.name}`;
  if (f.type === "select") return <select id={id} className={cls} value={value} onChange={e => onChange(e.target.value)}>{f.options!.map(o => <option key={o}>{o}</option>)}</select>;
  if (f.type === "textarea") return <textarea id={id} className={`${cls} min-h-24`} value={value} onChange={e => onChange(e.target.value)} />;
  return <input id={id} className={cls} type={f.type === "date" ? "date" : f.type === "url" ? "url" : "text"} value={value} placeholder={f.placeholder} required={f.required} onChange={e => onChange(e.target.value)} />;
}

function FormDialog({ def, row, onClose, onSaved }: { def: ResourceDef; row: Row | null; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState<Record<string, string>>(() =>
    Object.fromEntries(def.fields.map(f => [f.name, row?.[f.name] ?? (f.type === "select" ? f.options![0] : "")])),
  );
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      if (row?.id) await update(def.key, row.id, v); else await create(def.key, v);
      onSaved();
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={row ? "수정" : def.addLabel}>
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-white p-5 sm:rounded-xl sm:p-6">
        <h2 className="mb-4 text-lg font-bold">{row ? `${def.title} 수정` : def.addLabel}</h2>
        <div className="space-y-4">
          {def.fields.map(f => (
            <div key={f.name}>
              <label htmlFor={`f-${f.name}`} className="mb-1 block text-sm font-medium">{f.label}{f.required && <span className="text-crimson"> *</span>}</label>
              <Input f={f} value={v[f.name]} onChange={x => setV(s => ({ ...s, [f.name]: x }))} />
            </div>
          ))}
        </div>
        {err && <p role="alert" className="mt-4 text-sm text-crimson">{err}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-line px-4 py-2 text-sm hover:bg-paper">취소</button>
          <button disabled={busy} className="rounded-md bg-navy px-5 py-2 text-sm font-semibold text-white hover:bg-navy-2 disabled:opacity-60">{busy ? "저장하는 중" : "저장"}</button>
        </div>
      </form>
    </div>
  );
}

export default function ResourcePage({ def, top }: { def: ResourceDef; top?: (rows: Row[], pick: (r: Row) => void) => ReactNode }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("전체");
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const load = useCallback(() => {
    list(def.key).then(r => { setRows(r); setError(""); }).catch(e => setError(e.message));
  }, [def.key]);
  useEffect(() => { setRows(null); setQ(""); setFlt("전체"); load(); }, [load]);

  const fdef = def.filter ? def.fields.find(f => f.name === def.filter) : undefined;
  const shown = useMemo(() => {
    if (!rows) return [];
    const sorted = def.key === "events" ? [...rows].sort((a, b) => a.start_date.localeCompare(b.start_date)) : rows;
    return sorted.filter(r => (flt === "전체" || r[def.filter!] === flt) && (!q || def.searchIn.some(k => String(r[k] ?? "").includes(q))));
  }, [rows, q, flt, def]);

  async function del(r: Row) {
    if (!confirm(`'${r[def.titleField]}' 항목을 삭제할까요? 삭제하면 되돌릴 수 없어요.`)) return;
    try { await remove(def.key, r.id); load(); } catch (e) { setError((e as Error).message); }
  }

  const metaText = (r: Row, k: string) => {
    if (!r[k]) return null;
    if (k === "start_date") return fmtDate(r.start_date) + (r.end_date ? ` ~ ${fmtDate(r.end_date)}` : "");
    if (k === "end_date") return null;
    if (k === "due_date") return `마감 ${fmtDate(r[k])}`;
    if (k === "handler") return `담당 ${r[k]}`;
    if (k === "assignee") return `담당 ${r[k]}`;
    if (k === "student_no") return `학번 ${r[k]}`;
    return r[k];
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{def.title}</h1>
          <p className="mt-1 text-[15px] text-mute">{def.desc}</p>
        </div>
        <button onClick={() => setEditing("new")} className="inline-flex items-center gap-1.5 rounded-md bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-2"><Plus size={16} aria-hidden /> {def.addLabel}</button>
      </div>

      {rows && top?.(rows, r => setEditing(r))}

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input aria-label="검색" value={q} onChange={e => setQ(e.target.value)} placeholder="검색" className="w-full rounded-md border border-line bg-white py-2 pl-9 pr-3 text-[15px]" />
        </div>
        {fdef && (
          <select aria-label={`${fdef.label} 필터`} value={flt} onChange={e => setFlt(e.target.value)} className="rounded-md border border-line bg-white px-3 py-2 text-[15px]">
            <option>전체</option>
            {fdef.options!.map(o => <option key={o}>{o}</option>)}
          </select>
        )}
      </div>

      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-crimson">{error}</p>}
      {!rows && !error && <p className="py-12 text-center text-mute">불러오는 중이에요</p>}
      {rows && shown.length === 0 && (
        <p className="rounded-lg border border-dashed border-line bg-white py-12 text-center text-mute">{rows.length === 0 ? def.empty : "조건에 맞는 항목이 없어요."}</p>
      )}

      <ul className="space-y-2">
        {shown.map(r => (
          <li key={r.id} className="flex items-start gap-3 rounded-lg border border-line bg-white p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{r[def.titleField]}</span>
                {def.badges.map(b => r[b] && <Pill key={b} v={r[b]} />)}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-mute">
                {def.meta.map(k => { const t = metaText(r, k); return t && <span key={k} className={k === "content" || k === "note" || k === "description" ? "w-full whitespace-pre-line" : ""}>{t}</span>; })}
              </div>
              {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-2 underline">원문 열기 <ExternalLink size={13} aria-hidden /></a>}
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => setEditing(r)} aria-label={`${r[def.titleField]} 수정`} className="rounded-md p-2 text-mute hover:bg-paper"><Pencil size={16} /></button>
              <button onClick={() => del(r)} aria-label={`${r[def.titleField]} 삭제`} className="rounded-md p-2 text-crimson hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>

      {editing && <FormDialog def={def} row={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}
