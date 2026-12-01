import { Router } from "express";
import mongoose from "mongoose";
import { Card, toCardResponse } from "../models/Card.js";

export const cardsRouter = Router();

function parseCardInput(body: unknown) {
  const {
    question,
    answer,
    topic = "",
  } = (body ?? {}) as Record<string, unknown>;

  if (typeof question !== "string" || question.trim() === "") {
    return { error: "Question is required" };
  }
  if (question.trim().length > 200) {
    return { error: "Question must be at most 200 characters" };
  }
  if (typeof answer !== "string" || answer.trim() === "") {
    return { error: "Answer is required" };
  }
  if (answer.trim().length > 500) {
    return { error: "Answer must be at most 500 characters" };
  }
  if (typeof topic !== "string" || topic.trim().length > 40) {
    return { error: "Topic must be a text of at most 40 characters" };
  }

  return {
    data: {
      question: question.trim(),
      answer: answer.trim(),
      topic: topic.trim(),
    },
  };
}

cardsRouter.post("/", async (req, res) => {
  const parsed = parseCardInput(req.body);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const card = await Card.create({
    ...parsed.data,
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

cardsRouter.put("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  const parsed = parseCardInput(req.body);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const { known } = req.body;
  if (typeof known !== "boolean") {
    res.status(400).json({ error: "Known must be true or false" });
    return;
  }

  const card = await Card.findOneAndUpdate(
    { _id: id, userId: res.locals.user.id },
    { ...parsed.data, known },
    { new: true },
  );
  if (!card) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  res.json(toCardResponse(card));
});

cardsRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  const card = await Card.findOneAndDelete({
    _id: id,
    userId: res.locals.user.id,
  });
  if (!card) {
    res.status(404).json({ error: "Card not found" });
    return;
  }

  res.status(204).send();
});