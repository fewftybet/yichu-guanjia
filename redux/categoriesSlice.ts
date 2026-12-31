import { createSlice } from "@reduxjs/toolkit";
import { customCategorySprite } from "../screens/stackNav/images";

export type Category = {
  name: string[];
  spriteSheet: any;
  screen: string;
  index: number;
};
export type CategoryCustomType = {
  customTypes: { label: string; value: string; icon: number }[];
  /** Canonical values of built-in types the user has deleted. */
  hiddenBuiltInTypes?: string[];
  /** Per-language label overrides for built-in types, keyed by type value. */
  builtInLabelOverrides?: Record<string, (string | undefined)[]>;
};
export type CategoryList = {
  Categories: Category[];
  CategoryCustomTypes: CategoryCustomType[];
};
const initialState: CategoryList = {
  Categories: [],
  CategoryCustomTypes: [],
};
export { initialState as CurrentCategories };
const categoriesSlice = createSlice({
  name: "CategoryList",
  initialState: initialState,
  reducers: {
    addCategory: (state, action) => {
      state.Categories.push({
        name: [action.payload.name],
        screen: "ItemForm",
        spriteSheet: customCategorySprite,
        index:
          state.Categories.length == 0
            ? 4
            : state.Categories[state.Categories.length - 1].index + 1,
      } as Category);
    },
    delCategory: (state, action) => {
      const categoryIndex = state.Categories.findIndex(
        (x) => x.index === action.payload.index,
      );
      try {
        state.Categories.splice(categoryIndex, 1);
        state.CategoryCustomTypes.splice(categoryIndex, 1);
      } catch (e) {
        console.log("error while deleting Category and its types" + e);
      }
    },
    importCategory: (state, action) => {
      state.Categories = action.payload.Categories;
      state.CategoryCustomTypes = action.payload.CategoryCustomTypes;
    },
    addTypeToCategory: (state, action) => {
      const { index, typeName } = action.payload;
      if (!state.CategoryCustomTypes) {
        state.CategoryCustomTypes = [];
      }
      if (!state.CategoryCustomTypes[index]) {
        state.CategoryCustomTypes[index] = { customTypes: [] };
      }

      const customT = state.CategoryCustomTypes[index];
      if (!customT.customTypes) {
        customT.customTypes = [];
      }
      customT.customTypes.push({
        label: typeName,
        value: typeName,
        icon: 0,
      });
    },
    changeCategoryTypeByIndex: (state, action) => {
      const customT = state.CategoryCustomTypes[action.payload.index];
      if (!customT?.customTypes) {
        return;
      }
      const existing = customT.customTypes[action.payload.typeIndex];
      if (!existing) {
        return;
      }
      // Only the label changes; the stored value stays stable so items that
      // already reference this type keep matching.
      customT.customTypes[action.payload.typeIndex] = {
        label: action.payload.typeName,
        value: existing.value,
        icon: existing.icon ?? 0,
      };
    },
    changeCategoryTypesIcon: (state, action) => {
      const customT = state.CategoryCustomTypes[action.payload.index];
      customT.customTypes[action.payload.typeIndex] = {
        label: customT.customTypes[action.payload.typeIndex]?.label,
        value: customT.customTypes[action.payload.typeIndex]?.value,
        icon: action.payload.iconIndex,
      };
    },
    delCategoryTypeByIndex: (state, action) => {
      const customT = state.CategoryCustomTypes[action.payload.index];
      try {
        customT.customTypes.splice(action.payload.typeIndex, 1);
      } catch (e) {
        console.log("issue at removing catType " + e);
      }
    },
    renameBuiltInType: (state, action) => {
      const { index, value, newLabel, language } = action.payload;
      if (!state.CategoryCustomTypes) {
        state.CategoryCustomTypes = [];
      }
      if (!state.CategoryCustomTypes[index]) {
        state.CategoryCustomTypes[index] = { customTypes: [] };
      }
      const entry = state.CategoryCustomTypes[index];
      if (!entry.builtInLabelOverrides) {
        entry.builtInLabelOverrides = {};
      }
      const previous = entry.builtInLabelOverrides[value] ?? [];
      const next = [...previous];
      next[language] = newLabel;
      entry.builtInLabelOverrides[value] = next;
    },
    deleteBuiltInType: (state, action) => {
      const { index, value } = action.payload;
      if (!state.CategoryCustomTypes) {
        state.CategoryCustomTypes = [];
      }
      if (!state.CategoryCustomTypes[index]) {
        state.CategoryCustomTypes[index] = { customTypes: [] };
      }
      const entry = state.CategoryCustomTypes[index];
      if (!entry.hiddenBuiltInTypes) {
        entry.hiddenBuiltInTypes = [];
      }
      if (!entry.hiddenBuiltInTypes.includes(value)) {
        entry.hiddenBuiltInTypes.push(value);
      }
    },
    changeCategoryName: (state, action) => {
      const category = state.Categories[action.payload.index];
      category.name = action.payload.newName;
    },
  },
});
export const {
  addCategory,
  delCategory,
  importCategory,
  addTypeToCategory,
  changeCategoryTypeByIndex,
  changeCategoryTypesIcon,
  delCategoryTypeByIndex,
  changeCategoryName,
  renameBuiltInType,
  deleteBuiltInType,
} = categoriesSlice.actions;
export default categoriesSlice.reducer;
