import { Session, int } from "neo4j-driver";

export async function searchPackages(session: Session, term: string, limit = 25) {
  const result = await session.run(
    `
    MATCH (p:Package)
    WHERE toLower(p.name) CONTAINS toLower($term)
       OR toLower(p.description) CONTAINS toLower($term)
    OPTIONAL MATCH (p)-[:HAS_VULNERABILITY]->(v:Vulnerability)
    WITH p, count(v) AS vulnCount
    RETURN p { .*, vulnerabilityCount: vulnCount } AS package
    ORDER BY p.weeklyDownloads DESC
    LIMIT $limit
    `,
    { term, limit: int(limit) }
  );
  return result.records.map((r) => r.get("package"));
}

export async function listAllPackages(session: Session) {
  const result = await session.run(
    `
    MATCH (p:Package)
    OPTIONAL MATCH (p)-[:HAS_VULNERABILITY]->(v:Vulnerability)
    WITH p, count(v) AS vulnCount
    RETURN p { .*, vulnerabilityCount: vulnCount } AS package
    ORDER BY p.weeklyDownloads DESC
    `
  );
  return result.records.map((r) => r.get("package"));
}

export async function getPackageDetail(session: Session, name: string) {
  const result = await session.run(
    `
    MATCH (p:Package {name: $name})
    OPTIONAL MATCH (p)-[:MAINTAINED_BY]->(m:Maintainer)
    OPTIONAL MATCH (p)-[:HAS_VULNERABILITY]->(v:Vulnerability)
    OPTIONAL MATCH (p)-[dep:DEPENDS_ON]->(direct:Package)
    OPTIONAL MATCH (dependent:Package)-[rdep:DEPENDS_ON]->(p)
    RETURN
      p { .* } AS package,
      collect(DISTINCT m { .* }) AS maintainers,
      collect(DISTINCT v { .* }) AS vulnerabilities,
      collect(DISTINCT { name: direct.name, versionRange: dep.versionRange, type: dep.type }) AS dependsOn,
      collect(DISTINCT { name: dependent.name, versionRange: rdep.versionRange, type: rdep.type }) AS dependents
    `,
    { name }
  );
  if (result.records.length === 0) return null;
  const r = result.records[0];
  return {
    package: r.get("package"),
    maintainers: r.get("maintainers").filter((m: any) => m.name),
    vulnerabilities: r.get("vulnerabilities").filter((v: any) => v.cveId),
    dependsOn: r.get("dependsOn").filter((d: any) => d.name),
    dependents: r.get("dependents").filter((d: any) => d.name),
  };
}

export async function getTransitiveDependencies(
  session: Session,
  name: string,
  maxDepth = 6
) {
  const result = await session.run(
    `
    MATCH path = (root:Package {name: $name})-[:DEPENDS_ON*1..${maxDepth}]->(dep:Package)
    WITH DISTINCT dep, min(length(path)) AS depth
    OPTIONAL MATCH (dep)-[:HAS_VULNERABILITY]->(v:Vulnerability)
    WITH dep, depth, count(v) AS vulnCount
    RETURN dep { .*, depth: depth, vulnerabilityCount: vulnCount } AS node
    ORDER BY depth, dep.name
    `,
    { name }
  );
  return result.records.map((r) => r.get("node"));
}

export async function getTransitiveDependents(
  session: Session,
  name: string,
  maxDepth = 6
) {
  const result = await session.run(
    `
    MATCH path = (dependent:Package)-[:DEPENDS_ON*1..${maxDepth}]->(root:Package {name: $name})
    WITH DISTINCT dependent, min(length(path)) AS depth
    RETURN dependent { .*, depth: depth } AS node
    ORDER BY depth, dependent.name
    `,
    { name }
  );
  return result.records.map((r) => r.get("node"));
}


export async function getDependencySubgraph(
  session: Session,
  name: string,
  maxDepth = 4
) {
  const result = await session.run(
    `
    MATCH path = (root:Package {name: $name})-[:DEPENDS_ON*0..${maxDepth}]->(dep:Package)
    UNWIND relationships(path) AS rel
    WITH DISTINCT startNode(rel) AS a, endNode(rel) AS b, rel
    OPTIONAL MATCH (a)-[:HAS_VULNERABILITY]->(av:Vulnerability)
    OPTIONAL MATCH (b)-[:HAS_VULNERABILITY]->(bv:Vulnerability)
    RETURN DISTINCT
      a.name AS source, b.name AS target, rel.type AS relType,
      count(DISTINCT av) AS sourceVulnCount, count(DISTINCT bv) AS targetVulnCount
    `,
    { name }
  );
  const nodeMap = new Map<string, { id: string; vulnerabilityCount: number }>();
  const edges: { source: string; target: string; type: string }[] = [];
  for (const r of result.records) {
    const source = r.get("source");
    const target = r.get("target");
    nodeMap.set(source, { id: source, vulnerabilityCount: r.get("sourceVulnCount").toNumber() });
    nodeMap.set(target, { id: target, vulnerabilityCount: r.get("targetVulnCount").toNumber() });
    edges.push({ source, target, type: r.get("relType") });
  }
  if (nodeMap.size === 0) nodeMap.set(name, { id: name, vulnerabilityCount: 0 });
  return { nodes: Array.from(nodeMap.values()), edges };
}

export async function getShortestPath(session: Session, from: string, to: string) {
  const result = await session.run(
    `
    MATCH (a:Package {name: $from}), (b:Package {name: $to})
    MATCH path = shortestPath((a)-[:DEPENDS_ON*..15]-(b))
    RETURN [n IN nodes(path) | n.name] AS names,
           length(path) AS hops
    `,
    { from, to }
  );
  if (result.records.length === 0) return null;
  const r = result.records[0];
  return { names: r.get("names") as string[], hops: r.get("hops").toNumber() };
}
