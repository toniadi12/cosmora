import type { RequestHandler } from "express";
import { libraryService } from "./library.service.js";

export const libraryController = {
  list: (async (req, res) => {
    res.json(await libraryService.list(req.user!));
  }) as RequestHandler,

  upload: (async (req, res) => {
    res.status(201).json(await libraryService.createFromUpload(req.user!, req.file));
  }) as RequestHandler,
};
