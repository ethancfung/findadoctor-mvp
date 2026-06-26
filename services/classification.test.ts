import { describe, expect, it } from "vitest";
import { keywordFallback } from "@/services/classification";

describe("keywordFallback", () => {
  it("classifies waitlist before generic no", () => {
    expect(keywordFallback("No doctors open today, but we can add you to the wait list.")).toBe("waitlist");
  });

  it("classifies full clinics as not accepting", () => {
    expect(keywordFallback("The practice is full right now.")).toBe("not_accepting");
  });

  it("classifies positive answers", () => {
    expect(keywordFallback("Yes, we are taking new patients.")).toBe("accepting");
  });
});
