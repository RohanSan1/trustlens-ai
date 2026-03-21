export const cloudConfig = {
  provider: "groq",
  proxyUrl: "", // Fill this in with your deployed Cloudflare Worker URL for secure cloud AI.
  apiKey: "", // Optional browser fallback for temporary testing only. Do not ship a real key in the frontend.
  model: "llama-3.3-70b-versatile",
};
