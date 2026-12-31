import type { CategoryCustomType } from "../redux/categoriesSlice";
import { clothesList } from "./localization";

/** Number of built-in categories (Tops, Bottoms, Shoes, Accessories). */
export const DEFAULT_CATEGORY_COUNT = 4;

export type CategoryTypeOption = {
  label: string;
  value: string;
  icon?: number;
  isBuiltIn: boolean;
};

/**
 * Built-in types for a category in the requested language, with the user's
 * label overrides applied and the deleted ones filtered out.
 */
export const getBuiltInTypes = (
  categoryIndex: number,
  language: number,
  categoryConfig?: CategoryCustomType | null,
): CategoryTypeOption[] => {
  if (categoryIndex < 0 || categoryIndex >= DEFAULT_CATEGORY_COUNT) {
    return [];
  }
  const base =
    (clothesList[language] as { value: string; label: string }[][] | undefined)?.[
      categoryIndex
    ] ?? [];
  const hidden = categoryConfig?.hiddenBuiltInTypes ?? [];
  const overrides = categoryConfig?.builtInLabelOverrides ?? {};
  return base
    .filter(t => !hidden.includes(t.value))
    .map(t => {
      const override = overrides[t.value]?.[language];
      const label =
        typeof override === "string" && override.trim().length > 0
          ? override.trim()
          : t.label;
      return { label, value: t.value, isBuiltIn: true };
    });
};

/** Full type list (built-in + custom) for any category index. */
export const getCategoryTypeOptions = (
  categoryIndex: number,
  language: number,
  categoryConfig?: CategoryCustomType | null,
): CategoryTypeOption[] => {
  const builtIn = getBuiltInTypes(categoryIndex, language, categoryConfig);
  const custom = (categoryConfig?.customTypes ?? []).map(t => ({
    label: t.label,
    value: t.value,
    icon: t.icon,
    isBuiltIn: false,
  }));
  return [...builtIn, ...custom];
};
