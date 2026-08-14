import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError, MaintainerDetail } from "../api/client";
import { LoadingState, ErrorState } from "../components/States";

export function MaintainerDetailPage() {
  const { username = "" } = useParams();
  const [detail, setDetail] = useState<MaintainerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDetail(null);
    setError(null);
    api
      .getMaintainer(username)
      .then(setDetail)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load this maintainer."));
  }, [username]);

  if (error) return <ErrorState message={error} />;
  if (!detail) return <LoadingState label="Loading maintainer" />;

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <Link to="/maintainers" className="text-xs font-mono text-bone-faint hover:text-moss-bright">
        &larr; back to maintainers
      </Link>
      <header className="mt-4 mb-8">
        <h1 className="font-display text-3xl text-bone">{detail.maintainer.name}</h1>
        <p className="font-mono text-sm text-bone-faint mt-1">
          @{detail.maintainer.username} &middot; {detail.maintainer.email}
        </p>
      </header>

      <p className="eyebrow mb-3">Packages owned</p>
      <div className="space-y-2">
        {detail.packages.map((p) => (
          <Link
            key={p.name}
            to={`/packages/${encodeURIComponent(p.name)}`}
            className="panel p-4 flex items-center justify-between gap-3 hover:border-moss/40 transition-colors"
          >
            <span className="font-mono text-sm text-bone">{p.name}</span>
            <div className="flex items-center gap-3 text-[11px] font-mono text-bone-faint">
              {p.vulnerabilityCount > 0 && (
                <span className="text-rust-bright">{p.vulnerabilityCount} CVE</span>
              )}
              <span>{p.downstreamCount} downstream</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
