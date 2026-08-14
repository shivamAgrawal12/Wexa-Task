export const maintainers = [
  { username: "ada-devi", name: "Ada Devi", email: "ada@example.dev" },
  { username: "raj-kapoor", name: "Raj Kapoor", email: "raj@example.dev" },
  { username: "leo-tan", name: "Leo Tan", email: "leo@example.dev" },
  { username: "mira-oduya", name: "Mira Oduya", email: "mira@example.dev" },
  { username: "sana-iqbal", name: "Sana Iqbal", email: "sana@example.dev" },
];

export interface PackageSeed {
  name: string;
  description: string;
  ecosystem: "npm";
  license: string;
  weeklyDownloads: number;
  latestVersion: string;
  maintainer: string; // username
  dependsOn: { name: string; versionRange: string; type: "dependency" | "devDependency" }[];
}

export const packages: PackageSeed[] = [
  // ---- Foundational / leaf packages ----
  { name: "core-utils", description: "Small collection of pure utility functions.", ecosystem: "npm", license: "MIT", weeklyDownloads: 4200000, latestVersion: "3.2.0", maintainer: "ada-devi", dependsOn: [] },
  { name: "micro-clone", description: "Fast deep-clone for plain objects and arrays.", ecosystem: "npm", license: "MIT", weeklyDownloads: 2800000, latestVersion: "1.4.1", maintainer: "ada-devi", dependsOn: [] },
  { name: "json-safe", description: "JSON parsing that never throws and never pollutes prototypes... unless it does.", ecosystem: "npm", license: "MIT", weeklyDownloads: 5100000, latestVersion: "2.0.3", maintainer: "ada-devi", dependsOn: [] },
  { name: "date-fns-lite", description: "Minimal date formatting and arithmetic helpers.", ecosystem: "npm", license: "MIT", weeklyDownloads: 1900000, latestVersion: "0.9.2", maintainer: "ada-devi", dependsOn: [{ name: "core-utils", versionRange: "^3.0.0", type: "dependency" }] },

  { name: "safe-parse", description: "Defensive parsing helpers for untrusted input.", ecosystem: "npm", license: "MIT", weeklyDownloads: 3400000, latestVersion: "1.1.0", maintainer: "raj-kapoor", dependsOn: [] },
  { name: "byte-stream", description: "Low-level readable/writable stream primitives.", ecosystem: "npm", license: "Apache-2.0", weeklyDownloads: 3900000, latestVersion: "4.0.1", maintainer: "raj-kapoor", dependsOn: [] },
  { name: "auth-tokens", description: "Sign, verify, and decode compact auth tokens.", ecosystem: "npm", license: "MIT", weeklyDownloads: 2600000, latestVersion: "2.3.0", maintainer: "raj-kapoor", dependsOn: [{ name: "json-safe", versionRange: "^2.0.0", type: "dependency" }, { name: "byte-stream", versionRange: "^4.0.0", type: "dependency" }] },
  { name: "retry-async", description: "Retry an async function with backoff.", ecosystem: "npm", license: "MIT", weeklyDownloads: 980000, latestVersion: "1.0.4", maintainer: "raj-kapoor", dependsOn: [{ name: "tiny-emitter", versionRange: "^1.2.0", type: "dependency" }] },

  { name: "ansi-paint", description: "Terminal string styling with graceful fallback.", ecosystem: "npm", license: "MIT", weeklyDownloads: 3100000, latestVersion: "5.1.2", maintainer: "leo-tan", dependsOn: [] },
  { name: "path-glob", description: "Glob matching for file paths.", ecosystem: "npm", license: "MIT", weeklyDownloads: 2200000, latestVersion: "3.0.0", maintainer: "leo-tan", dependsOn: [] },
  { name: "color-utils", description: "Color space conversion helpers.", ecosystem: "npm", license: "MIT", weeklyDownloads: 610000, latestVersion: "1.2.0", maintainer: "leo-tan", dependsOn: [] },
  { name: "search-index", description: "In-memory inverted index for full-text search.", ecosystem: "npm", license: "MIT", weeklyDownloads: 540000, latestVersion: "0.6.1", maintainer: "leo-tan", dependsOn: [{ name: "query-string-lite", versionRange: "^2.1.0", type: "dependency" }, { name: "byte-stream", versionRange: "^4.0.0", type: "dependency" }] },

  { name: "tiny-emitter", description: "A tiny event emitter with no dependencies.", ecosystem: "npm", license: "MIT", weeklyDownloads: 4600000, latestVersion: "1.2.3", maintainer: "mira-oduya", dependsOn: [] },
  { name: "deep-equal-lite", description: "Structural equality checks for JS values.", ecosystem: "npm", license: "MIT", weeklyDownloads: 2700000, latestVersion: "1.0.9", maintainer: "mira-oduya", dependsOn: [] },
  { name: "uuid-gen", description: "RFC-compliant UUID generation.", ecosystem: "npm", license: "MIT", weeklyDownloads: 3300000, latestVersion: "6.0.0", maintainer: "mira-oduya", dependsOn: [] },
  { name: "validate-schema", description: "Lightweight JSON schema validation.", ecosystem: "npm", license: "MIT", weeklyDownloads: 1700000, latestVersion: "2.2.1", maintainer: "mira-oduya", dependsOn: [{ name: "deep-equal-lite", versionRange: "^1.0.0", type: "dependency" }, { name: "json-safe", versionRange: "^2.0.0", type: "dependency" }] },
  { name: "form-validator", description: "Form-level validation built on schema rules.", ecosystem: "npm", license: "MIT", weeklyDownloads: 890000, latestVersion: "1.5.0", maintainer: "mira-oduya", dependsOn: [{ name: "validate-schema", versionRange: "^2.2.0", type: "dependency" }, { name: "deep-equal-lite", versionRange: "^1.0.0", type: "dependency" }] },

  { name: "query-string-lite", description: "Parse and stringify URL query strings.", ecosystem: "npm", license: "MIT", weeklyDownloads: 2500000, latestVersion: "2.1.4", maintainer: "sana-iqbal", dependsOn: [] },
  { name: "markdown-lite", description: "Small, fast Markdown to HTML renderer.", ecosystem: "npm", license: "MIT", weeklyDownloads: 720000, latestVersion: "0.8.0", maintainer: "sana-iqbal", dependsOn: [] },
  { name: "config-loader", description: "Load and merge layered app configuration.", ecosystem: "npm", license: "MIT", weeklyDownloads: 1600000, latestVersion: "3.1.0", maintainer: "sana-iqbal", dependsOn: [{ name: "json-safe", versionRange: "^2.0.0", type: "dependency" }, { name: "path-glob", versionRange: "^3.0.0", type: "dependency" }] },
  { name: "router-lite", description: "Minimal request router.", ecosystem: "npm", license: "MIT", weeklyDownloads: 1300000, latestVersion: "1.9.0", maintainer: "sana-iqbal", dependsOn: [{ name: "query-string-lite", versionRange: "^2.1.0", type: "dependency" }, { name: "tiny-emitter", versionRange: "^1.2.0", type: "dependency" }] },
  { name: "i18n-loader", description: "Locale bundle loading and message formatting.", ecosystem: "npm", license: "MIT", weeklyDownloads: 430000, latestVersion: "1.1.0", maintainer: "sana-iqbal", dependsOn: [{ name: "json-safe", versionRange: "^2.0.0", type: "dependency" }, { name: "config-loader", versionRange: "^3.0.0", type: "dependency" }] },

  // ---- Mid-tier packages ----
  { name: "http-client-core", description: "Low-level HTTP client with connection pooling.", ecosystem: "npm", license: "Apache-2.0", weeklyDownloads: 2100000, latestVersion: "3.4.0", maintainer: "raj-kapoor", dependsOn: [{ name: "byte-stream", versionRange: "^4.0.0", type: "dependency" }, { name: "safe-parse", versionRange: "^1.1.0", type: "dependency" }] },
  { name: "cli-kit", description: "Building blocks for command-line tools.", ecosystem: "npm", license: "MIT", weeklyDownloads: 870000, latestVersion: "2.0.1", maintainer: "leo-tan", dependsOn: [{ name: "ansi-paint", versionRange: "^5.0.0", type: "dependency" }, { name: "tiny-emitter", versionRange: "^1.2.0", type: "dependency" }] },
  { name: "template-engine", description: "Logic-light HTML templating.", ecosystem: "npm", license: "MIT", weeklyDownloads: 640000, latestVersion: "1.3.0", maintainer: "ada-devi", dependsOn: [{ name: "micro-clone", versionRange: "^1.4.0", type: "dependency" }, { name: "safe-parse", versionRange: "^1.1.0", type: "dependency" }] },
  { name: "cache-layer", description: "Pluggable in-memory / Redis cache abstraction.", ecosystem: "npm", license: "MIT", weeklyDownloads: 990000, latestVersion: "2.1.0", maintainer: "ada-devi", dependsOn: [{ name: "core-utils", versionRange: "^3.0.0", type: "dependency" }, { name: "micro-clone", versionRange: "^1.4.0", type: "dependency" }] },
  { name: "test-runner-lite", description: "Fast unit test runner with snapshot support.", ecosystem: "npm", license: "MIT", weeklyDownloads: 560000, latestVersion: "0.4.2", maintainer: "leo-tan", dependsOn: [{ name: "ansi-paint", versionRange: "^5.0.0", type: "devDependency" }, { name: "deep-equal-lite", versionRange: "^1.0.0", type: "devDependency" }, { name: "byte-stream", versionRange: "^4.0.0", type: "devDependency" }] },

  // ---- Higher-level frameworks ----
  { name: "web-server-toolkit", description: "Batteries-included HTTP server framework.", ecosystem: "npm", license: "MIT", weeklyDownloads: 780000, latestVersion: "4.2.0", maintainer: "sana-iqbal", dependsOn: [{ name: "http-client-core", versionRange: "^3.4.0", type: "dependency" }, { name: "config-loader", versionRange: "^3.0.0", type: "dependency" }, { name: "router-lite", versionRange: "^1.9.0", type: "dependency" }] },
  { name: "admin-dashboard-kit", description: "Prebuilt admin panel components.", ecosystem: "npm", license: "MIT", weeklyDownloads: 210000, latestVersion: "1.6.0", maintainer: "leo-tan", dependsOn: [{ name: "cli-kit", versionRange: "^2.0.0", type: "devDependency" }, { name: "cache-layer", versionRange: "^2.1.0", type: "dependency" }, { name: "form-validator", versionRange: "^1.5.0", type: "dependency" }] },
  { name: "api-gateway", description: "Request routing, auth, and rate limiting for microservices.", ecosystem: "npm", license: "Apache-2.0", weeklyDownloads: 340000, latestVersion: "2.5.0", maintainer: "raj-kapoor", dependsOn: [{ name: "auth-tokens", versionRange: "^2.3.0", type: "dependency" }, { name: "http-client-core", versionRange: "^3.4.0", type: "dependency" }, { name: "config-loader", versionRange: "^3.0.0", type: "dependency" }] },
  { name: "static-site-gen", description: "Static site generator with Markdown content.", ecosystem: "npm", license: "MIT", weeklyDownloads: 260000, latestVersion: "3.0.0", maintainer: "ada-devi", dependsOn: [{ name: "template-engine", versionRange: "^1.3.0", type: "dependency" }, { name: "config-loader", versionRange: "^3.0.0", type: "dependency" }, { name: "path-glob", versionRange: "^3.0.0", type: "dependency" }, { name: "markdown-lite", versionRange: "^0.8.0", type: "dependency" }] },
  { name: "data-sync-engine", description: "Bidirectional sync between local and remote stores.", ecosystem: "npm", license: "MIT", weeklyDownloads: 150000, latestVersion: "1.2.0", maintainer: "ada-devi", dependsOn: [{ name: "cache-layer", versionRange: "^2.1.0", type: "dependency" }, { name: "validate-schema", versionRange: "^2.2.0", type: "dependency" }, { name: "byte-stream", versionRange: "^4.0.0", type: "dependency" }] },
  { name: "notification-hub", description: "Unified push/email/SMS notification dispatch.", ecosystem: "npm", license: "MIT", weeklyDownloads: 190000, latestVersion: "1.0.7", maintainer: "mira-oduya", dependsOn: [{ name: "tiny-emitter", versionRange: "^1.2.0", type: "dependency" }, { name: "auth-tokens", versionRange: "^2.3.0", type: "dependency" }, { name: "json-safe", versionRange: "^2.0.0", type: "dependency" }] },
  { name: "payments-sdk", description: "Client SDK for card and wallet payments.", ecosystem: "npm", license: "Apache-2.0", weeklyDownloads: 175000, latestVersion: "3.3.0", maintainer: "raj-kapoor", dependsOn: [{ name: "auth-tokens", versionRange: "^2.3.0", type: "dependency" }, { name: "validate-schema", versionRange: "^2.2.0", type: "dependency" }, { name: "http-client-core", versionRange: "^3.4.0", type: "dependency" }] },
  { name: "analytics-tracker", description: "Client-side event tracking with batching.", ecosystem: "npm", license: "MIT", weeklyDownloads: 310000, latestVersion: "2.0.2", maintainer: "sana-iqbal", dependsOn: [{ name: "query-string-lite", versionRange: "^2.1.0", type: "dependency" }, { name: "cache-layer", versionRange: "^2.1.0", type: "dependency" }] },

  // ---- Top-level applications ----
  { name: "shopfront-app", description: "Reference storefront application.", ecosystem: "npm", license: "UNLICENSED", weeklyDownloads: 4200, latestVersion: "1.0.0", maintainer: "sana-iqbal", dependsOn: [{ name: "web-server-toolkit", versionRange: "^4.2.0", type: "dependency" }, { name: "payments-sdk", versionRange: "^3.3.0", type: "dependency" }, { name: "analytics-tracker", versionRange: "^2.0.0", type: "dependency" }, { name: "static-site-gen", versionRange: "^3.0.0", type: "devDependency" }] },
  { name: "internal-crm", description: "Internal customer relationship management tool.", ecosystem: "npm", license: "UNLICENSED", weeklyDownloads: 1100, latestVersion: "0.9.0", maintainer: "leo-tan", dependsOn: [{ name: "admin-dashboard-kit", versionRange: "^1.6.0", type: "dependency" }, { name: "api-gateway", versionRange: "^2.5.0", type: "dependency" }, { name: "notification-hub", versionRange: "^1.0.0", type: "dependency" }] },
  { name: "docs-portal", description: "Documentation site with search and localization.", ecosystem: "npm", license: "MIT", weeklyDownloads: 3200, latestVersion: "1.4.0", maintainer: "ada-devi", dependsOn: [{ name: "static-site-gen", versionRange: "^3.0.0", type: "dependency" }, { name: "i18n-loader", versionRange: "^1.1.0", type: "dependency" }, { name: "search-index", versionRange: "^0.6.0", type: "dependency" }] },
  { name: "devops-cli", description: "Internal deployment and infra CLI.", ecosystem: "npm", license: "UNLICENSED", weeklyDownloads: 890, latestVersion: "2.2.0", maintainer: "leo-tan", dependsOn: [{ name: "cli-kit", versionRange: "^2.0.0", type: "dependency" }, { name: "config-loader", versionRange: "^3.0.0", type: "dependency" }, { name: "test-runner-lite", versionRange: "^0.4.0", type: "devDependency" }] },
  { name: "mobile-backend", description: "BFF service for the mobile apps.", ecosystem: "npm", license: "UNLICENSED", weeklyDownloads: 640, latestVersion: "1.7.0", maintainer: "raj-kapoor", dependsOn: [{ name: "api-gateway", versionRange: "^2.5.0", type: "dependency" }, { name: "data-sync-engine", versionRange: "^1.2.0", type: "dependency" }, { name: "notification-hub", versionRange: "^1.0.0", type: "dependency" }] },
];

