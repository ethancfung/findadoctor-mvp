import { describe, expect, it } from "vitest";
import { calculateAccuracyScore } from "@/services/accuracy";
import type { UserReport } from "@/lib/types";

const baseReport: UserReport = {
  id: "r",
  clinicId: "c",
  doctorId: null,
  wasAccepted: true,
  reportedStatus: "accepting",
  reportedAt: "2026-06-23T12:00:00.000Z",
  reporterIp: "local"
};

describe("calculateAccuracyScore", () => {
  it("counts accepting and waitlist as agreement for accepted reports", () => {
    expect(calculateAccuracyScore([baseReport, { ...baseReport, id: "r2", wasAccepted: false, reportedStatus: "not_accepting" }], "waitlist")).toBe(50);
  });

  it("hides score when no reports exist", () => {
    expect(calculateAccuracyScore([], "accepting")).toBeNull();
  });
});
