import { Router } from "express";
import { withSession } from "../db";
import { listVulnerabilities, getVulnerabilityExposure } from "../queries/vulnerabilities";

export const vulnerabilitiesRouter = Router();

vulnerabilitiesRouter.get("/", async (_req, res, next) => {
  try {
    const vulnerabilities = await withSession((session) => listVulnerabilities(session));
    res.json({ vulnerabilities });
  } catch (err) {
    next(err);
  }
});

vulnerabilitiesRouter.get("/:cveId/exposure", async (req, res, next) => {
  try {
    const exposure = await withSession((session) =>
      getVulnerabilityExposure(session, req.params.cveId)
    );
    if (!exposure) {
      return res.status(404).json({ error: `Vulnerability '${req.params.cveId}' was not found.` });
    }
    res.json(exposure);
  } catch (err) {
    next(err);
  }
});