export interface VulnerabilitySeed {
  cveId: string;
  packageName: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  title: string;
  description: string;
  publishedAt: string;
}

export const vulnerabilities: VulnerabilitySeed[] = [
  {
    cveId: "CVE-2024-11021",
    packageName: "json-safe",
    severity: "HIGH",
    title: "Prototype pollution via crafted __proto__ key",
    description:
      "A specially crafted JSON payload can pollute Object.prototype during parsing, potentially enabling denial of service or property injection in consuming applications.",
    publishedAt: "2024-03-11",
  },
  {
    cveId: "CVE-2024-22765",
    packageName: "auth-tokens",
    severity: "CRITICAL",
    title: "Signature verification bypass with 'none' algorithm",
    description:
      "Token verification does not reject tokens with alg=none, allowing an attacker to forge valid-looking tokens without knowing the signing secret.",
    publishedAt: "2024-06-02",
  },
  {
    cveId: "CVE-2023-40188",
    packageName: "byte-stream",
    severity: "MEDIUM",
    title: "ReDoS in chunked stream header parsing",
    description:
      "A malicious peer can send a crafted header that triggers catastrophic backtracking in the header-parsing regular expression, causing high CPU usage.",
    publishedAt: "2023-09-19",
  },
  {
    cveId: "CVE-2023-31122",
    packageName: "path-glob",
    severity: "HIGH",
    title: "Path traversal via unescaped glob pattern",
    description:
      "Glob patterns containing '../' segments are not normalized before filesystem access, allowing reads outside the intended base directory.",
    publishedAt: "2023-05-30",
  },
];
