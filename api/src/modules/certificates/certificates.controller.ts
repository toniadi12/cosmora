import type { RequestHandler } from "express";
import { certificatesService } from "./certificates.service.js";

export const certificatesController = {
  listMine: (async (req, res) => {
    res.json(await certificatesService.listMine(req.user!));
  }) as RequestHandler,

  listCompany: (async (req, res) => {
    res.json(await certificatesService.listCompany(req.user!));
  }) as RequestHandler,

  claim: (async (req, res) => {
    res.status(201).json(await certificatesService.claim(req.user!, req.body.courseId));
  }) as RequestHandler,
};
