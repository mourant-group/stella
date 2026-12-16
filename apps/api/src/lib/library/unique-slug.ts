/**
 * Returns a claimer that hands out `base`, then `base-2`, `base-3`, … for
 * repeated bases, skipping slugs already claimed. It remembers the next suffix
 * per base, so N claims cost O(N) probes in total even when every section of
 * an uploaded book shares one title; restarting the probe at 2 per claim is
 * quadratic and stalls the event loop.
 */
export const createUniqueSlugClaimer = (): ((baseSlug: string) => string) => {
  const claimed = new Set<string>();
  const nextSuffix = new Map<string, number>();
  return (baseSlug) => {
    if (!claimed.has(baseSlug)) {
      claimed.add(baseSlug);
      return baseSlug;
    }
    let suffix = nextSuffix.get(baseSlug) ?? 2;
    while (claimed.has(`${baseSlug}-${String(suffix)}`)) {
      suffix += 1;
    }
    const slug = `${baseSlug}-${String(suffix)}`;
    claimed.add(slug);
    nextSuffix.set(baseSlug, suffix + 1);
    return slug;
  };
};
