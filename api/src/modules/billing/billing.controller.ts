import type { RequestHandler } from "express";
import { billingService } from "./billing.service.js";

export const billingController = {
  getSubscription: (async (req, res) => {
    res.json(await billingService.getSubscription(req.user!));
  }) as RequestHandler,

  changePlan: (async (req, res) => {
    res.json(await billingService.changePlan(req.user!, req.body));
  }) as RequestHandler,

  listInvoices: (async (req, res) => {
    res.json(await billingService.listInvoices(req.user!));
  }) as RequestHandler,
};
