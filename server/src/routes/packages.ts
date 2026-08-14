import { Router } from "express";
import { withSession } from "../db";
import {
  searchPackages,
  listAllPackages,
  getPackageDetail,
  getTransitiveDependencies,
  getTransitiveDependents,
  getDependencySubgraph,
  getShortestPath,
} from "../queries/packages";

export const packagesRouter = Router();

packagesRouter.get("/", async (req, res, next) => {
  try {
    const term = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const packages = await withSession((session) =>
      term ? searchPackages(session, term) : listAllPackages(session)
    );
    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

packagesRouter.get("/path", async (req, res, next) => {
  try {
    const from = String(req.query.from ?? "");
    const to = String(req.query.to ?? "");
    if (!from || !to) {
      return res.status(400).json({ error: "Both 'from' and 'to' query params are required." });
    }
    const path = await withSession((session) => getShortestPath(session, from, to));
    if (!path) {
      return res.status(404).json({ error: `No dependency path exists between ${from} and ${to}.` });
    }
    res.json({ path });
  } catch (err) {
    next(err);
  }
});

packagesRouter.get("/:name", async (req, res, next) => {
  try {
    const detail = await withSession((session) => getPackageDetail(session, req.params.name));
    if (!detail) {
      return res.status(404).json({ error: `Package '${req.params.name}' was not found.` });
    }
    res.json(detail);
  } catch (err) {
    next(err);
  }
});

packagesRouter.get("/:name/dependencies", async (req, res, next) => {
  try {
    const depth = req.query.depth ? Number(req.query.depth) : 6;
    const nodes = await withSession((session) =>
      getTransitiveDependencies(session, req.params.name, depth)
    );
    res.json({ nodes });
  } catch (err) {
    next(err);
  }
});

packagesRouter.get("/:name/dependents", async (req, res, next) => {
  try {
    const depth = req.query.depth ? Number(req.query.depth) : 6;
    const nodes = await withSession((session) =>
      getTransitiveDependents(session, req.params.name, depth)
    );
    res.json({ nodes });
  } catch (err) {
    next(err);
  }
});

packagesRouter.get("/:name/graph", async (req, res, next) => {
  try {
    const depth = req.query.depth ? Number(req.query.depth) : 4;
    const graph = await withSession((session) =>
      getDependencySubgraph(session, req.params.name, depth)
    );
    res.json(graph);
  } catch (err) {
    next(err);
  }
});
