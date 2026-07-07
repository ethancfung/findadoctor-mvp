import { classifyWithProvider } from "@/adapters/classifier";
import type { ClassifiedStatus } from "@/lib/types";

export type ClassificationInput = {
  transcript: string;
  voicemail?: boolean;
  noAnswer?: boolean;
};

export async function classifyTranscript(input: string | ClassificationInput): Promise<ClassifiedStatus> {
  const normalized = typeof input === "string" ? { transcript: input } : input;
  if (normalized.voicemail || normalized.noAnswer) return "no_answer";

  const keywordResult = keywordFallback(normalized.transcript);
  if (keywordResult) return keywordResult;

  try {
    return await classifyWithProvider(normalized.transcript);
  } catch {
    return "no_answer";
  }
}

export function keywordFallback(transcript: string): ClassifiedStatus | null {
  const text = transcript.trim().toLowerCase();
  if (!text || /\b(no answer|voicemail)\b/.test(text)) return "no_answer";
  if (/\bno problem\b/.test(text)) return null;

  const matches = new Set<ClassifiedStatus>();
  if (/\b(waitlist|wait list|waiting list)\b/.test(text)) matches.add("waitlist");
  if (/\b(not accepting|not taking|we'?re full|we are full|no new patients)\b/.test(text)) {
    matches.add("not_accepting");
  }
  if (/\b(yes we are|we are accepting|we'?re accepting|we are taking|we'?re taking|taking new patients)\b/.test(text)) {
    matches.add("accepting");
  }

  return matches.size === 1 ? [...matches][0] : null;
}
