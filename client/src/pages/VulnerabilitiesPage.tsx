import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, VulnerabilityWithReach, VulnerabilityExposure } from "../api/client";
import { LoadingState, EmptyState, ErrorState } from "../components/States";
import { SeverityBadge } from "../components/SeverityBadge";

export function VulnerabilitiesPage() {
  const [list, setList] = useState<VulnerabilityWithReach[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [exposure, setExposure] = useState<VulnerabilityExposure | null>(null);
  const [exposureError, setExposureError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listVulnerabilities()
      .then((r) => setList(r.vulnerabilities))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load vulnerabilities."));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setExposure(null);
    setExposureError(null);
    api
      .getVulnerabilityExposure(selected)
      .then(setExposure)
      .catch((err) => setExposureError(err instanceof ApiError ? err.message : "Could not load exposure."));
  }, [selected]);

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <header className="mb-8">
        <p className="eyebrow mb-2">Supply-chain risk</p>
        <h1 className="font-display text-3xl md:text-4xl text-bone">Known vulnerabilities</h1>
        <p className="text-bone-dim mt-2 max-w-xl">
          Each vulnerability sits on one package, but its blast radius is everything that
          transitively depends on it — a single traversal, computed by CognoDB.
        </p>
      </header>

      {error && <ErrorState message={error} />}
      {!error && list === null && <LoadingState label="Loading vulnerabilities" />}
      {!error && list !== null && list.length === 0 && (
        <EmptyState title="No known vulnerabilities" hint="The seeded ecosystem is clean." />
      )}

      {!error && list && list.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            {list.map((v) => (
              <button
                key={v.cveId}
                onClick={() => setSelected(v.cveId)}
                className={`panel w-full text-left p-4 transition-colors ${
                  selected === v.cveId ? "border-rust/50" : "hover:border-bone/25"
                }`}
              >
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <SeverityBadge severity={v.severity} />
                  <span className="font-mono text-xs text-bone-faint">{v.cveId}</span>
                </div>
                <p className="text-sm text-bone font-medium">{v.title}</p>
                <div className="flex items-center gap-3 text-[11px] font-mono text-bone-faint mt-2">
                  <span>in {v.affectsDirectly}</span>
                  <span>&middot;</span>
                  <span className="text-rust-bright">{v.blastRadius} packages exposed</span>
                </div>
              </button>
            ))}
          </div>

          <div className="panel p-5 md:sticky md:top-6 h-fit">
            {!selected && (
              <EmptyState
                title="Select a vulnerability"
                hint="Pick one on the left to see every package it exposes, at any depth."
              />
            )}
            {selected && exposureError && <ErrorState message={exposureError} />}
            {selected && !exposureError && !exposure && <LoadingState label="Tracing exposure" />}
            {exposure && (
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <SeverityBadge severity={exposure.vulnerability.severity} />
                  <span className="font-mono text-xs text-bone-faint">{exposure.vulnerability.cveId}</span>
                </div>
                <p className="font-display text-lg text-bone mb-1">{exposure.vulnerability.title}</p>
                <p className="text-sm text-bone-dim mb-4">{exposure.vulnerability.description}</p>
                <p className="eyebrow mb-2">
                  Exposed packages ({exposure.exposedPackages.length})
                </p>
                <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                  {exposure.exposedPackages
                    .sort((a, b) => a.depth - b.depth)
                    .map((p) => (
                      <Link
                        key={p.name}
                        to={`/packages/${encodeURIComponent(p.name)}`}
                        className="flex items-center justify-between text-sm px-3 py-1.5 rounded-md hover:bg-bone/5 transition-colors"
                      >
                        <span className="font-mono text-bone">{p.name}</span>
                        <span className="text-[11px] text-bone-faint font-mono">
                          {p.depth === 0 ? "vulnerable directly" : `${p.depth} hop${p.depth > 1 ? "s" : ""} away`}
                        </span>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
