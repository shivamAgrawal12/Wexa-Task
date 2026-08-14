import { Session } from "neo4j-driver";

export async function getMaintainerInfluence(session: Session) {
  const result = await session.run(
    `
    MATCH (m:Maintainer)<-[:MAINTAINED_BY]-(owned:Package)
    OPTIONAL MATCH (downstream:Package)-[:DEPENDS_ON*0..6]->(owned)
    WITH m, collect(DISTINCT owned.name) AS ownedPackages, collect(DISTINCT downstream.name) AS reach
    RETURN m { .* } AS maintainer,
           ownedPackages,
           size(reach) AS downstreamReach
    ORDER BY downstreamReach DESC
    `
  );
  return result.records.map((r) => ({
    ...r.get("maintainer"),
    ownedPackages: r.get("ownedPackages"),
    downstreamReach: r.get("downstreamReach").toNumber(),
  }));
}

export async function getMaintainerDetail(session: Session, username: string) {
  const result = await session.run(
    `
    MATCH (m:Maintainer {username: $username})<-[:MAINTAINED_BY]-(owned:Package)
    OPTIONAL MATCH (downstream:Package)-[:DEPENDS_ON*0..6]->(owned)
    OPTIONAL MATCH (owned)-[:HAS_VULNERABILITY]->(v:Vulnerability)
    WITH m, owned, collect(DISTINCT downstream.name) AS pkgReach, count(DISTINCT v) AS vulnCount
    RETURN m { .* } AS maintainer,
           collect({ name: owned.name, downstreamCount: size(pkgReach), vulnerabilityCount: vulnCount }) AS packages
    `,
    { username }
  );
  if (result.records.length === 0) return null;
  const r = result.records[0];
  return {
    maintainer: r.get("maintainer"),
    packages: (r.get("packages") as any[]).map((p) => ({
      name: p.name,
      downstreamCount: p.downstreamCount?.toNumber ? p.downstreamCount.toNumber() : p.downstreamCount,
      vulnerabilityCount: p.vulnerabilityCount?.toNumber ? p.vulnerabilityCount.toNumber() : p.vulnerabilityCount,
    })),
  };
}