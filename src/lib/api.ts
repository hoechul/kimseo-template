export type Row = Record<string, any> & { id: number };

async function call(path: string, init?: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { ...init, headers: { "content-type": "application/json" } });
  } catch {
    throw new Error("네트워크에 연결되지 않았어요. 연결을 확인하고 다시 시도해 주세요");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "처리하지 못했어요. 잠시 뒤 다시 시도해 주세요");
  return data;
}

export const list = (res: string) => call(`/${res}`).then(d => d.rows as Row[]);
export const create = (res: string, body: object) => call(`/${res}`, { method: "POST", body: JSON.stringify(body) });
export const update = (res: string, id: number, body: object) => call(`/${res}/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const remove = (res: string, id: number) => call(`/${res}/${id}`, { method: "DELETE" });

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const fmtDate = (s: string) => (s ? `${s.slice(0, 4)}년 ${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일` : "");
