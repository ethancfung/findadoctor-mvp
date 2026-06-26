import { classifyWithProvider } from "@/adapters/classifier";
import type { ClassifiedStatus } from "@/lib/types";

export async function classifyTranscript(transcript: string): Promise<ClassifiedStatus> {
  try {
    return await classifyWithProvider(transcript);
  } catch {
    return keywordFallback(transcript);
  }
}

export function keywordFallback(transcript: string): ClassifiedStatus {
  const text = transcript.trim().toLowerCase();
  if (!text || text.includes("no answer") || text.includes("voicemail")) return "no_answer";
  if (text.includes("waitlist") || text.includes("wait list")) return "waitlist";
  if (text.includes("not accepting") || text.includes("full") || /\bno\b/.test(text)) return "not_accepting";
  if (text.includes("yes") || text.includes("accepting") || text.includes("taking")) return "accepting";
  return "no_answer";
}
