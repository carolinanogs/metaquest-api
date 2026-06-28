import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../lib/http.js";
import { verifyToken } from "../lib/jwt.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authMiddleware(request: Request, _response: Response, next: NextFunction) {
  const header = request.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) throw new ApiError(401, "Sessão inválida ou expirada.");

  try {
    const payload = verifyToken(token);
    request.userId = payload.sub;
    next();
  } catch {
    throw new ApiError(401, "Sessão inválida ou expirada.");
  }
}

export function requireUserId(request: Request) {
  if (!request.userId) throw new ApiError(401, "Sessão inválida ou expirada.");
  return request.userId;
}
