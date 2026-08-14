import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { config } from "./config";
import { verifyConnectivity, closeDriver } from "./db";
import { packagesRouter } from "./routes/packages";
import { vulnerabilitiesRouter } from "./routes/vulnerabilities";
import { maintainersRouter } from "./routes/maintainers";

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.clientOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      }
    },
  })
);
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  const status = await verifyConnectivity();
  res.status(status.ok ? 200 : 503).json(status);
});

app.use("/api/packages", packagesRouter);
app.use("/api/vulnerabilities", vulnerabilitiesRouter);
app.use("/api/maintainers", maintainersRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[depgraph] request error:", err);
  const message = err instanceof Error ? err.message : "Unexpected server error.";
  const isConnectivity =
    message.includes("ServiceUnavailable") ||
    message.includes("ECONNREFUSED") ||
    message.includes("connect") ||
    message.includes("Connection acquisition timed out") ||
    message.includes("Pool status");
  res.status(isConnectivity ? 503 : 500).json({
    error: isConnectivity
      ? "Could not reach the graph database. Check that your CognoDB instance is running and your .env credentials are correct."
      : message,
  });
});

async function start() {
  const connectivity = await verifyConnectivity();
  if (!connectivity.ok) {
    console.warn(
      `[depgraph] Warning: could not reach CognoDB at boot (${connectivity.error}). ` +
        `The server will still start; requests will return 503 until the database is reachable.`
    );
  } else {
    console.log("[depgraph] Connected to CognoDB.");
  }

  const server = app.listen(config.port, () => {
    console.log(`[depgraph] API listening on http://localhost:${config.port}`);
  });

  const shutdown = async () => {
    console.log("[depgraph] Shutting down...");
    server.close();
    await closeDriver();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start();
