import { describe, expect, test } from "bun:test";

import { createUniqueSlugClaimer } from "./unique-slug";

// The restart-at-2 probe the claimer replaced; it defines the expected slugs.
const claimAllByRestartingProbe = (bases: readonly string[]): string[] => {
  const seen = new Set<string>();
  return bases.map((base) => {
    let slug = base;
    let suffix = 2;
    while (seen.has(slug)) {
      slug = `${base}-${String(suffix)}`;
      suffix += 1;
    }
    seen.add(slug);
    return slug;
  });
};

describe("createUniqueSlugClaimer", () => {
  test("matches the restarting probe when bases collide with suffixed slugs", () => {
    const bases = [
      "intro",
      "intro",
      "intro-3",
      "intro",
      "intro-2",
      "intro",
      "intro-2",
      "intro-2",
      "intro-5",
      "intro",
      "intro",
      "chapter",
    ];
    const claimSlug = createUniqueSlugClaimer();

    expect(bases.map(claimSlug)).toEqual(claimAllByRestartingProbe(bases));
  });

  test("claims many identical bases in linear time", () => {
    const count = 200_000;
    const claimSlug = createUniqueSlugClaimer();
    const slugs = Array.from({ length: count }, () => claimSlug("heading"));

    expect(slugs.at(0)).toBe("heading");
    expect(slugs.at(-1)).toBe(`heading-${String(count)}`);
    expect(new Set(slugs).size).toBe(count);
  });
});
