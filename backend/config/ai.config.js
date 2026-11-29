module.exports = {
  provider: process.env.AI_PROVIDER || "openai-compatible",
  baseURL: process.env.AI_BASE_URL,
  apiKey: process.env.AI_API_KEY,

  // task -> model. Add a task here when you add a new AI feature.
  models: {
    categoryDetection: process.env.AI_MODEL_CATEGORY,
    verdict: process.env.AI_MODEL_VERDICT,
  },

  // USD per 1M tokens, keyed by model id. Missing model = free (0).
  // Example: "some-model-id": { input: 0.50, output: 2.00 },
  pricing: {},
};