import cors from "cors";
import express from "express";
import { env } from "./lib/env.js";
import { errorHandler } from "./lib/http.js";
import { authRoutes } from "./routes/auth.routes.js";
import { docsRoutes } from "./routes/docs.routes.js";
import { goalsRoutes } from "./routes/goals.routes.js";
import { profileRoutes } from "./routes/profile.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  }),
);
app.use(express.json());

app.get("/", (_request, response) => {
  response.redirect("/docs");
});

app.use("/docs", docsRoutes);

app.get("/health", (_request, response) => {
  response.json({ status: "ok", service: "metaquest-backend" });
});

app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
app.use("/goals", goalsRoutes);

app.use(errorHandler);
