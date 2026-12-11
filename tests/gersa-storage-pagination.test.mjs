import { describe, expect, it, vi } from "vitest";
import { listAllStorageItems } from "../src/lib/storage-list-all.js";

describe("GERSA storage pagination", () => {
  it("loads every page in ascending order until the final partial page", async () => {
    const pages = [
      [{ name: "a" }, { name: "b" }],
      [{ name: "c" }, { name: "d" }],
      [{ name: "e" }]
    ];
    const list = vi.fn(async ({ offset, limit }) => ({
      data: pages[offset / limit],
      error: null
    }));

    const items = await listAllStorageItems(list, { pageSize: 2 });

    expect(items.map(item => item.name)).toEqual(["a", "b", "c", "d", "e"]);
    expect(list).toHaveBeenNthCalledWith(1, {
      limit: 2, offset: 0, sortBy: { column: "name", order: "asc" }
    });
    expect(list).toHaveBeenNthCalledWith(2, {
      limit: 2, offset: 2, sortBy: { column: "name", order: "asc" }
    });
    expect(list).toHaveBeenNthCalledWith(3, {
      limit: 2, offset: 4, sortBy: { column: "name", order: "asc" }
    });
  });

  it("stops after a full page followed by an empty page", async () => {
    const list = vi.fn()
      .mockResolvedValueOnce({ data: [{ name: "only" }], error: null })
      .mockResolvedValueOnce({ data: [], error: null });

    await expect(listAllStorageItems(list, { pageSize: 1 })).resolves.toEqual([{ name: "only" }]);
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("propagates storage errors", async () => {
    const failure = new Error("Storage unavailable");
    await expect(listAllStorageItems(async () => ({ data: null, error: failure }))).rejects.toBe(failure);
  });

  it("rejects invalid page sizes", async () => {
    await expect(listAllStorageItems(async () => ({ data: [], error: null }), { pageSize: 0 })).rejects.toThrow(/positive integer/);
  });
});
