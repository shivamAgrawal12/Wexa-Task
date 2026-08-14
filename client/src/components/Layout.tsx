import { NavLink, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api/client";

const NAV_ITEMS = [
  { to: "/", label: "Explore", end: true },
  { to: "/vulnerabilities", label: "Vulnerabilities" },
  { to: "/maintainers", label: "Maintainers" },
  { to: "/path", label: "Path Finder" },
];

function RootMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <circle cx="13" cy="5" r="2.4" fill="#8AAE79" />
      <path d="M13 7.4V13M13 13L7 19M13 13L19 19M7 19V23M19 19V23" stroke="#8AAE79" strokeWidth="1.4" />
      <circle cx="7" cy="19" r="1.6" fill="#C97D3D" />
      <circle cx="19" cy="19" r="1.6" fill="#8AAE79" />
    </svg>
  );
}

function HealthIndicator() {
  const [status, setStatus] = useState<"checking" | "ok" | "down">("checking");

  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const res = await api.health();
        if (!cancelled) setStatus(res.ok ? "ok" : "down");
      } catch {
        if (!cancelled) setStatus("down");
      }
    }
    check();
    const interval = setInterval(check, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const color =
    status === "ok" ? "bg-moss" : status === "down" ? "bg-rust" : "bg-bone/30";
  const label =
    status === "ok" ? "CognoDB connected" : status === "down" ? "CognoDB unreachable" : "Checking...";

  return (
    <div className="flex items-center gap-2 text-xs text-bone-dim font-mono">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </div>
  );
}

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-bone/10 md:h-screen md:sticky md:top-0 flex md:flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2.5 mb-8">
            <RootMark />
            <div>
              <p className="font-display text-lg leading-none tracking-tight">DepGraph</p>
              <p className="text-[10px] font-mono text-bone-faint tracking-widest uppercase">
                on CognoDB
              </p>
            </div>
          </div>
          <nav className="flex md:flex-col gap-1 flex-wrap">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-moss/15 text-moss-bright"
                      : "text-bone-dim hover:text-bone hover:bg-bone/5"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="hidden md:block space-y-3">
          <HealthIndicator />
          <p className="text-[11px] text-bone-faint leading-relaxed">
            An open-source dependency &amp; vulnerability network, modeled as a graph.
          </p>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
