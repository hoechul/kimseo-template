export type Season = { key: "xmas" | "seol" | "chuseok"; greeting: string; icons: string[]; tint: string; accent: string };

const SEASONS: (Season & { date: string })[] = [
  { key: "xmas", date: "2026-12-25", greeting: "메리 크리스마스! 따뜻한 연말 보내세요", icons: ["❄", "❅", "❆", "🎄"], tint: "#eaf3fb", accent: "#0f6b4a" },
  { key: "seol", date: "2027-02-06", greeting: "새해 복 많이 받으세요", icons: ["🧧", "🏮", "🌸"], tint: "#fff3ea", accent: "#b3162b" },
  { key: "chuseok", date: "2027-09-15", greeting: "풍성한 한가위 보내세요", icons: ["🌕", "🍂", "🌾"], tint: "#fff6e3", accent: "#a65a00" },
  { key: "chuseok", date: "2026-09-25", greeting: "풍성한 한가위 보내세요", icons: ["🌕", "🍂", "🌾"], tint: "#fff6e3", accent: "#a65a00" },
];

const DAYS = 7;

export function currentSeason(now = new Date()): Season | null {
  const forced = new URLSearchParams(location.search).get("theme");
  if (forced) return SEASONS.find(s => s.key === forced) ?? null;
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return SEASONS.find(s => {
    const [y, m, d] = s.date.split("-").map(Number);
    const diff = (t - new Date(y, m - 1, d).getTime()) / 864e5;
    return diff >= 0 && diff <= DAYS;
  }) ?? null;
}
