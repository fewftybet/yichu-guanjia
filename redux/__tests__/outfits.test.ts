/**
 * @jest-environment node
 */
import reducer, {
  addOutfit,
  updateOutfit,
  deleteOutfit,
  deleteItem,
  importItems,
} from "../itemsSlice";

jest.mock("nanoid", () => ({ nanoid: () => "outfit-test-id" }));

const emptyState = reducer(undefined, { type: "@@INIT" });

describe("outfits reducer", () => {
  it("adds an outfit with de-duplicated item ids", () => {
    const state = reducer(
      emptyState,
      addOutfit({
        name: "Winter look",
        itemIds: ["a", "b", "a"],
        notes: "warm",
      }),
    );

    expect(state.outfits).toHaveLength(1);
    expect(state.outfits[0]).toMatchObject({
      id: "outfit-test-id",
      name: "Winter look",
      itemIds: ["a", "b"],
      notes: "warm",
      tags: [],
      isFavorite: false,
    });
    expect(state.outfits[0].createdAt).toBeTruthy();
  });

  it("stores normalized tags and the favorite flag", () => {
    const state = reducer(
      emptyState,
      addOutfit({
        name: "Winter",
        itemIds: ["a"],
        tags: [" Winter ", "winter", "Outerwear", ""],
        isFavorite: true,
      }),
    );

    expect(state.outfits[0].tags).toEqual(["Winter", "Outerwear"]);
    expect(state.outfits[0].isFavorite).toBe(true);
  });

  it("caps the number of tags at ten", () => {
    const manyTags = Array.from({ length: 15 }, (_, index) => `tag${index}`);
    const state = reducer(
      emptyState,
      addOutfit({ name: "Many", itemIds: ["a"], tags: manyTags }),
    );

    expect(state.outfits[0].tags).toEqual(manyTags.slice(0, 10));
  });

  it("updates the name, notes and items of an existing outfit", () => {
    const withOutfit = reducer(
      emptyState,
      addOutfit({ name: "Old", itemIds: ["a"] }),
    );

    const state = reducer(
      withOutfit,
      updateOutfit({
        id: "outfit-test-id",
        name: "New",
        notes: "updated",
        itemIds: ["b", "c", "b"],
      }),
    );

    expect(state.outfits[0].name).toBe("New");
    expect(state.outfits[0].notes).toBe("updated");
    expect(state.outfits[0].itemIds).toEqual(["b", "c"]);
  });

  it("updates tags and favorite without touching other fields", () => {
    const withOutfit = reducer(
      emptyState,
      addOutfit({
        name: "Old",
        itemIds: ["a"],
        tags: ["Winter"],
        isFavorite: false,
      }),
    );

    const state = reducer(
      withOutfit,
      updateOutfit({
        id: "outfit-test-id",
        name: "Old",
        itemIds: ["a"],
        tags: ["Summer", " summer ", "Holiday"],
        isFavorite: true,
      }),
    );

    expect(state.outfits[0].tags).toEqual(["Summer", "Holiday"]);
    expect(state.outfits[0].isFavorite).toBe(true);
    expect(state.outfits[0].name).toBe("Old");
    expect(state.outfits[0].itemIds).toEqual(["a"]);
  });

  it("ignores updates for unknown outfits", () => {
    const state = reducer(
      emptyState,
      updateOutfit({ id: "missing", name: "X", itemIds: ["a"] }),
    );

    expect(state.outfits).toEqual([]);
  });

  it("deletes an outfit by id", () => {
    const withOutfit = reducer(
      emptyState,
      addOutfit({ name: "Look", itemIds: ["a"] }),
    );

    const state = reducer(
      withOutfit,
      deleteOutfit({ outfitId: "outfit-test-id" }),
    );

    expect(state.outfits).toEqual([]);
  });

  it("removes a deleted wardrobe item from every outfit", () => {
    const stateWithData = reducer(
      emptyState,
      importItems({
        items: [{ id: "i1" }, { id: "i2" }],
        collectionTags: [],
        logs: [],
        outfits: [
          {
            id: "o1",
            name: "Look",
            itemIds: ["i1", "i2"],
            notes: "",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
        refreshItems: false,
        refreshLaundry: false,
      } as any),
    );

    const state = reducer(stateWithData, deleteItem({ selectedId: "i1" }));

    expect(state.items.map(i => i.id)).toEqual(["i2"]);
    expect(state.outfits[0].itemIds).toEqual(["i2"]);
    expect(state.outfits[0].tags).toEqual([]);
    expect(state.outfits[0].isFavorite).toBe(false);
  });

  it("defaults outfits to an empty list when importing an older backup", () => {
    const state = reducer(
      emptyState,
      importItems({
        items: [],
        collectionTags: [],
        logs: [],
        refreshItems: false,
        refreshLaundry: false,
      } as any),
    );

    expect(state.outfits).toEqual([]);
  });
});
