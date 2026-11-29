/**
 * Server-only OmniRoute Cloud adapter.
 *
 * IMPORTANT:
 * - Import this module only from trusted server code.
 * - Never expose OMNIROUTE_API_KEY through Vite or any VITE_* variable.
 * - Callers must authenticate the user and enforce tenant, subscription,
 *   credit and rate-limit policies BEFORE invoking this adapter.
 */

export type OmniRouteMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type OmniRouteChatOptions = {
  messages: OmniRouteMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
};

type OmniRouteChatResponse = {
  id?: string;
  model?: string;
  choices?: Array<{
    message?: { role?: string; content?: string | null };
    finish_reason?: string | null;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: { message?: string; type?: string; code?: string };
};

function getConfig() {
  const rawBaseUrl = process.env.OMNIROUTE_BASE_URL;
  const apiKey = process.env.OMNIROUTE_API_KEY;
  const defaultModel = process.env.OMNIROUTE_MODEL;

  if (!rawBaseUrl || !apiKey || !defaultModel) {
    throw new Error("AI gateway is not configured on the server.");
  }

  let parsed: URL;
  try {
    parsed = new URL(rawBaseUrl);
  } catch {
    throw new Error("AI gateway base URL is invalid.");
  }

  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  if (parsed.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && isLocal)) {
    throw new Error("AI gateway must use HTTPS outside local development.");
  }

  const baseUrl = rawBaseUrl.replace(/\/+$/, "");
  if (!baseUrl.endsWith("/v1")) {
    throw new Error("AI gateway base URL must end with /v1.");
  }

  const timeoutMs = Number(process.env.AI_GATEWAY_TIMEOUT_MS || 30000);
  const maxOutputTokens = Number(process.env.AI_MAX_OUTPUT_TOKENS || 2048);

  return {
    baseUrl,
    apiKey,
    defaultModel,
    timeoutMs: Number.isFinite(timeoutMs) ? Math.min(Math.max(timeoutMs, 1000), 120000) : 30000,
    maxOutputTokens: Number.isFinite(maxOutputTokens)
      ? Math.min(Math.max(Math.floor(maxOutputTokens), 1), 8192)
      : 2048,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const config = getConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      // Do not expose upstream payloads or credentials to browser clients/logs.
      throw new Error(`AI gateway request failed (HTTP ${response.status}).`);
    }
    return payload as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("AI gateway request timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/** Verify the Cloud endpoint and retrieve the models available to this instance. */
export async function listOmniRouteModels(): Promise<unknown> {
  return request("/models", { method: "GET" });
}

/**
 * Send a non-streaming chat completion.
 * Subscription, workspace isolation, credits and request-rate checks are
 * intentionally the responsibility of the authenticated backend route.
 */
export async function createOmniRouteChatCompletion(
  options: OmniRouteChatOptions,
): Promise<{
  text: string;
  model: string | null;
  usage: OmniRouteChatResponse["usage"];
}> {
  if (!options.messages.length) {
    throw new Error("At least one chat message is required.");
  }

  const config = getConfig();
  const payload = await request<OmniRouteChatResponse>("/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model: options.model || config.defaultModel,
      messages: options.messages,
      temperature: options.temperature ?? 0.4,
      max_tokens: Math.min(
        Math.max(Math.floor(options.maxTokens ?? config.maxOutputTokens), 1),
        config.maxOutputTokens,
      ),
      stream: false,
    }),
  });

  const text = payload.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("AI gateway returned an empty or unsupported response.");
  }

  return {
    text,
    model: payload.model ?? null,
    usage: payload.usage,
  };
}
