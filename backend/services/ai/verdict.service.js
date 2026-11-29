// services/ai/verdict.service.js
const { generateText } = require("./llm.service");
const Verdict = require("../../models/Verdict");
const computeSpecsHash = require("../../utils/specsHash");

const SYSTEM_INSTRUCTION = `You are a product reviewer for an Indian shopping app.
Given a product's name and its specs/ingredients/nutrition, write a concise, objective verdict —
2 to 4 sentences — on the product's quality based purely on those attributes.

Rules:
- Do not mention price, discounts, or platforms.
- Do not invent specs or claims that weren't provided.
- Be direct and factual, not promotional.
- Return ONLY the verdict text. No headers, no markdown, no preamble, no quotes around it.`;

function buildPrompt(product) {
  const base = `Product: ${product.name} (${product.brand}).`;

  if (product.category === "skincare") {
    const ingredients = (product.skincareIngredients || [])
      .map(i => `${i.name} (${i.function}${i.isHarmful ? ", flagged harmful" : ""})`)
      .join(", ");
    return `${base} Ingredients: ${ingredients || "none listed"}. Suitable for: ${(product.suitableFor || []).join(", ") || "not specified"}.`;
  }

  if (product.category === "food") {
    const n = product.nutrition || {};
    return `${base} Nutrition per ${n.servingSize || "serving"}: ${n.calories ?? "?"} kcal, ${n.protein ?? "?"}g protein, ${n.carbohydrates ?? "?"}g carbs, ${n.sugar ?? "?"}g sugar, ${n.fiber ?? "?"}g fiber, ${n.fat ?? "?"}g fat, ${n.sodium ?? "?"}mg sodium. Ingredients: ${(product.ingredients || []).join(", ") || "none listed"}.`;
  }

  const specs = product.specs instanceof Map ? Object.fromEntries(product.specs) : (product.specs || {});
  return `${base} Specs: ${JSON.stringify(specs)}.`;
}

async function generateAndSaveVerdict(product) {
  const specsHash = computeSpecsHash(product);

  const existing = await Verdict.findOne({ productId: product._id });
  if (existing && existing.specsHash === specsHash) {
    return existing; // no real change, skip the AI call
  }

  const prompt = buildPrompt(product);

  let result;
  try {
    result = await generateText({
      task: "verdict",
      system: SYSTEM_INSTRUCTION,
      prompt,
      temperature: 0.3,
      maxTokens: 500,
    });

    if (!result.text) {
      console.warn(`[verdictGeneration] Empty response for product ${product._id}`);
      return existing || null;
    }
  } catch (err) {
    console.error(`[verdictGeneration] LLM call failed for product ${product._id}:`, err.message);
    return existing || null;
  }

    console.log(`[verdictGeneration] Saved verdict for "${product.name}" (${result.model}, ${result.usage.totalTokens} tokens)`);
  return Verdict.findOneAndUpdate(
    { productId: product._id },
    {
      verdictText: result.text,
      specsHash,
      modelUsed: result.model,
      tokensUsed: result.usage.totalTokens,
      estimatedCostUsd: result.costUsd,
      generatedAt: new Date(),
    },
    { upsert: true, new: true }
  );
}

module.exports = generateAndSaveVerdict;