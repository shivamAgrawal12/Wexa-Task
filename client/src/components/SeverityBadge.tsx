const CLASS_MAP: Record<string, string> = {
  CRITICAL: "badge-severity-critical",
  HIGH: "badge-severity-high",
  MEDIUM: "badge-severity-medium",
  LOW: "badge-severity-low",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return <span className={`badge ${CLASS_MAP[severity] ?? "badge-severity-low"}`}>{severity}</span>;
}
