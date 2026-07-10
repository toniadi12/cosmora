import type { RequestHandler } from "express";
import { competenciesService } from "./competencies.service.js";

const p = (v: unknown) => String(v);

export const competenciesController = {
  list: (async (req, res) => {
    res.json(await competenciesService.list(req.user!));
  }) as RequestHandler,
  create: (async (req, res) => {
    res.status(201).json(await competenciesService.create(req.user!, req.body));
  }) as RequestHandler,
  update: (async (req, res) => {
    res.json(await competenciesService.update(req.user!, p(req.params.id), req.body));
  }) as RequestHandler,
  remove: (async (req, res) => {
    await competenciesService.remove(req.user!, p(req.params.id));
    res.status(204).end();
  }) as RequestHandler,

  listRequirements: (async (req, res) => {
    res.json(await competenciesService.listRequirements(req.user!));
  }) as RequestHandler,
  upsertRequirement: (async (req, res) => {
    res.status(201).json(await competenciesService.upsertRequirement(req.user!, req.body));
  }) as RequestHandler,
  removeRequirement: (async (req, res) => {
    await competenciesService.removeRequirement(req.user!, p(req.params.id));
    res.status(204).end();
  }) as RequestHandler,

  listAssessments: (async (req, res) => {
    res.json(await competenciesService.listAssessments(req.user!));
  }) as RequestHandler,
  createAssessment: (async (req, res) => {
    res.status(201).json(await competenciesService.createAssessment(req.user!, req.body));
  }) as RequestHandler,

  getCourseCompetencies: (async (req, res) => {
    res.json(await competenciesService.getCourseCompetencies(req.user!, p(req.params.courseId)));
  }) as RequestHandler,
  setCourseCompetencies: (async (req, res) => {
    res.json(
      await competenciesService.setCourseCompetencies(req.user!, p(req.params.courseId), req.body.competencyIds),
    );
  }) as RequestHandler,

  gaps: (async (req, res) => {
    const department = req.query.department ? p(req.query.department) : undefined;
    res.json(await competenciesService.gaps(req.user!, department));
  }) as RequestHandler,
  recommendations: (async (req, res) => {
    res.json(await competenciesService.recommendations(req.user!, p(req.query.userId ?? "")));
  }) as RequestHandler,

  templates: (async (req, res) => {
    res.json(await competenciesService.listTemplates(req.user!));
  }) as RequestHandler,
};
