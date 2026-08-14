import { UserStatuses } from "./status";

export function hasActiveAccount(status: string): boolean {
  return status === UserStatuses.ACTIVE;
}

export function canAccessOrganisationMatch(input: {
  isSystemAdmin: boolean;
  staffOrganisationId?: string;
  matchOrganisationId: string;
}): boolean {
  return (
    input.isSystemAdmin ||
    (Boolean(input.staffOrganisationId) &&
      input.staffOrganisationId === input.matchOrganisationId)
  );
}
