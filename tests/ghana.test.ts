import { describe, expect, it } from "vitest";
import { GHANA_PHONE_REGEX, GHANA_REGIONS } from "../src/lib/ghana";
import { DonorStatuses, MatchStatuses, labelFor } from "../src/lib/status";

describe("Ghana context helpers", () => {
  it("includes the 16 Ghanaian regions", () => {
    expect(GHANA_REGIONS).toHaveLength(16);
    expect(GHANA_REGIONS.map((r) => r.name)).toContain("Greater Accra");
  });

  it("uses Ghana phone format", () => {
    expect(GHANA_PHONE_REGEX.test("+233200000000")).toBe(true);
  });

  it("labels match status as clinical review required", () => {
    expect(labelFor(MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED)).toContain(
      "Clinical Review",
    );
    expect(labelFor(DonorStatuses.REGISTERED_AWAITING_VERIFICATION)).toContain(
      "Awaiting Verification",
    );
  });
});
