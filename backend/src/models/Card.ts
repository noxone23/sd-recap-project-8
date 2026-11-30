import { model, Schema } from "mongoose";

const cardSchema = new Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  topic: { type: String, default: "" },
  known: { type: Boolean, default: false },
  // id of the Better Auth user who owns the card
  userId: { type: String, required: true, index: true },
});

export const Card = model("Card", cardSchema);

// a card as the API sends it: no _id, __v and owner
export function toCardResponse(card: {
  id: string;
  question: string;
  answer: string;
  topic?: string | null;
  known?: boolean | null;
}) {
  return {
    id: card.id,
    question: card.question,
    answer: card.answer,
    topic: card.topic ?? "",
    known: card.known ?? false,
  };
}