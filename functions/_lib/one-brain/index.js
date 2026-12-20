import { runEngine } from "../engines/index.js";
import { runResearchPipeline } from "../intelligence/orchestrator.js";

/**
 * GERSA One Brain — central capability dispatcher (prototype).
 *
 * Authentication, request validation, usage limits, and cost approval remain
 * the responsibility of the API boundary before this function is called.
 * Specialist implementations are injected through capabilities; they do not
 * call one another or choose their own destination.
 */
const BUILTIN_CAPABILITIES = Object.freeze({
  chat: async ({ input, env }) => {
    const result = await runEngine({
      provider: input.provider,
      message: input.message,
      env
    });
    return { reply: result.reply, provider: result.provider };
  },
  research: async ({ input, env }) => runResearchPipeline({
    query: input.query,
    env,
    count: input.count ?? 5
  })
});

const TASK_ALIASES = Object.freeze({
  conversation: "chat",
  web_research: "research"
});

function normalizeTask(task) {
  if (typeof task !== "string" || !task.trim()) return "chat";
  const normalized = task.trim().toLowerCase();
  return TASK_ALIASES[normalized] || normalized;
}

/**
 * The only supported entry point for routing a request to a GERSA capability.
 * Additional specialists (image, drama, files, local models) are registered
 * by the server composition layer after their contracts are verified.
 */
export async function runOneBrain({
  task = "chat",
  input = {},
  env,
  capabilities = {}
} = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("One Brain input must be an object.");
  }
  if (!capabilities || typeof capabilities !== "object" || Array.isArray(capabilities)) {
    throw new TypeError("One Brain capabilities must be an object.");
  }

  const selectedTask = normalizeTask(task);
  const handler = capabilities[selectedTask] || BUILTIN_CAPABILITIES[selectedTask];

  if (typeof handler !== "function") {
    const error = new Error(`GERSA capability is not available: ${selectedTask}`);
    error.code = "CAPABILITY_UNAVAILABLE";
    error.task = selectedTask;
    throw error;
  }

  const result = await handler({ input, env, task: selectedTask });

  return Object.freeze({
    ok: true,
    task: selectedTask,
    result
  });
}

export function listOneBrainCapabilities(extraCapabilities = {}) {
  const extras = extraCapabilities && typeof extraCapabilities === "object"
    ? Object.keys(extraCapabilities).filter((key) => typeof extraCapabilities[key] === "function")
    : [];

  return Object.freeze([...new Set([
    ...Object.keys(BUILTIN_CAPABILITIES),
    ...extras
  ])].sort());
}
