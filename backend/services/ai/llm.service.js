const config = require("../../config/ai.config");

const providers = {
  "openai-compatible": require("./providers/openaiCompatible.provider"),
  // gemini: require("./providers/gemini.provider"),   // add new providers here
};

const provider = providers[config.provider];
if (!provider) throw new Error(`Unknown AI_PROVIDER "${config.provider}"`);

const calcCost = (model, usage) => {
  const p = config.pricing[model] || { input: 0, output: 0 };
  return (usage.inputTokens * p.input + usage.outputTokens * p.output) / 1_000_000;
};

async function generateText({ task, system, prompt, temperature = 0.3, maxTokens = 500 }) {
  const model = config.models[task];
  if (!model) throw new Error(`No model configured for AI task "${task}"`);

  const result = await provider.generate({ model, system, prompt, temperature, maxTokens });
  return { ...result, model, costUsd: calcCost(model, result.usage) };
}

module.exports = { generateText };