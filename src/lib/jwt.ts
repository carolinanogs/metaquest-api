import jwt from "jsonwebtoken";
import { env } from "./env.js";

type JwtPayload = {
  sub: string;
};

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}
