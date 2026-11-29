const { generateText } = require("./llm.service");

const SYSTEM_INSTRUCTION = `You are a product category classifier for an Indian shopping app.
Given a user's search query, return EXACTLY one word — the product category.

Rules:
- Return "food" for any food, beverage, grocery, snack, drink, or FMCG edible product
- Return "electronics" for any gadget, device, phone, laptop, earphone, TV, or tech product
- Return "skincare" for any serum, moisturiser, face wash, sunscreen, toner, cleanser, 
  cream, lotion, beauty product, haircare product, or any product containing skincare 
  ingredients like niacinamide, retinol, vitamin C, salicylic acid, hyaluronic acid
- Return "unknown" if the query doesn't fit any of the above three categories

Examples:
- "mango juice" → food
- "boat airdopes" → electronics  
- "niacinamide serum" → skincare
- "vitamin c face serum" → skincare
- "cetaphil moisturiser" → skincare
- "nike shoes" → unknown

Respond with ONLY the single word. No explanation. No punctuation.`;

const VALID_CATEGORIES = ["food", "electronics", "skincare"];

const detectCategory = async (query) => {
  try {
    const { text } = await generateText({
      task: "categoryDetection",
      system: SYSTEM_INSTRUCTION,
      prompt: query,
      temperature: 0,
      maxTokens: 50,
    });

    const raw = text.toLowerCase().replace(/[^a-z]/g, "");

    if (!raw) {
      console.warn("[categoryDetection] Empty response for query:", query);
      return "unknown";
    }

    if (VALID_CATEGORIES.includes(raw)) return raw;

    console.warn(`[categoryDetection] Unexpected response: "${raw}" for query: "${query}"`);
    return "unknown";
  } catch (err) {
    console.error("[categoryDetection] LLM call failed:", err.message);
    return "unknown";
  }
};

module.exports = { detectCategory };