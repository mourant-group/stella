import { Result } from "better-result";
import { expect, test } from "bun:test";

import exportContacts from "@/api/handlers/contacts/export";
import readContactById from "@/api/handlers/contacts/get";
import readContacts from "@/api/handlers/contacts/list";
import listSanctionsEvents from "@/api/handlers/contacts/sanctions/events/list";
import readContactSanctions from "@/api/handlers/contacts/sanctions/get";
import listSanctionsMatches from "@/api/handlers/contacts/sanctions/matches/list";
import searchContacts from "@/api/handlers/contacts/search";
import { toSafeId } from "@/api/lib/branded-types";
import { DatabaseError } from "@/api/lib/errors/tagged-errors";
import type { MemberRole } from "@/api/lib/member-roles";
import { sessionMemberRole } from "@/api/lib/permission-authorization";
import {
  createTestHandlerContext,
  NO_AUDIT,
  NO_DB,
} from "@/api/tests/helpers/handler-context";

const ENDPOINTS = [
  readContacts,
  searchContacts,
  readContactById,
  exportContacts,
  readContactSanctions,
  listSanctionsMatches,
  listSanctionsEvents,
];

const callAs = async (
  endpoint: (typeof ENDPOINTS)[number],
  role: MemberRole,
) => {
  let reads = 0;
  const result = await endpoint.handler(
    createTestHandlerContext({
      audit: NO_AUDIT,
      scopedDb: NO_DB,
      memberRole: sessionMemberRole(role),
      params: { contactId: toSafeId<"contact">(Bun.randomUUIDv7()) },
      query: { q: "Novak" },
      safeDb: async () => {
        reads += 1;
        return Result.err(new DatabaseError({ message: "Stub database read" }));
      },
    }),
  );
  return { reads, result };
};

test.each(ENDPOINTS)(
  "denies external members before reading the contact directory",
  async (endpoint) => {
    const { reads, result } = await callAs(endpoint, "external");
    expect(reads).toBe(0);
    expect(result).toMatchObject({
      code: 403,
      response: { code: "forbidden" },
    });
  },
);

test.each(ENDPOINTS)(
  "admits internal members to the contact directory",
  async (endpoint) => {
    for (const role of ["member", "intern"] as const) {
      const { reads } = await callAs(endpoint, role);
      expect(reads).toBe(1);
    }
  },
);
