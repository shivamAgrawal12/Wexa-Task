import { Link } from "react-router-dom";
import type { PackageSummary } from "../api/client";

function formatDownloads(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export function PackageCard({ pkg }: { pkg: PackageSummary }) {
  return (
    <Link
      to={`/packages/${encodeURIComponent(pkg.name)}`}
      className="panel p-4 flex flex-col gap-2 hover:border-moss/40 transition-colors group"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-sm text-moss-bright group-hover:text-moss-bright">{pkg.name}</p>
        {pkg.vulnerabilityCount > 0 && (
          <span className="badge badge-severity-high shrink-0">
            {pkg.vulnerabilityCount} CVE{pkg.vulnerabilityCount > 1 ? "s" : ""}
          </span>
        )}
      </div>
      <p className="text-sm text-bone-dim leading-snug line-clamp-2">{pkg.description}</p>
      <div className="flex items-center gap-3 text-[11px] font-mono text-bone-faint mt-1">
        <span>v{pkg.latestVersion}</span>
        <span>&middot;</span>
        <span>{formatDownloads(pkg.weeklyDownloads)}/wk</span>
        <span>&middot;</span>
        <span>{pkg.license}</span>
      </div>
    </Link>
  );
}
