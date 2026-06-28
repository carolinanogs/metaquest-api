import { Router } from "express";
import { asyncHandler } from "../lib/http.js";
import { authMiddleware, requireUserId } from "../middleware/auth.js";
import {
  completeLongTermGoal,
  createGoal,
  deleteGoal,
  listGoals,
  setGoalProgress,
  toggleDailyGoal,
  updateGoal,
} from "../services/goals.service.js";

export const goalsRoutes = Router();

goalsRoutes.use(authMiddleware);

function routeId(value: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

goalsRoutes.get(
  "/",
  asyncHandler(async (request, response) => {
    const goals = await listGoals(requireUserId(request));
    response.json(goals);
  }),
);

goalsRoutes.post(
  "/",
  asyncHandler(async (request, response) => {
    const goal = await createGoal(requireUserId(request), request.body);
    response.status(201).json(goal);
  }),
);

goalsRoutes.patch(
  "/:id",
  asyncHandler(async (request, response) => {
    const goal = await updateGoal(requireUserId(request), routeId(request.params.id), request.body);
    response.json(goal);
  }),
);

goalsRoutes.delete(
  "/:id",
  asyncHandler(async (request, response) => {
    const result = await deleteGoal(requireUserId(request), routeId(request.params.id));
    response.json(result);
  }),
);

goalsRoutes.post(
  "/:id/complete-daily",
  asyncHandler(async (request, response) => {
    const result = await toggleDailyGoal(requireUserId(request), routeId(request.params.id));
    response.json(result);
  }),
);

goalsRoutes.post(
  "/:id/complete-long-term",
  asyncHandler(async (request, response) => {
    const result = await completeLongTermGoal(requireUserId(request), routeId(request.params.id));
    response.json(result);
  }),
);

goalsRoutes.patch(
  "/:id/progress",
  asyncHandler(async (request, response) => {
    const goal = await setGoalProgress(requireUserId(request), routeId(request.params.id), request.body?.progress);
    response.json(goal);
  }),
);
