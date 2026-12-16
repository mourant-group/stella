import { Result } from "better-result";

import { HandlerError } from "@/api/lib/errors/tagged-errors";
import { isInternalMember } from "@/api/lib/permission-authorization";
import type { AuthorizedMemberRole } from "@/api/lib/permission-authorization";

/**
 * The address book and its sanctions screening span the clients and parties
 * of every matter, including matters an external member is not assigned to.
 * RLS scopes them only by organization, so their reads are staff-only.
 */
export const requireContactDirectoryAccess = (
  memberRole: AuthorizedMemberRole,
): Result<void, HandlerError> =>
  isInternalMember(memberRole)
    ? Result.ok(undefined)
    : Result.err(
        new HandlerError({
          status: 403,
          code: "forbidden",
          message: "Forbidden",
        }),
      );
