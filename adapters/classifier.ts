import type { ClassifiedStatus } from "@/lib/types";

const allowed = new Set(["accepting", "waitlist", "not_accepting", "no_answer"]);

export async function classifyWithProvider(transcript: string): Promise<ClassifiedStatus> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  void transcript;
  throw new Error("OpenAI classifier adapter is intentionally stubbed until API setup");
}

export function coerceProviderStatus(value: string): ClassifiedStatus {
  const clean = value.trim();
  if (!allowed.has(clean)) throw new Error(`Invalid classifier response: ${clean}`);
  return clean as ClassifiedStatus;
}
