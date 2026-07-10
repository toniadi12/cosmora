import type { RequestHandler } from "express";
import { platformService } from "./platform.service.js";

export const platformController = {
  overview: (async (_req, res) => {
    res.json(await platformService.overview());
  }) as RequestHandler,

  companies: (async (_req, res) => {
    res.json(await platformService.listCompanies());
  }) as RequestHandler,

  users: (async (_req, res) => {
    res.json(await platformService.listUsers());
  }) as RequestHandler,

  billing: (async (_req, res) => {
    res.json(await platformService.billing());
  }) as RequestHandler,

  analytics: (async (_req, res) => {
    res.json(await platformService.analytics());
  }) as RequestHandler,

  getSettings: (async (_req, res) => {
    res.json(await platformService.getSettings());
  }) as RequestHandler,

  saveSettings: (async (req, res) => {
    res.json(await platformService.saveSettings(req.body));
  }) as RequestHandler,

  monthlyMetrics: (async (_req, res) => {
    res.json(await platformService.monthlyMetrics());
  }) as RequestHandler,
};
