import "server-only";

const MISTRAL_URL = "https://api.mistral.ai/v1/chat/completions";

export function normalizeMistralContent(content: unknown): string {
  if (!content) return "";
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((c) => (typeof c === "string" ? c : c?.text ?? ""))
      .join(" ")
      .trim();
  }
  return String(content).trim();
}

export async function callMistral(
  model: string,
  prompt: string,
  {
    retries = 2,
    timeoutMs = 15000,
    maxPromptChars = 6000,
  }: { retries?: number; timeoutMs?: number; maxPromptChars?: number } = {}
): Promise<string> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) throw new Error("MISTRAL_API_KEY manquant");

  const content =
    prompt.length > maxPromptChars ? prompt.slice(-maxPromptChars) : prompt;

  let lastError: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(MISTRAL_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content }],
          max_tokens: 400,
          temperature: 0,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.status === 429 || res.status >= 500) {
        throw new Error(`Mistral HTTP ${res.status}`);
      }
      if (!res.ok) {
        throw Object.assign(new Error(`Mistral HTTP ${res.status}`), {
          fatal: true,
        });
      }

      const data = await res.json();
      return normalizeMistralContent(data?.choices?.[0]?.message?.content);
    } catch (err) {
      lastError = err;
      if ((err as { fatal?: boolean }).fatal || attempt === retries) break;
      await new Promise((r) => setTimeout(r, 500 * 2 ** (attempt - 1)));
    }
  }

  throw new Error(
    `Mistral indisponible : ${(lastError as Error)?.message ?? "erreur inconnue"}`
  );
}
