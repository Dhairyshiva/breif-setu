import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGroq } from "@ai-sdk/groq";

export interface AiProviderStatus {
  configured: boolean;
  provider: "groq" | "google" | "anthropic" | "none";
  modelName: string;
  notice?: string;
}

export function getAiProviderStatus(): AiProviderStatus {
  const preferred = (process.env.AI_PROVIDER ?? "groq").toLowerCase();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  if ((preferred === "groq" || !preferred) && groqKey) {
    return {
      configured: true,
      provider: "groq",
      modelName: process.env.AI_MODEL?.trim() || "openai/gpt-oss-120b",
    };
  }

  if (preferred === "anthropic" && anthropicKey) {
    return {
      configured: true,
      provider: "anthropic",
      modelName: process.env.AI_MODEL?.trim() || "claude-3-5-sonnet-latest",
    };
  }

  if (googleKey) {
    return {
      configured: true,
      provider: "google",
      modelName: process.env.AI_MODEL?.trim() || "gemini-2.5-flash",
    };
  }

  if (groqKey) {
    return {
      configured: true,
      provider: "groq",
      modelName: process.env.AI_MODEL?.trim() || "openai/gpt-oss-120b",
    };
  }

  if (anthropicKey) {
    return {
      configured: true,
      provider: "anthropic",
      modelName: process.env.AI_MODEL?.trim() || "claude-3-5-sonnet-latest",
    };
  }

  return {
    configured: false,
    provider: "none",
    modelName: "deterministic-fallback",
    notice:
      "AI provider key (GROQ_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY, or ANTHROPIC_API_KEY) is not configured.",
  };
}

export function getLanguageModel() {
  const status = getAiProviderStatus();
  if (!status.configured) return null;

  if (status.provider === "groq") {
    const groq = createGroq({
      apiKey: process.env.GROQ_API_KEY,
    });
    return { model: groq(status.modelName), status };
  }

  if (status.provider === "google") {
    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    return { model: google(status.modelName), status };
  }

  const anthropic = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
  return { model: anthropic(status.modelName), status };
}
