import { Router } from "express";
import { asyncHandler } from "../lib/http.js";
import { authMiddleware, requireUserId } from "../middleware/auth.js";
import { changePassword, forgotPassword, getMe, loginUser, registerUser } from "../services/auth.service.js";

export const authRoutes = Router();

authRoutes.post(
  "/register",
  asyncHandler(async (request, response) => {
    const result = await registerUser(request.body);
    response.status(201).json(result);
  }),
);

authRoutes.post(
  "/login",
  asyncHandler(async (request, response) => {
    const result = await loginUser(request.body);
    response.json(result);
  }),
);

authRoutes.post("/logout", (_request, response) => {
  response.json({ message: "Logout realizado." });
});

authRoutes.get(
  "/me",
  authMiddleware,
  asyncHandler(async (request, response) => {
    const user = await getMe(requireUserId(request));
    response.json(user);
  }),
);

authRoutes.post(
  "/forgot-password",
  asyncHandler(async (request, response) => {
    const result = await forgotPassword(request.body?.email);
    response.json(result);
  }),
);

authRoutes.post(
  "/change-password",
  authMiddleware,
  asyncHandler(async (request, response) => {
    const result = await changePassword(requireUserId(request), request.body);
    response.json(result);
  }),
);
