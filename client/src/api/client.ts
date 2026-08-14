const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`);
  } catch {
    throw new ApiError(
      "Could not reach the DepGraph API. Is the server running?",
      0
    );
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // ignore parse failure, use default message
    }
    throw new ApiError(message, res.status);
  }
  return res.json() as Promise<T>;
}

// ---- Types ----

export interface PackageSummary {
  name: string;
  description: string;
  ecosystem: string;
  license: string;
  weeklyDownloads: number;
  latestVersion: string;
  vulnerabilityCount: number;
}

export interface DependencyEdge {
  name: string;
  versionRange: string;
  type: "dependency" | "devDependency";
}

export interface Maintainer {
  username: string;
  name: string;
  email: string;
}

export interface Vulnerability {
  cveId: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  title: string;
  description: string;
  publishedAt: string;
}

export interface PackageDetail {
  package: PackageSummary;
  maintainers: Maintainer[];
  vulnerabilities: Vulnerability[];
  dependsOn: DependencyEdge[];
  dependents: DependencyEdge[];
}

export interface TransitiveNode extends PackageSummary {
  depth: number;
}

export interface GraphNode {
  id: string;
  vulnerabilityCount: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
}

export interface DependencySubgraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ShortestPathResult {
  names: string[];
  hops: number;
}

export interface VulnerabilityWithReach extends Vulnerability {
  affectsDirectly: string;
  blastRadius: number;
}

export interface VulnerabilityExposure {
  vulnerability: Vulnerability;
  vulnerablePackage: PackageSummary;
  exposedPackages: TransitiveNode[];
}

export interface MaintainerInfluence extends Maintainer {
  ownedPackages: string[];
  downstreamReach: number;
}

export interface MaintainerDetail {
  maintainer: Maintainer;
  packages: { name: string; downstreamCount: number; vulnerabilityCount: number }[];
}

// ---- Endpoints ----

export const api = {
  listPackages: (q?: string) =>
    request<{ packages: PackageSummary[] }>(`/packages${q ? `?q=${encodeURIComponent(q)}` : ""}`),

  getPackage: (name: string) => request<PackageDetail>(`/packages/${encodeURIComponent(name)}`),

  getTransitiveDependencies: (name: string, depth = 6) =>
    request<{ nodes: TransitiveNode[] }>(
      `/packages/${encodeURIComponent(name)}/dependencies?depth=${depth}`
    ),

  getTransitiveDependents: (name: string, depth = 6) =>
    request<{ nodes: TransitiveNode[] }>(
      `/packages/${encodeURIComponent(name)}/dependents?depth=${depth}`
    ),

  getGraph: (name: string, depth = 4) =>
    request<DependencySubgraph>(`/packages/${encodeURIComponent(name)}/graph?depth=${depth}`),

  getShortestPath: (from: string, to: string) =>
    request<{ path: ShortestPathResult }>(
      `/packages/path?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    ),

  listVulnerabilities: () => request<{ vulnerabilities: VulnerabilityWithReach[] }>(`/vulnerabilities`),

  getVulnerabilityExposure: (cveId: string) =>
    request<VulnerabilityExposure>(`/vulnerabilities/${encodeURIComponent(cveId)}/exposure`),

  listMaintainers: () => request<{ maintainers: MaintainerInfluence[] }>(`/maintainers`),

  getMaintainer: (username: string) =>
    request<MaintainerDetail>(`/maintainers/${encodeURIComponent(username)}`),

  health: () => request<{ ok: boolean; error?: string }>(`/health`),
};
