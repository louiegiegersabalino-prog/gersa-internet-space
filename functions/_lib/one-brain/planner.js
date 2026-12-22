export function createOneBrainPlan({ capability, understanding }) {
  if (typeof capability !== "string" || !capability.trim()) {
    throw new TypeError("A capability is required to create a plan.");
  }

  const risk = understanding?.risk || {};
  const authority = understanding?.authority || {};

  return Object.freeze({
    capability,
    steps: Object.freeze([
      "understand_request",
      "check_context_and_constraints",
      "select_specialized_capability",
      "execute_authorized_work",
      "validate_result",
      "prepare_response"
    ]),
    requiresHumanReview:
      risk.human_review_required === true ||
      authority.authorization_required === true,
    reversible: risk.reversible !== false
  });
}
