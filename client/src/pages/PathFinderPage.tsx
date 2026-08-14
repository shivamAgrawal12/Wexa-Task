import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, ShortestPathResult } from "../api/client";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

export function PathFinderPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState<ShortestPathResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setSubmitted(true);
    try {
      const res = await api.getShortestPath(from.trim(), to.trim());
      setResult(res.path);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not find a path.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto">
      <header className="mb-8">
        <p className="eyebrow mb-2">Shortest path</p>
        <h1 className="font-display text-3xl md:text-4xl text-bone">How is A connected to B?</h1>
        <p className="text-bone-dim mt-2 max-w-xl">
          Finds the shortest chain of dependency relationships between two packages, in either
          direction — CognoDB's native <span className="font-mono text-bone">shortestPath()</span>{" "}
          in a single traversal.
        </p>
      </header>

      <form onSubmit={onSubmit} className="panel p-5 flex flex-col sm:flex-row items-end gap-3 mb-8">
        <div className="flex-1 w-full">
          <label className="eyebrow block mb-1.5" htmlFor="from">
            From package
          </label>
          <input
            id="from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="e.g. shopfront-app"
            className="input-field font-mono"
          />
        </div>
        <div className="flex-1 w-full">
          <label className="eyebrow block mb-1.5" htmlFor="to">
            To package
          </label>
          <input
            id="to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="e.g. json-safe"
            className="input-field font-mono"
          />
        </div>
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={loading}>
          {loading ? "Tracing..." : "Find path"}
        </button>
      </form>

      {loading && <LoadingState label="Tracing shortest path" />}
      {!loading && error && <ErrorState message={error} />}
      {!loading && !error && submitted && !result && (
        <EmptyState title="No path found" hint="These two packages aren't connected in the dependency graph." />
      )}
      {!loading && result && (
        <div className="panel p-6">
          <p className="eyebrow mb-4">
            {result.hops} hop{result.hops !== 1 ? "s" : ""}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {result.names.map((n, i) => (
              <div key={n} className="flex items-center gap-2">
                <Link
                  to={`/packages/${encodeURIComponent(n)}`}
                  className="font-mono text-sm px-3 py-1.5 rounded-md bg-ink border border-moss/30 text-moss-bright hover:border-moss transition-colors"
                >
                  {n}
                </Link>
                {i < result.names.length - 1 && <span className="text-bone-faint">&rarr;</span>}
              </div>
            ))}
          </div>
        </div>
      )}
      {!loading && !submitted && (
        <EmptyState
          title="Enter two package names"
          hint="Try 'shopfront-app' to 'json-safe', or any two packages from the Explore page."
        />
      )}
    </div>
  );
}
