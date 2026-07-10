import type { RequestHandler } from "express";
import { companiesService } from "./companies.service.js";

export const companiesController = {
  getCurrent: (async (req, res) => {
    const company = await companiesService.getCurrent(req.user!);
    res.json(company);
  }) as RequestHandler,

  update: (async (req, res) => {
    const company = await companiesService.update(req.user!, req.body);
    res.json(company);
  }) as RequestHandler,

  monthlyMetrics: (async (req, res) => {
    res.json(await companiesService.monthlyMetrics(req.user!));
  }) as RequestHandler,

  setLogo: (async (req, res) => {
    res.json(await companiesService.setLogo(req.user!, req.file));
  }) as RequestHandler,

  updateSettings: (async (req, res) => {
    res.json(await companiesService.updateSettings(req.user!, req.body));
  }) as RequestHandler,
};
