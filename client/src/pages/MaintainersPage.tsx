import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, MaintainerInfluence } from "../api/client";
import { LoadingState, EmptyState, ErrorState } from "../components/States";

export function MaintainersPage() {
  const [maintainers, setMaintainers] = useState<MaintainerInfluence[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listMaintainers()
      .then((r) => setMaintainers(r.maintainers))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load maintainers."));
  }, []);

  const maxReach = maintainers?.reduce((m, x) => Math.max(m, x.downstreamReach), 1) ?? 1;

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <header className="mb-8">
        <p className="eyebrow mb-2">Trust concentration</p>
        <h1 className="font-display text-3xl md:text-4xl text-bone">Maintainer influence</h1>
        <p className="text-bone-dim mt-2 max-w-xl">
          If a maintainer's account were compromised, everything that transitively depends on any
          package they own is at risk. Ranked by that downstream reach.
        </p>
      </header>

      {error && <ErrorState message={error} />}
      {!error && maintainers === null && <LoadingState label="Computing influence" />}
      {!error && maintainers !== null && maintainers.length === 0 && (
        <EmptyState title="No maintainers found" />
      )}

      {!error && maintainers && maintainers.length > 0 && (
        <div className="space-y-2">
          {maintainers.map((m, i) => (
            <Link
              key={m.username}
              to={`/maintainers/${encodeURIComponent(m.username)}`}
              className="panel p-4 flex items-center gap-4 hover:border-moss/40 transition-colors"
            >
              <span className="font-mono text-sm text-bone-faint w-6 shrink-0">#{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="font-display text-base text-bone">{m.name}</p>
                  <span className="font-mono text-xs text-bone-faint">@{m.username}</span>
                </div>
                <p className="text-xs text-bone-faint mt-0.5">
                  Maintains {m.ownedPackages.length} package{m.ownedPackages.length !== 1 ? "s" : ""}:{" "}
                  {m.ownedPackages.slice(0, 4).join(", ")}
                  {m.ownedPackages.length > 4 ? ", ..." : ""}
                </p>
                <div className="h-1.5 rounded-full bg-bone/10 mt-2 overflow-hidden">
                  <div
                    className="h-full bg-moss rounded-full"
                    style={{ width: `${Math.max(4, (m.downstreamReach / maxReach) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-lg text-moss-bright">{m.downstreamReach}</p>
                <p className="text-[10px] text-bone-faint uppercase tracking-wide">reach</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
