import { Session } from "neo4j-driver";

export async function listVulnerabilities(session: Session) {
  const result = await session.run(
    `
    MATCH (v:Vulnerability)<-[:HAS_VULNERABILITY]-(p:Package)
    OPTIONAL MATCH (downstream:Package)-[:DEPENDS_ON*0..6]->(p)
    RETURN v { .* } AS vulnerability, p.name AS affectsDirectly,
           count(DISTINCT downstream) AS blastRadius
    ORDER BY blastRadius DESC
    `
  );
  return result.records.map((r) => ({
    ...r.get("vulnerability"),
    affectsDirectly: r.get("affectsDirectly"),
    blastRadius: r.get("blastRadius").toNumber(),
  }));
}

export async function getVulnerabilityExposure(session: Session, cveId: string) {
  const result = await session.run(
    `
    MATCH (v:Vulnerability {cveId: $cveId})<-[:HAS_VULNERABILITY]-(vulnerable:Package)
    OPTIONAL MATCH path = (exposed:Package)-[:DEPENDS_ON*0..6]->(vulnerable)
    WITH v, vulnerable, exposed, min(length(path)) AS depth
    RETURN v { .* } AS vulnerability,
           vulnerable { .* } AS vulnerablePackage,
           collect(DISTINCT exposed { .*, depth: depth }) AS exposedPackages
    `,
    { cveId }
  );
  if (result.records.length === 0) return null;
  const r = result.records[0];
  return {
    vulnerability: r.get("vulnerability"),
    vulnerablePackage: r.get("vulnerablePackage"),
    exposedPackages: r.get("exposedPackages").filter((p: any) => p.name),
  };
}
