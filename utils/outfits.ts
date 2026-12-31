import type { outfitType } from "../redux/itemsSlice";

export const MAX_OUTFIT_TAGS = 10;
export const MAX_OUTFIT_TAG_LENGTH = 20;

/**
 * Trims, removes blanks and de-duplicates (case-insensitive) outfit tags,
 * preserving the first spelling and capping the list at MAX_OUTFIT_TAGS.
 */
export const normalizeOutfitTags = (tags: unknown): string[] => {
  if (!Array.isArray(tags)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    if (typeof raw !== "string") continue;
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length >= MAX_OUTFIT_TAGS) break;
  }
  return result;
};

/**
 * Fills in `tags`/`isFavorite` for outfits coming from older persisted state
 * or backups that were saved before those fields existed.
 */
export const normalizeOutfits = (outfits: unknown): outfitType[] => {
  if (!Array.isArray(outfits)) {
    return [];
  }
  return outfits
    .filter(
      (outfit): outfit is Record<string, any> =>
        !!outfit &&
        typeof outfit === "object" &&
        typeof (outfit as Record<string, any>).id === "string",
    )
    .map(outfit => ({
      id: outfit.id,
      name: typeof outfit.name === "string" ? outfit.name : "",
      itemIds: Array.isArray(outfit.itemIds)
        ? Array.from(
            new Set<string>(
              outfit.itemIds.filter(
                (id: unknown): id is string => typeof id === "string",
              ),
            ),
          )
        : [],
      notes: typeof outfit.notes === "string" ? outfit.notes : "",
      tags: normalizeOutfitTags(outfit.tags),
      isFavorite: Boolean(outfit.isFavorite),
      createdAt:
        typeof outfit.createdAt === "string"
          ? outfit.createdAt
          : new Date(0).toISOString(),
    }));
};
