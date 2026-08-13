import { describe, expect, it } from "vitest";
import {
  DEFAULT_MATCHING_CONFIG,
  evaluatePreliminaryMatch,
} from "../src/lib/matching";

const verifiedAccraKidney = {
  donorId: "d1",
  status: "VERIFIED_DONOR",
  regionId: "greater-accra",
  intendedOrganCodes: ["KIDNEY", "LIVER"],
  withdrawn: false,
};

const kidneyAccraCase = {
  organCode: "KIDNEY",
  regionId: "greater-accra",
};

describe("preliminary matching filter", () => {
  it("marks a verified same-region donor with the stated organ as eligible", () => {
    const result = evaluatePreliminaryMatch(verifiedAccraKidney, kidneyAccraCase);
    expect(result.eligible).toBe(true);
    expect(result.score).toBe(100);
    expect(result.factors.every((factor) => factor.matched)).toBe(true);
  });

  it("rejects an unverified donor when verification is required", () => {
    const result = evaluatePreliminaryMatch(
      { ...verifiedAccraKidney, status: "REGISTERED_AWAITING_VERIFICATION" },
      kidneyAccraCase,
    );
    expect(result.eligible).toBe(false);
    expect(result.factors.find((f) => f.code === "VERIFIED_STATUS")?.matched).toBe(false);
  });

  it("rejects a different organ preference", () => {
    const result = evaluatePreliminaryMatch(
      { ...verifiedAccraKidney, intendedOrganCodes: ["HEART"] },
      kidneyAccraCase,
    );
    expect(result.eligible).toBe(false);
  });

  it("rejects a withdrawn donor", () => {
    const result = evaluatePreliminaryMatch(
      { ...verifiedAccraKidney, withdrawn: true, status: "WITHDRAWN" },
      kidneyAccraCase,
    );
    expect(result.eligible).toBe(false);
  });

  it("rejects a different region when same-region is required", () => {
    const result = evaluatePreliminaryMatch(
      { ...verifiedAccraKidney, regionId: "ashanti" },
      kidneyAccraCase,
    );
    expect(result.eligible).toBe(false);
  });

  it("can allow another region when that rule is turned off", () => {
    const result = evaluatePreliminaryMatch(
      { ...verifiedAccraKidney, regionId: "ashanti" },
      kidneyAccraCase,
      { ...DEFAULT_MATCHING_CONFIG, requireSameRegion: false },
    );
    expect(result.eligible).toBe(true);
  });
});
