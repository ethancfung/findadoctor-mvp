import { describe, expect, it } from "vitest";
import { recalculateStatusFromReports } from "@/services/reports";

describe("recalculateStatusFromReports", () => {
  it("uses the majority of the latest 10 reports", () => {
    const reports = Array.from({ length: 12 }, (_, index) => ({
      reportedStatus: index < 7 ? "not_accepting" as const : "accepting" as const,
      reportedAt: new Date(Date.UTC(2026, 0, index + 1)).toISOString()
    }));

    expect(recalculateStatusFromReports(reports)).toBe("accepting");
  });
});
