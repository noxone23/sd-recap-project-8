import "dotenv/config";
import { app } from "./app.js";
import { connectDb } from "./db.js";

const port = Number(process.env.PORT) || 3001;

await connectDb();

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
