import { useEffect, useState } from "react";
import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { SeasonBanner, SeasonFall, useSeason } from "./components/Seasonal";
import { CalendarDays, CheckSquare, FolderOpen, Home, Menu, MessageSquare, Newspaper, Receipt, Users, X } from "lucide-react";

const nav = [
  { to: "/", label: "업무 홈", icon: Home, end: true },
  { group: "학사행정" },
  { to: "/news", label: "원광소식", icon: Newspaper },
  { to: "/notices", label: "결산공고", icon: Receipt },
  { to: "/schedule", label: "학사일정", icon: CalendarDays },
  { to: "/tasks", label: "업무·할일", icon: CheckSquare },
  { to: "/consultations", label: "학생·민원 상담", icon: MessageSquare },
  { to: "/documents", label: "규정·서식 자료실", icon: FolderOpen },
  { group: "교직원" },
  { to: "/staff", label: "교직원 명단", icon: Users },
] as const;

function Nav({ onGo }: { onGo?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5 px-3 pb-6" aria-label="주 메뉴">
      {nav.map((n, i) =>
        "group" in n ? (
          <div key={i} className="px-3 pb-1 pt-5 text-xs font-semibold text-white/55">{n.group}</div>
        ) : (
          <NavLink
            key={n.to} to={n.to} end={"end" in n} onClick={onGo}
            className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] transition-colors ${isActive ? "bg-white text-navy font-semibold" : "text-white/85 hover:bg-white/10"}`}
          >
            <n.icon size={18} aria-hidden /> {n.label}
          </NavLink>
        ),
      )}
    </nav>
  );
}

function Brand() {
  return (
    <div className="px-5 pb-2 pt-6">
      <img src="/logo.png" alt="원광대학교" width={166} height={43} className="h-10 w-auto" />
      <div className="mt-3 text-sm font-semibold tracking-tight text-white/90">학사행정 업무</div>
    </div>
  );
}

export default function App() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const season = useSeason();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]" style={season ? { background: season.tint } : undefined}>
      <SeasonFall />
      <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-navy lg:block">
        <Brand />
        <Nav />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy px-4 py-3 lg:hidden">
        <img src="/logo.png" alt="원광대학교" width={166} height={43} className="h-8 w-auto" />
        <button onClick={() => setOpen(true)} aria-label="메뉴 열기" className="rounded-md p-2 text-white hover:bg-white/10"><Menu size={22} /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="메뉴">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-navy">
            <button onClick={() => setOpen(false)} aria-label="메뉴 닫기" className="absolute right-3 top-3 rounded-md p-2 text-white hover:bg-white/10"><X size={20} /></button>
            <Brand />
            <Nav onGo={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
        <SeasonBanner />
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}
