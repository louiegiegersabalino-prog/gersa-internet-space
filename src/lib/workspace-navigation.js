export const WORKSPACE_SECTIONS = Object.freeze([
  "overview",
  "ai",
  "files",
  "projects",
  "meta-video",
  "security",
  "settings"
]);

const validSections = new Set(WORKSPACE_SECTIONS);

export function getWorkspaceSectionFromSearch(search = "") {
  const section = new URLSearchParams(search).get("workspace");
  return validSections.has(section) ? section : "overview";
}

export function buildWorkspaceSectionUrl(currentHref, section) {
  if (!validSections.has(section)) {
    throw new TypeError("Unknown GERSA workspace section.");
  }

  const url = new URL(currentHref);
  url.searchParams.set("workspace", section);
  return `${url.pathname}${url.search}${url.hash}`;
}
