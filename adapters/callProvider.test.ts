import { describe, expect, it } from "vitest";
import { buildAvailabilityCallPlan, chooseScriptArm, SCRIPT_ARMS } from "@/adapters/callProvider";

describe("call script arms", () => {
  it("selects named_full and named_soft arms by 50/50 threshold", () => {
    expect(chooseScriptArm(() => 0.49)).toBe("named_full");
    expect(chooseScriptArm(() => 0.5)).toBe("named_soft");
  });

  it("builds the named_full arm", () => {
    const plan = buildAvailabilityCallPlan(() => 0.25);

    expect(plan.scriptArm).toBe("named_full");
    expect(plan.script).toBe(SCRIPT_ARMS.named_full);
    expect(plan.script).toContain("automated menu");
  });

  it("builds the named_soft arm", () => {
    const plan = buildAvailabilityCallPlan(() => 0.75);

    expect(plan.scriptArm).toBe("named_soft");
    expect(plan.script).toBe(SCRIPT_ARMS.named_soft);
    expect(plan.script).toContain("this was FindADoctor dot C-A");
  });
});
