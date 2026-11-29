const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const KEY = (process.env.NVIDIA_API_KEY || "").trim();
const MODELS = [
  "nvidia/nemotron-3.5-bolt-e4b",
  "poolside/laguna-xs-2.1",
  "minimaxai/minimax-m3.1-flash",
];

const SYSTEM = `You are a product reviewer for an Indian shopping app.
Write a concise, objective verdict (2 to 4 sentences) on the product's quality based purely on the attributes given.
Rules: do not mention price or platforms, do not invent specs, be direct and factual, return ONLY the verdict text with no markdown or preamble.`;

const PROMPT = `Product: Minimalist 10% Niacinamide Face Serum (Minimalist). Ingredients: Niacinamide (Pore minimiser, brightening), Zinc PCA (Sebum control), Glycerin (Humectant, moisturising). Suitable for: oily, combination, normal.`;

(async () => {
  for (const model of MODELS) {
    const start = Date.now();
    try {
      const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: PROMPT },
          ],
          temperature: 0.3,
          max_tokens: 500,
        }),
        signal: AbortSignal.timeout(60000),
      });
      const data = await res.json();
      console.log(`\n=== ${model} | ${res.status} | ${Date.now() - start}ms ===`);
      console.log(data.choices?.[0]?.message?.content ?? JSON.stringify(data));
      console.log("usage:", JSON.stringify(data.usage));
    } catch (err) {
      console.log(`\n=== ${model} | ERR ${err.message} ===`);
    }
  }
})();