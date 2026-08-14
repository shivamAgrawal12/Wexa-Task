# DepGraph

**An open-source package dependency & vulnerability explorer, backed by CognoDB.**

DepGraph models an npm-style package ecosystem as a graph: packages depend on packages,
packages are maintained by people, and vulnerabilities attach to the packages they affect.
The app lets you explore three things a flat table makes painful:

1. **Blast radius** — if a package breaks or has a vulnerability, what breaks with it, transitively?
2. **Shortest path** — how is package A connected to package B, through however many hops?
3. **Maintainer influence** — which individual maintainers are, in effect, single points of
   failure for large parts of the ecosystem?

---

## Why a graph database?

The core questions this app answers are all *reachability and path* questions over a network
of relationships — not aggregations over rows. In a relational schema, `DEPENDS_ON` would be a
self-referencing edge table (`package_id`, `depends_on_id`), and every one of the three questions
above would need a **recursive CTE**: manually tracking visited nodes to avoid infinite loops on
cyclic-looking data, re-running that recursion per package for the "maintainer influence" rollup,
and hand-rolling a breadth-first search for shortest path since SQL has no native path-finding
primitive.

In Cypher, each of those is a single, declarative pattern:

```cypher
// Transitive dependency blast radius — bounded variable-length traversal
MATCH (root:Package {name: $name})-[:DEPENDS_ON*1..6]->(dep:Package)

// Shortest path between any two packages — native graph algorithm
MATCH path = shortestPath((a:Package {name: $from})-[:DEPENDS_ON*..15]-(b:Package {name: $to}))
```

The relationships *are* the point of this application — a package's value here is entirely about
what it touches and what touches it. That's the case where a graph database earns its place over
a relational one: the schema stops fighting the questions you actually want to ask.

---

## Data model

```
 (Maintainer)                                   (Vulnerability)
      ▲                                                ▲
      │ MAINTAINED_BY                                  │ HAS_VULNERABILITY
      │                                                 │
      └──────────────────(Package)─────────────────────┘
                              │
                              │ DEPENDS_ON {versionRange, type}
                              ▼
                          (Package)
                              │
                              │ DEPENDS_ON {versionRange, type}
                              ▼
                          (Package)  ...  (transitively, any depth)
```

**Nodes**

| Label            | Key properties                                                              |
| ---------------- | ---------------------------------------------------------------------------- |
| `Package`        | `name` (unique), `description`, `ecosystem`, `license`, `weeklyDownloads`, `latestVersion` |
| `Maintainer`     | `username` (unique), `name`, `email`                                        |
| `Vulnerability`  | `cveId` (unique), `severity`, `title`, `description`, `publishedAt`         |

**Relationships**

| Type                | Direction                     | Properties                        |
| ------------------- | ------------------------------ | ---------------------------------- |
| `DEPENDS_ON`         | `(Package)-->(Package)`       | `versionRange`, `type` (`dependency` \| `devDependency`) |
| `MAINTAINED_BY`      | `(Package)-->(Maintainer)`    | —                                   |
| `HAS_VULNERABILITY`  | `(Package)-->(Vulnerability)` | —                                   |

The seed dataset (`server/src/seed/data.ts`) is a fictional but realistic ~39-package
ecosystem, deliberately shaped so the graph queries have something to say: a handful of
foundational packages (`json-safe`, `byte-stream`, `auth-tokens`, `path-glob`) sit underneath
dozens of others, four of them carry real-looking CVEs, and two maintainers (`ada-devi`,
`raj-kapoor`) each own multiple foundational packages — so the "maintainer influence" and
"vulnerability exposure" views actually surface something interesting.

---

## The main queries, explained

All queries live in `server/src/queries/*.ts` and are run through the official Neo4j driver
with parameters (`session.run(cypher, params)`) — never string-concatenated.

- **`getTransitiveDependencies` / `getTransitiveDependents`** — a bounded variable-length
  `MATCH` (`[:DEPENDS_ON*1..6]`) that returns every package reachable in either direction,
  annotated with hop distance. This is the multi-hop traversal requirement; it also powers the
  "depends on transitively" / "depended on by transitively" tabs on a package's page.
- **`getDependencySubgraph`** — same traversal, but returns nodes + edges instead of a flat
  list, for the force-directed graph visualization.
- **`getShortestPath`** — `shortestPath()` between two named packages, undirected, so it finds
  the connection whichever way the dependency actually points.
- **`getVulnerabilityExposure`** (vulnerabilities) — for a given CVE, traverses backwards from
  the vulnerable package to find every package that transitively depends on it. This is the
  query that's most awkward in SQL: it's effectively "transitive closure, then filter," which
  needs a recursive CTE joined against a second table.
- **`getMaintainerInfluence`** (maintainers) — for each maintainer, unions the transitive
  dependents of every package they own into a single downstream reach count. This is a
  centrality-style question that needs the transitive closure recomputed and de-duplicated per
  maintainer.

---

## Project structure

