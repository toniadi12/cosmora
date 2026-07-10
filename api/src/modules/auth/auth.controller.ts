import type { RequestHandler } from "express";
import { authService } from "./auth.service.js";

export const authController = {
  register: (async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  }) as RequestHandler,

  login: (async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  }) as RequestHandler,

  me: ((req, res) => {
    res.json({ user: req.user });
  }) as RequestHandler,
};
