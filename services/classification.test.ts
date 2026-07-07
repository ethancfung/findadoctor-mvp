import { describe, expect, it } from "vitest";
import { classifyTranscript, keywordFallback } from "@/services/classification";

describe("keywordFallback", () => {
  it("returns null for ambiguous yes/no wording", () => {
    expect(keywordFallback("No problem, yes we are.")).toBeNull();
  });

  it("classifies full clinics as not accepting", () => {
    expect(keywordFallback("We're full right now.")).toBe("not_accepting");
  });

  it("classifies whole phrase positive answers", () => {
    expect(keywordFallback("Perfect, so you are taking new patients - thanks so much!")).toBe("accepting");
  });

  it("classifies waitlist phrases", () => {
    expect(keywordFallback("Okay, so there's a waiting list - thank you.")).toBe("waitlist");
  });

  it("treats voicemail as no answer", async () => {
    await expect(classifyTranscript({ transcript: "Yes, we are taking patients.", voicemail: true })).resolves.toBe("no_answer");
  });
});
