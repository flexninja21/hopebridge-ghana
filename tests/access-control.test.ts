import { describe, expect, it } from "vitest";
import { canAccessOrganisationMatch, hasActiveAccount } from "../src/lib/access-control";
import { UserStatuses } from "../src/lib/status";

describe("organisation match isolation", () => {
  it("allows a staff member to access only their organisation's match", () => {
    expect(
      canAccessOrganisationMatch({
        isSystemAdmin: false,
        staffOrganisationId: "org-accra",
        matchOrganisationId: "org-accra",
      }),
    ).toBe(true);
  });

  it("denies a staff member access to another organisation's match", () => {
    expect(
      canAccessOrganisationMatch({
        isSystemAdmin: false,
        staffOrganisationId: "org-kumasi",
        matchOrganisationId: "org-accra",
      }),
    ).toBe(false);
  });

  it("denies a healthcare user without an organisation membership", () => {
    expect(
      canAccessOrganisationMatch({
        isSystemAdmin: false,
        matchOrganisationId: "org-accra",
      }),
    ).toBe(false);
  });

  it("allows a system administrator to access any organisation's match", () => {
    expect(
      canAccessOrganisationMatch({
        isSystemAdmin: true,
        staffOrganisationId: "org-kumasi",
        matchOrganisationId: "org-accra",
      }),
    ).toBe(true);
  });
});

describe("account suspension", () => {
  it("accepts active accounts and denies suspended accounts", () => {
    expect(hasActiveAccount(UserStatuses.ACTIVE)).toBe(true);
    expect(hasActiveAccount(UserStatuses.SUSPENDED)).toBe(false);
  });
});
