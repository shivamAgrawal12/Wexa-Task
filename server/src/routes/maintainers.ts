import { Router } from "express";
import { withSession } from "../db";
import { getMaintainerInfluence, getMaintainerDetail } from "../queries/maintainers";

export const maintainersRouter = Router();

maintainersRouter.get("/", async (_req, res, next) => {
  try {
    const maintainers = await withSession((session) => getMaintainerInfluence(session));
    res.json({ maintainers });
  } catch (err) {
    next(err);
  }
});

maintainersRouter.get("/:username", async (req, res, next) => {
  try {
    const detail = await withSession((session) => getMaintainerDetail(session, req.params.username));
    if (!detail) {
      return res.status(404).json({ error: `Maintainer '${req.params.username}' was not found.` });
    }
    res.json(detail);
  } catch (err) {
    next(err);
  }
});
