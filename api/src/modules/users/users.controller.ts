import type { RequestHandler } from "express";
import { usersService } from "./users.service.js";
import { listUsersQuery } from "./users.schema.js";

export const usersController = {
  list: (async (req, res) => {
    const filters = listUsersQuery.parse(req.query);
    const users = await usersService.list(req.user!, filters);
    res.json(users);
  }) as RequestHandler,

  team: (async (req, res) => {
    const team = await usersService.listTeam(req.user!);
    res.json(team);
  }) as RequestHandler,

  streak: (async (req, res) => {
    res.json(await usersService.streak(req.user!));
  }) as RequestHandler,

  updateSelf: (async (req, res) => {
    res.json(await usersService.updateSelf(req.user!, req.body.name));
  }) as RequestHandler,

  get: (async (req, res) => {
    const user = await usersService.get(req.user!, String(req.params.id));
    res.json(user);
  }) as RequestHandler,

  invite: (async (req, res) => {
    const user = await usersService.invite(req.user!, req.body);
    res.status(201).json(user);
  }) as RequestHandler,

  update: (async (req, res) => {
    const user = await usersService.update(req.user!, String(req.params.id), req.body);
    res.json(user);
  }) as RequestHandler,
};
