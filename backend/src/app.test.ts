import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "./app.js";

describe("GET /api/health", () => {
  it("answers with status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("protected routes", () => {
  it("GET /api/me answers 401 without a login", async () => {
    const res = await request(app).get("/api/me");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Not logged in" });
  });

  it("GET /api/cards answers 401 without a login", async () => {
    const res = await request(app).get("/api/cards");
    expect(res.status).toBe(401);
  });
});
