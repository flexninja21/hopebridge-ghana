import { describe, expect, it } from "vitest";
import { donorRegisterSchema, ghanaPhone, loginSchema } from "../src/lib/validations";

describe("validation", () => {
  it("accepts a Ghana phone number", () => {
    expect(ghanaPhone.parse("+233241234567")).toBe("+233241234567");
  });

  it("rejects a local 0-prefixed number", () => {
    expect(ghanaPhone.safeParse("0241234567").success).toBe(false);
  });

  it("requires login fields", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });

  it("requires at least one organ intention", () => {
    const result = donorRegisterSchema.safeParse({
      fullName: "Ama Mensah",
      dateOfBirth: "1992-04-12",
      phone: "+233241234567",
      email: "ama@example.com",
      regionId: "r1",
      city: "Accra",
      preferredLanguage: "English",
      nextOfKinName: "Kwesi Mensah",
      nextOfKinRelationship: "Spouse",
      nextOfKinPhone: "+233241234568",
      nextOfKinEmail: "",
      organCodes: [],
      consentAccepted: true,
      password: "Hopebridge2026!",
    });
    expect(result.success).toBe(false);
  });
});
