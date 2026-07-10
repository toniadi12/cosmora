import type { RequestHandler } from "express";
import { coursesService } from "./courses.service.js";
import { listCoursesQuery } from "./courses.schema.js";

const p = (v: unknown) => String(v);

export const coursesController = {
  list: (async (req, res) => {
    const filters = listCoursesQuery.parse(req.query);
    res.json(await coursesService.list(req.user!, filters));
  }) as RequestHandler,

  get: (async (req, res) => {
    res.json(await coursesService.get(req.user!, p(req.params.id)));
  }) as RequestHandler,

  analyticsMine: (async (req, res) => {
    res.json(await coursesService.analyticsMine(req.user!));
  }) as RequestHandler,

  create: (async (req, res) => {
    res.status(201).json(await coursesService.create(req.user!, req.body));
  }) as RequestHandler,

  update: (async (req, res) => {
    res.json(await coursesService.update(req.user!, p(req.params.id), req.body));
  }) as RequestHandler,

  remove: (async (req, res) => {
    await coursesService.remove(req.user!, p(req.params.id));
    res.status(204).end();
  }) as RequestHandler,

  addModule: (async (req, res) => {
    res.status(201).json(await coursesService.addModule(req.user!, p(req.params.id), req.body));
  }) as RequestHandler,

  updateModule: (async (req, res) => {
    res.json(await coursesService.updateModule(req.user!, p(req.params.id), p(req.params.moduleId), req.body));
  }) as RequestHandler,

  removeModule: (async (req, res) => {
    await coursesService.removeModule(req.user!, p(req.params.id), p(req.params.moduleId));
    res.status(204).end();
  }) as RequestHandler,

  addLesson: (async (req, res) => {
    res.status(201).json(
      await coursesService.addLesson(req.user!, p(req.params.id), p(req.params.moduleId), req.body),
    );
  }) as RequestHandler,

  updateLesson: (async (req, res) => {
    res.json(
      await coursesService.updateLesson(
        req.user!,
        p(req.params.id),
        p(req.params.moduleId),
        p(req.params.lessonId),
        req.body,
      ),
    );
  }) as RequestHandler,

  removeLesson: (async (req, res) => {
    await coursesService.removeLesson(req.user!, p(req.params.id), p(req.params.moduleId), p(req.params.lessonId));
    res.status(204).end();
  }) as RequestHandler,
};
