import { getDriver, closeDriver, verifyConnectivity } from "../db";
import { maintainers, packages, vulnerabilities } from "./data";

async function seed() {
  console.log("[seed] Checking connectivity to CognoDB...");
  const connectivity = await verifyConnectivity();
  if (!connectivity.ok) {
    console.error(`[seed] Cannot reach CognoDB: ${connectivity.error}`);
    console.error("[seed] Check COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD in your .env file.");
    process.exit(1);
  }

  const session = getDriver().session();
  try {
    console.log("[seed] Clearing existing data...");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("[seed] Creating constraints...");
    await session.run(
      "CREATE CONSTRAINT package_name IF NOT EXISTS FOR (p:Package) REQUIRE p.name IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT maintainer_username IF NOT EXISTS FOR (m:Maintainer) REQUIRE m.username IS UNIQUE"
    );
    await session.run(
      "CREATE CONSTRAINT vuln_cve IF NOT EXISTS FOR (v:Vulnerability) REQUIRE v.cveId IS UNIQUE"
    );

    console.log(`[seed] Loading ${maintainers.length} maintainers...`);
    await session.run(
      `
      UNWIND $rows AS row
      CREATE (m:Maintainer)
      SET m = row
      `,
      { rows: maintainers }
    );

    console.log(`[seed] Loading ${packages.length} packages...`);
    await session.run(
      `
      UNWIND $rows AS row
      CREATE (p:Package)
      SET p.name = row.name,
          p.description = row.description,
          p.ecosystem = row.ecosystem,
          p.license = row.license,
          p.weeklyDownloads = row.weeklyDownloads,
          p.latestVersion = row.latestVersion
      `,
      { rows: packages }
    );

    console.log("[seed] Linking packages to maintainers...");
    await session.run(
      `
      UNWIND $rows AS row
      MATCH (p:Package {name: row.name})
      MATCH (m:Maintainer {username: row.maintainer})
      CREATE (p)-[:MAINTAINED_BY]->(m)
      `,
      { rows: packages }
    );

    console.log("[seed] Creating DEPENDS_ON relationships...");
    const dependencyRows = packages.flatMap((p) =>
      p.dependsOn.map((d) => ({ from: p.name, to: d.name, versionRange: d.versionRange, type: d.type }))
    );
    await session.run(
      `
      UNWIND $rows AS row
      MATCH (from:Package {name: row.from})
      MATCH (to:Package {name: row.to})
      CREATE (from)-[:DEPENDS_ON {versionRange: row.versionRange, type: row.type}]->(to)
      `,
      { rows: dependencyRows }
    );

    console.log(`[seed] Loading ${vulnerabilities.length} vulnerabilities...`);
    await session.run(
      `
      UNWIND $rows AS row
      MATCH (p:Package {name: row.packageName})
      CREATE (v:Vulnerability {
        cveId: row.cveId,
        severity: row.severity,
        title: row.title,
        description: row.description,
        publishedAt: row.publishedAt
      })
      CREATE (p)-[:HAS_VULNERABILITY]->(v)
      `,
      { rows: vulnerabilities }
    );

    const counts = await session.run(
      `
      MATCH (p:Package) WITH count(p) AS packages
      MATCH (m:Maintainer) WITH packages, count(m) AS maintainers
      MATCH (v:Vulnerability) WITH packages, maintainers, count(v) AS vulns
      MATCH ()-[d:DEPENDS_ON]->() WITH packages, maintainers, vulns, count(d) AS deps
      RETURN packages, maintainers, vulns, deps
      `
    );
    const row = counts.records[0];
    console.log("[seed] Done. Loaded:");
    console.log(`  Packages:        ${row.get("packages")}`);
    console.log(`  Maintainers:     ${row.get("maintainers")}`);
    console.log(`  Vulnerabilities: ${row.get("vulns")}`);
    console.log(`  DEPENDS_ON edges:${row.get("deps")}`);
  } finally {
    await session.close();
    await closeDriver();
  }
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
