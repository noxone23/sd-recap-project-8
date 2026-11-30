import { defineConfig } from "vitest/config";

// dummy values, so the tests never depend on backend/.env or a real database
export default defineConfig({
  test: {
    env: {
      MONGODB_URI: "mongodb://localhost:27017/flashcards-test",
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-123",
      BETTER_AUTH_URL: "http://localhost:5173",
      GITHUB_CLIENT_ID: "test-client-id",
      GITHUB_CLIENT_SECRET: "test-client-secret",
    },
  },
});
