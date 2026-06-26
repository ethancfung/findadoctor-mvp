import { describe, expect, it } from "vitest";
import { buildAvailabilityCallPlan, chooseScriptArm, SCRIPT_ARMS } from "@/adapters/callProvider";

describe("call script arms", () => {
  it("selects named and control arms by 50/50 threshold", () => {
    expect(chooseScriptArm(() => 0.49)).toBe("named");
    expect(chooseScriptArm(() => 0.5)).toBe("control");
  });

  it("builds the named arm", () => {
    const plan = buildAvailabilityCallPlan(() => 0.25);

    expect(plan.scriptArm).toBe("named");
    expect(plan.script).toBe(SCRIPT_ARMS.named);
  });

  it("builds the control arm", () => {
    const plan = buildAvailabilityCallPlan(() => 0.75);

    expect(plan.scriptArm).toBe("control");
    expect(plan.script).toBe(SCRIPT_ARMS.control);
  });
});
