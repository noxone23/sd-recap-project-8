import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";
import { requireAuth } from "./middleware/requireAuth.js";
import { cardsRouter } from "./routes/cards.js";

export const app = express();

// Better Auth reads the request body itself, so it comes before express.json()
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/me", requireAuth, (_req, res) => {
  const { name, email, image } = res.locals.user;
  res.json({ name, email, image });
});

// every card route needs a login
app.use("/api/cards", requireAuth, cardsRouter);

const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Not found" });
};

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = typeof err?.status === "number" ? err.status : 500;
  const message = status === 500 ? "Internal server error" : err.message;
  if (status === 500) console.error(err);
  res.status(status).json({ error: message });
};

app.use(notFound);
app.use(errorHandler);
