const OpenAI = require("openai");
const config = require("../../../config/ai.config");

const client = new OpenAI({
  apiKey: config.apiKey,
  baseURL: config.baseURL,
  maxRetries: 3,
  timeout: 30000,
});

// Every provider file exports generate() with this exact input and output shape.
async function generate({ model, system, prompt, temperature, maxTokens }) {
  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: prompt },
    ],
    temperature,
    max_tokens: maxTokens,
  });

  const u = completion.usage || {};
  const inputTokens = u.prompt_tokens || 0;
  const outputTokens = u.completion_tokens || 0;

  return {
    text: (completion.choices[0]?.message?.content || "").trim(),
    usage: {
      inputTokens,
      outputTokens,
      totalTokens: u.total_tokens || inputTokens + outputTokens,
    },
  };
}

module.exports = { generate };