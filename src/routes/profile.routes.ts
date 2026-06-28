import { Router } from "express";
import { asyncHandler } from "../lib/http.js";
import { authMiddleware, requireUserId } from "../middleware/auth.js";
import { getProfile, updateProfile } from "../services/profile.service.js";

export const profileRoutes = Router();

profileRoutes.use(authMiddleware);

profileRoutes.get(
  "/",
  asyncHandler(async (request, response) => {
    const profile = await getProfile(requireUserId(request));
    response.json(profile);
  }),
);

profileRoutes.patch(
  "/",
  asyncHandler(async (request, response) => {
    const profile = await updateProfile(requireUserId(request), request.body);
    response.json(profile);
  }),
);
