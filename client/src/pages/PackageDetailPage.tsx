import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  api,
  ApiError,
  PackageDetail,
  DependencySubgraph,
  TransitiveNode,
} from "../api/client";
import { LoadingState, ErrorState, EmptyState } from "../components/States";
import { SeverityBadge } from "../components/SeverityBadge";
import { GraphView } from "../components/GraphView";

type TabKey = "graph" | "dependencies" | "dependents";

export function PackageDetailPage() {
  const { name = "" } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState<PackageDetail | null>(null);
  const [graph, setGraph] = useState<DependencySubgraph | null>(null);
  const [transitiveDeps, setTransitiveDeps] = useState<TransitiveNode[] | null>(null);
  const [transitiveDependents, setTransitiveDependents] = useState<TransitiveNode[] | null>(null);
  const [tab, setTab] = useState<TabKey>("graph");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);
    setGraph(null);
    setTransitiveDeps(null);
    setTransitiveDependents(null);

    (async () => {
      try {
        const [d, g] = await Promise.all([api.getPackage(name), api.getGraph(name, 4)]);
        if (cancelled) return;
        setDetail(d);
        setGraph(g);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load this package.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [name]);

  useEffect(() => {
    if (tab === "dependencies" && !transitiveDeps) {
      api.getTransitiveDependencies(name).then((r) => setTransitiveDeps(r.nodes)).catch(() => {});
    }
    if (tab === "dependents" && !transitiveDependents) {
      api.getTransitiveDependents(name).then((r) => setTransitiveDependents(r.nodes)).catch(() => {});
    }
  }, [tab, name, transitiveDeps, transitiveDependents]);

  if (loading) return <LoadingState label={`Loading ${name}`} />;
  if (error) return <ErrorState message={error} onRetry={() => navigate(0)} />;
  if (!detail) return null;

  const { package: pkg, maintainers, vulnerabilities, dependsOn, dependents } = detail;

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Link to="/" className="text-xs font-mono text-bone-faint hover:text-moss-bright">
        &larr; back to explore
      </Link>

      <header className="mt-4 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-mono text-2xl text-bone">{pkg.name}</h1>
            <span className="text-bone-faint text-sm">v{pkg.latestVersion}</span>
            {vulnerabilities.length > 0 && (
              <span className="badge badge-severity-high">
                {vulnerabilities.length} known vulnerabilit{vulnerabilities.length > 1 ? "ies" : "y"}
              </span>
            )}
          </div>
          <p className="text-bone-dim mt-2 max-w-xl">{pkg.description}</p>
          <div className="flex items-center gap-3 text-[11px] font-mono text-bone-faint mt-3">
            <span>{pkg.license}</span>
            <span>&middot;</span>
            <span>{pkg.ecosystem}</span>
            <span>&middot;</span>
            <span>{pkg.weeklyDownloads.toLocaleString()} downloads/wk</span>
          </div>
        </div>
        {maintainers.length > 0 && (
          <div className="panel px-4 py-3">
            <p className="eyebrow mb-1">Maintained by</p>
            {maintainers.map((m) => (
              <Link
                key={m.username}
                to={`/maintainers/${encodeURIComponent(m.username)}`}
                className="block text-sm text-moss-bright hover:underline"
              >
                {m.name}
              </Link>
            ))}
          </div>
        )}
      </header>

      {vulnerabilities.length > 0 && (
        <div className="mb-6 space-y-2">
          {vulnerabilities.map((v) => (
            <div key={v.cveId} className="panel p-4 border-rust/30">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <SeverityBadge severity={v.severity} />
                <Link
                  to={`/vulnerabilities`}
                  className="font-mono text-xs text-rust-bright hover:underline"
                >
                  {v.cveId}
                </Link>
              </div>
              <p className="text-sm text-bone font-medium">{v.title}</p>
              <p className="text-sm text-bone-dim mt-1">{v.description}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1 mb-4 border-b border-bone/10">
        {(["graph", "dependencies", "dependents"] as TabKey[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t
                ? "border-moss text-moss-bright"
                : "border-transparent text-bone-dim hover:text-bone"
            }`}
          >
            {t === "graph" && "Dependency graph"}
            {t === "dependencies" && `Depends on transitively (${dependsOn.length} direct)`}
            {t === "dependents" && `Depended on by transitively (${dependents.length} direct)`}
          </button>
        ))}
      </div>

      {tab === "graph" && (
        <div className="panel p-4">
          {graph && graph.nodes.length > 1 ? (
            <>
              <GraphView
                nodes={graph.nodes}
                edges={graph.edges}
                rootId={pkg.name}
                onSelect={(target) => navigate(`/packages/${encodeURIComponent(target)}`)}
              />
              <div className="flex items-center gap-4 mt-3 text-[11px] font-mono text-bone-faint flex-wrap">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-moss" /> root package
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rust" /> has known vulnerability
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-ink-lighter border border-moss" /> dependency
                </span>
                <span>Click a node to open it &middot; hover to trace connections</span>
              </div>
            </>
          ) : (
            <EmptyState title="No dependencies" hint={`${pkg.name} has no direct or transitive dependencies.`} />
          )}
        </div>
      )}

      {tab === "dependencies" && (
        <TransitiveList nodes={transitiveDeps} emptyLabel="This package has no transitive dependencies." />
      )}
      {tab === "dependents" && (
        <TransitiveList
          nodes={transitiveDependents}
          emptyLabel="Nothing in the ecosystem depends on this package."
        />
      )}
    </div>
  );
}

function TransitiveList({
  nodes,
  emptyLabel,
}: {
  nodes: TransitiveNode[] | null;
  emptyLabel: string;
}) {
  if (nodes === null) return <LoadingState label="Walking the graph" />;
  if (nodes.length === 0) return <EmptyState title="Nothing here" hint={emptyLabel} />;

  const byDepth = new Map<number, TransitiveNode[]>();
  nodes.forEach((n) => {
    const list = byDepth.get(n.depth) ?? [];
    list.push(n);
    byDepth.set(n.depth, list);
  });

  return (
    <div className="space-y-5">
      {Array.from(byDepth.entries()).map(([depth, group]) => (
        <div key={depth}>
          <p className="eyebrow mb-2">
            {depth} hop{depth > 1 ? "s" : ""} away
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {group.map((n) => (
              <Link
                key={n.name}
                to={`/packages/${encodeURIComponent(n.name)}`}
                className="panel px-3 py-2 flex items-center justify-between gap-2 hover:border-moss/40 transition-colors"
              >
                <span className="font-mono text-sm text-bone">{n.name}</span>
                {n.vulnerabilityCount > 0 && (
                  <span className="h-1.5 w-1.5 rounded-full bg-rust shrink-0" title="Has known vulnerability" />
                )}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
