import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "./app.js";
import { auth } from "./auth.js";
import { Card } from "./models/Card.js";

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

describe("POST /api/cards", () => {
  const validCard = {
    question: "What does CORS stand for?",
    answer: "Cross-Origin Resource Sharing",
    topic: "web",
  };

  beforeEach(() => {
    // act as a logged-in user and do not touch the database
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "user-1", name: "Ada" },
    } as never);
    vi.spyOn(Card, "create").mockResolvedValue({
      id: "abc",
      ...validCard,
      known: false,
    } as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a card and answers 201", async () => {
    const res = await request(app).post("/api/cards").send(validCard);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: "abc", ...validCard, known: false });
  });
  it("answers 400 when the question is empty", async () => {
    const res = await request(app)
      .post("/api/cards")
      .send({ ...validCard, question: "   " });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Question is required" });
    expect(Card.create).not.toHaveBeenCalled();
  });
  it("answers 400 when the question is too long", async () => {
    const res = await request(app)
      .post("/api/cards")
      .send({ ...validCard, question: "x".repeat(201) });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Question must be at most 200 characters" });
    expect(Card.create).not.toHaveBeenCalled();
  });
  it("takes the owner from the session, not from the body", async () => {
    await request(app)
      .post("/api/cards")
      .send({ ...validCard, userId: "someone-else" });
    expect(Card.create).toHaveBeenCalledWith({ ...validCard, userId: "user-1" });
  });
});

describe("GET /api/cards (logged in)", () => {
  beforeEach(() => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "user-1", name: "Ada" },
    } as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("answers 200 with only the cards of the logged-in user", async () => {
    const sort = vi.fn().mockResolvedValue([
      { id: "abc", question: "Q", answer: "A", topic: "web", known: false, userId: "user-1", __v: 0 },
    ]);
    vi.spyOn(Card, "find").mockReturnValue({ sort } as never);

    const res = await request(app).get("/api/cards");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: "abc", question: "Q", answer: "A", topic: "web", known: false },
    ]);
    expect(Card.find).toHaveBeenCalledWith({ userId: "user-1" });
    expect(sort).toHaveBeenCalledWith({ _id: -1 });
  });

  it("answers 200 with an empty list when there are no cards", async () => {
    vi.spyOn(Card, "find").mockReturnValue({
      sort: vi.fn().mockResolvedValue([]),
    } as never);

    const res = await request(app).get("/api/cards");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe("DELETE /api/cards/:id (logged in)", () => {
  beforeEach(() => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "user-1", name: "Ada" },
    } as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("answers 404 for the card of another user", async () => {
    // the owner is part of the filter, so a card of someone else is simply not found
    vi.spyOn(Card, "findOneAndDelete").mockResolvedValue(null as never);
    const id = "64b7f0c2a1b2c3d4e5f60718";

    const res = await request(app).delete(`/api/cards/${id}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Card not found" });
    expect(Card.findOneAndDelete).toHaveBeenCalledWith({ _id: id, userId: "user-1" });
  });
});