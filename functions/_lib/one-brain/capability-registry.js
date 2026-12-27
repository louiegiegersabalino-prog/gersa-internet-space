const ALWAYS_REQUIRES_APPROVAL = new Set(["system", "automation"]);

const CATALOG = Object.freeze([
  ["conversation", "Conversation", "core"],
  ["research", "Research", "knowledge"],
  ["planning", "Planning", "productivity"],
  ["creative", "Creative work", "creative"],
  ["drama_generation", "Drama generation", "creative"],
  ["technical", "Technical assistance", "engineering"],
  ["analysis", "Analysis", "knowledge"],
  ["decision_support", "Decision support", "productivity"],
  ["system", "System assistance", "system"],
  ["image_generation", "Image generation", "creative"],
  ["video_generation", "Video generation", "creative"],
  ["code_generation", "Code generation", "engineering"],
  ["sketching", "Sketching", "creative"],
  ["drawing", "Drawing and painting", "creative"],
  ["lettering", "Lettering and typography", "creative"],
  ["audio", "Audio and voice", "media"],
  ["document_creation", "Document creation", "productivity"],
  ["three_d_design", "3D and spatial design", "engineering"],
  ["automation", "Workflow automation", "automation"]
].map(([id, label, category]) => Object.freeze({ id, label, category })));

export function createCapabilityRegistry(initial = []) {
  const handlers = new Map();

  function register(id, descriptor) {
    if (!CATALOG.some((item) => item.id === id)) {
      throw new TypeError("Unknown One Brain capability: " + id);
    }
    if (!descriptor || typeof descriptor !== "object" ||
        typeof descriptor.execute !== "function") {
      throw new TypeError("A capability must provide an execute function.");
    }
    if (handlers.has(id)) {
      throw new TypeError("Capability is already registered: " + id);
    }

    handlers.set(id, Object.freeze({
      execute: descriptor.execute,
      // Sensitive system and automation capabilities always require a
      // trusted server-side approval verifier, even if a caller omits the flag.
      requiresApproval: descriptor.requiresApproval === true || ALWAYS_REQUIRES_APPROVAL.has(id)
    }));
    return registry;
  }

  const registry = Object.freeze({
    register,
    get(id) {
      return handlers.get(id);
    },
    has(id) {
      return handlers.has(id);
    },
    list() {
      return CATALOG.map((item) => Object.freeze({
        ...item,
        availability: handlers.has(item.id) ? "available" : "not_connected"
      }));
    }
  });

  for (const item of initial) register(item.id, item);
  return registry;
}

export function listOneBrainCapabilities() {
  return CATALOG.map((item) => Object.freeze({
    ...item,
    availability: "not_connected"
  }));
}
