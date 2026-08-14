import { useEffect, useState } from "react";
import { api, ApiError, PackageSummary } from "../api/client";
import { PackageCard } from "../components/PackageCard";
import { LoadingState, EmptyState, ErrorState } from "../components/States";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<PackageSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const handle = setTimeout(async () => {
      setError(null);
      try {
        const res = await api.listPackages(query || undefined);
        if (!cancelled) setPackages(res.packages);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Something went wrong loading packages.");
          setPackages(null);
        }
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query]);

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <header className="mb-8">
        <p className="eyebrow mb-2">Package ecosystem</p>
        <h1 className="font-display text-3xl md:text-4xl text-bone">Explore the dependency graph</h1>
        <p className="text-bone-dim mt-2 max-w-xl">
          Every package below is a node in CognoDB. Open one to walk its transitive dependencies,
          see who could break it, and check what it's exposed to.
        </p>
      </header>

      <div className="mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or description..."
          className="input-field max-w-md"
          aria-label="Search packages"
        />
      </div>

      {error && <ErrorState message={error} onRetry={() => setQuery((q) => q)} />}
      {!error && packages === null && <LoadingState label="Loading packages" />}
      {!error && packages !== null && packages.length === 0 && (
        <EmptyState
          title="No packages match that search"
          hint="Try a shorter term, or clear the search to see the whole ecosystem."
        />
      )}
      {!error && packages !== null && packages.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.name} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
