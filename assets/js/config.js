export const cloudConfig = {
  provider: "groq",
  proxyUrl: "https://trustlens-groq-proxy.rohan5commit.workers.dev", // Production-safe cloud AI proxy.
  apiKey: "", // Optional browser fallback for temporary testing only. Do not ship a real key in the frontend.
  model: "llama-3.3-70b-versatile",
};
