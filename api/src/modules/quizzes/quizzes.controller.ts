import type { RequestHandler } from "express";
import { quizzesService } from "./quizzes.service.js";

const courseId = (req: Parameters<RequestHandler>[0]) => String(req.params.courseId);

export const quizzesController = {
  getForBuilder: (async (req, res) => {
    res.json(await quizzesService.getForBuilder(req.user!, courseId(req)));
  }) as RequestHandler,

  getForTaking: (async (req, res) => {
    res.json(await quizzesService.getForTaking(req.user!, courseId(req)));
  }) as RequestHandler,

  upsert: (async (req, res) => {
    res.json(await quizzesService.upsert(req.user!, courseId(req), req.body));
  }) as RequestHandler,

  submit: (async (req, res) => {
    res.status(201).json(await quizzesService.submit(req.user!, courseId(req), req.body));
  }) as RequestHandler,

  myAttempts: (async (req, res) => {
    res.json(await quizzesService.myAttempts(req.user!, courseId(req)));
  }) as RequestHandler,
};
