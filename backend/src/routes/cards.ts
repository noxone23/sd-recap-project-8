import { Router } from "express";
import { Card, toCardResponse } from "../models/Card.js";

export const cardsRouter = Router();

cardsRouter.post("/", async (req, res) => {
  const { question, answer, topic = "" } = req.body ?? {};

  if (typeof question !== "string" || question.trim() === "") {
    res.status(400).json({ error: "Question is required" });
    return;
  }
  if (question.trim().length > 200) {
    res.status(400).json({ error: "Question must be at most 200 characters" });
    return;
  }
  if (typeof answer !== "string" || answer.trim() === "") {
    res.status(400).json({ error: "Answer is required" });
    return;
  }
  if (answer.trim().length > 500) {
    res.status(400).json({ error: "Answer must be at most 500 characters" });
    return;
  }
  if (typeof topic !== "string" || topic.trim().length > 40) {
    res
      .status(400)
      .json({ error: "Topic must be a text of at most 40 characters" });
    return;
  }

  const card = await Card.create({
    question: question.trim(),
    answer: answer.trim(),
    topic: topic.trim(),
    userId: res.locals.user.id,
  });

  res.status(201).json(toCardResponse(card));
});

cardsRouter.get("/", async (req, res) => {
  const cards = await Card.find({ userId: res.locals.user.id }).sort({
    _id: -1,
  });

  res.json(cards.map(toCardResponse));
});
