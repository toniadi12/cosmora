import type { RequestHandler } from "express";
import { enrollmentsService } from "./enrollments.service.js";
import { listEnrollmentsQuery } from "./enrollments.schema.js";

export const enrollmentsController = {
  assign: (async (req, res) => {
    res.status(201).json(await enrollmentsService.assign(req.user!, req.body));
  }) as RequestHandler,

  listMine: (async (req, res) => {
    res.json(await enrollmentsService.listMine(req.user!));
  }) as RequestHandler,

  list: (async (req, res) => {
    const filters = listEnrollmentsQuery.parse(req.query);
    res.json(await enrollmentsService.list(req.user!, filters));
  }) as RequestHandler,

  updateProgress: (async (req, res) => {
    res.json(await enrollmentsService.updateProgress(req.user!, String(req.params.id), req.body.progress));
  }) as RequestHandler,

  completeLesson: (async (req, res) => {
    res.json(
      await enrollmentsService.completeLesson(req.user!, String(req.params.id), String(req.params.lessonId)),
    );
  }) as RequestHandler,
};
