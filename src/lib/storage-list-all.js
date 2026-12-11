export async function listAllStorageItems(list, { pageSize = 100 } = {}) {
  if (typeof list !== "function") {
    throw new TypeError("A storage list function is required.");
  }
  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Page size must be a positive integer.");
  }

  const items = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await list({
      limit: pageSize,
      offset,
      sortBy: { column: "name", order: "asc" }
    });

    if (error) throw error;

    const page = Array.isArray(data) ? data : [];
    items.push(...page);
    if (page.length < pageSize) return items;
  }
}
