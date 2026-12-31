/**
 * @jest-environment node
 */
jest.mock("../../screens/stackNav/images", () => ({
  customCategorySprite: 1,
}));

import reducer, {
  addTypeToCategory,
  changeCategoryTypeByIndex,
  deleteBuiltInType,
  renameBuiltInType,
} from "../categoriesSlice";
import {
  getBuiltInTypes,
  getCategoryTypeOptions,
} from "../../utils/categoryTypes";

const initial = reducer(undefined, { type: "@@INIT" } as any);

describe("built-in category types", () => {
  it("adds the new Chinese shoe types under the Shoes category", () => {
    const types = getBuiltInTypes(2, 4);
    const labels = types.map(t => t.label);
    expect(labels).toEqual(
      expect.arrayContaining(["网眼鞋", "篮球鞋", "保暖鞋", "帆布鞋", "雪地靴"]),
    );
    expect(types.find(t => t.label === "网眼鞋")?.value).toBe("Mesh Shoes");
  });

  it("renames a built-in type only for the selected language", () => {
    const state = reducer(
      initial,
      renameBuiltInType({
        index: 2,
        value: "Sneakers",
        newLabel: "我的运动鞋",
        language: 4,
      }),
    );
    const cfg = state.CategoryCustomTypes[2];
    expect(
      getBuiltInTypes(2, 4, cfg).find(t => t.value === "Sneakers")?.label,
    ).toBe("我的运动鞋");
    expect(
      getBuiltInTypes(2, 0, cfg).find(t => t.value === "Sneakers")?.label,
    ).toBe("Sneakers");
  });

  it("hides a deleted built-in type from the list", () => {
    const state = reducer(
      initial,
      deleteBuiltInType({ index: 2, value: "Sneakers" }),
    );
    const remaining = getBuiltInTypes(2, 4, state.CategoryCustomTypes[2]);
    expect(remaining.some(t => t.value === "Sneakers")).toBe(false);
    expect(remaining.length).toBe(getBuiltInTypes(2, 4).length - 1);
  });

  it("renaming a custom type keeps its value stable and lists it", () => {
    let state = reducer(
      initial,
      addTypeToCategory({ index: 2, typeName: "我的鞋" }),
    );
    state = reducer(
      state,
      changeCategoryTypeByIndex({
        index: 2,
        typeIndex: 0,
        typeName: "改名后的鞋",
      }),
    );
    const custom = state.CategoryCustomTypes[2].customTypes[0];
    expect(custom.label).toBe("改名后的鞋");
    expect(custom.value).toBe("我的鞋");
    const options = getCategoryTypeOptions(2, 4, state.CategoryCustomTypes[2]);
    expect(
      options.some(
        t => !t.isBuiltIn && t.label === "改名后的鞋" && t.value === "我的鞋",
      ),
    ).toBe(true);
  });
});
