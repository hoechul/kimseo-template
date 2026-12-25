import { useMemo } from "react";
import { currentSeason } from "../lib/season";

export function useSeason() {
  return useMemo(() => currentSeason(), []);
}

export function SeasonBanner() {
  const s = useSeason();
  if (!s) return null;
  return (
    <div className="mb-6 rounded-lg px-4 py-2.5 text-center text-sm font-semibold text-white" style={{ background: s.accent }}>
      {s.icons[s.icons.length - 1]} {s.greeting} {s.icons[0]}
    </div>
  );
}

export function SeasonFall() {
  const s = useSeason();
  const items = useMemo(
    () => Array.from({ length: 28 }, (_, i) => ({
      left: (i * 37) % 100,
      size: 12 + ((i * 7) % 16),
      dur: 9 + ((i * 5) % 9),
      delay: -((i * 13) % 17),
      drift: ((i * 11) % 60) - 30,
    })),
    [],
  );
  if (!s) return null;
  return (
    <div aria-hidden className="season-fall pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {items.map((p, i) => (
        <span
          key={i}
          className="season-item"
          style={{ left: `${p.left}%`, fontSize: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, ["--drift" as string]: `${p.drift}px`, color: s.key === "xmas" ? "#fff" : undefined, textShadow: s.key === "xmas" ? "0 0 3px #7aa6d6" : undefined }}
        >
          {s.icons[i % s.icons.length]}
        </span>
      ))}
    </div>
  );
}