```
depgraph/
├── server/                  Express + TypeScript API
│   ├── src/
│   │   ├── config.ts        Env var loading & validation
│   │   ├── db.ts             CognoDB driver singleton, connectivity check
│   │   ├── queries/           Parameterised Cypher, one module per domain
│   │   ├── routes/            Express routes calling the query layer
│   │   ├── seed/               Seed dataset + loader script
│   │   └── index.ts           App wiring, health check, central error handler
│   └── .env.example
└── client/                  React + TypeScript (Vite) frontend
    └── src/
        ├── api/client.ts     Typed fetch wrapper for the API
        ├── components/       Layout, graph visualization, loading/empty/error states
        └── pages/            Explore, package detail, vulnerabilities, maintainers, path finder
```

---

## Setup & run

### 1. Create your CognoDB instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (no credit card
   needed for the free tier).
2. Create a free (`c0`) instance and pick a region.
3. Copy the `bolt+s://<instance-id>.databases.cognodb.cloud` URI and the generated password for
   user `cognodb` — the password is shown once.

### 2. Configure the server

```bash
cd server
cp .env.example .env
# edit .env and paste in your COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD
npm install
```

### 3. Seed the database

```bash
npm run seed
```

This clears any existing data, creates uniqueness constraints, and loads ~39 packages,
5 maintainers, ~50 `DEPENDS_ON` edges, and 4 vulnerabilities.

### 4. Run the API server

```bash
npm run dev
# API listening on http://localhost:4000
```

### 5. Run the frontend

```bash
cd ../client
cp .env.example .env   # defaults to http://localhost:4000/api, adjust if needed
npm install
npm run dev
# open http://localhost:5173
```

If CognoDB is unreachable (wrong credentials, instance sleeping, network issue), the API
returns a `503` with a plain-English message and the frontend renders an error state with a
retry button instead of crashing — check the sidebar's connection indicator first.

---

## Deployment (hosted demo)

Two ways to get a live demo link, both on free tiers.

### Option A — Render (API) + Netlify (frontend)

**API on Render:**
1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** and point it at the repo — it reads `render.yaml`
   and provisions a free web service (`rootDir: server`, builds with `npm run build`, health
   check on `/api/health`).
3. In the service's **Environment** tab, set `COGNODB_URI`, `COGNODB_USERNAME`,
   `COGNODB_PASSWORD` (these are intentionally left out of `render.yaml` — never commit them).
   You'll set `CLIENT_ORIGIN` in step 5, after the frontend has a URL.
4. Deploy. Note the resulting URL, e.g. `https://depgraph-api.onrender.com`.

**Frontend on Netlify:**
1. In Netlify, **Add new site → Import an existing project**, pick this repo. Netlify reads
   `netlify.toml` at the repo root, which already sets the build base to `client`, the build
   command to `npm run build`, and the publish directory to `dist` — no manual config needed.
2. Before the first deploy, go to **Site configuration → Environment variables** and add
   `VITE_API_BASE_URL` = `https://depgraph-api.onrender.com/api` (your Render URL from above,
   with `/api` appended). Vite reads this at *build* time, so it must be set before deploying,
   not just left in `client/.env` (that file never leaves your machine).
3. Deploy. `netlify.toml`'s redirect rule serves `index.html` for every path, so React Router's
   client-side routes (e.g. `/packages/json-safe`) work correctly on a hard refresh.
4. Copy the resulting Netlify URL (e.g. `https://depgraph.netlify.app`) into Render's
   `CLIENT_ORIGIN` env var and redeploy the API, so CORS allows requests from the deployed
   frontend. `CLIENT_ORIGIN` accepts a comma-separated list, so you can keep
   `http://localhost:5173` alongside the Netlify URL for local testing against the live API:
   `CLIENT_ORIGIN=https://depgraph.netlify.app,http://localhost:5173`.

Render's free tier sleeps after inactivity — the first request after a while can take ~30s to
wake it up. That's expected; the frontend's loading state will just show a bit longer.

### Option B — Docker Compose (local or any VPS)

```bash
cp .env.example .env   # fill in your COGNODB_* values
docker compose up --build
# frontend: http://localhost:5173
# API:      http://localhost:4000
```

This builds both services from their Dockerfiles (`server/Dockerfile`, `client/Dockerfile` —
the latter serves the built static app via nginx with SPA fallback, see `client/nginx.conf`).
Useful for a quick local full-stack run, or to deploy both containers to any VPS or
container-hosting free tier (Fly.io, Railway, etc.) that accepts a `docker-compose.yml`.

---

## Engineering notes

- **Credentials** are read exclusively from environment variables (`server/.env`,
  `client/.env`), both git-ignored; `.env.example` documents the required shape.
- **No string-concatenated Cypher** — every query goes through the driver's parameter binding.
- **Error handling** — a central Express error handler distinguishes connectivity failures
  (503, friendly message) from query bugs (500), and the client surfaces both as a dedicated
  error state rather than an unhandled crash.
- **Graph visualization** — the dependency graph is laid out client-side with `d3-force`
  (custom SVG rendering, no charting library), so hover/click behavior is fully controlled by
  the app.

---

## Screenshots

_Add screenshots of the Explore, Package Detail (graph view), Vulnerabilities, and Maintainers
pages here before submitting._

## Demo

_Add your hosted demo link and screen recording here before submitting._
