# GERSA One Brain Core

This folder contains the provider-neutral orchestration layer shared by AI Assistant and AI Studio.

## Composition

- `createOneBrain()` accepts an understanding function and registered capability handlers.
- `createInputUnderstandingAdapter()` adapts the GERSA Input Understanding V3 pipeline.
- The adapter requires a non-empty, reviewed analyzer registry and a successful structured pipeline result.
- `routeOneBrainIntent()` routes only structured intent; it never guesses from raw prompt keywords.
- `createOneBrainPlan()` creates a deterministic execution plan and carries review requirements.
- Capability handlers are injected; the core does not assume that an unregistered capability exists.

## Important integration boundary

The current Input Understanding V3 package defines a pipeline and analyzer contract. The repository audit did not find a ready-to-use production analyzer registry. Therefore, the adapter is a tested integration seam, not a claim that full natural-language understanding is already operational. A production composition must supply reviewed analyzers before it can be enabled.

Likewise, no endpoint or frontend currently invokes this module. The next integration stage must build and test the analyzer registry, compose the existing conversation engine as a capability, then connect both interfaces to one authenticated endpoint. Do not bypass the existing auth, quota, ownership, or usage-limit checks.

## Safety

- Do not trust user-supplied user IDs, approval flags, or ownership identifiers.
- Approval must be derived from the injected trusted server-side authorization verifier, not a request-body boolean.
- Do not run sensitive or irreversible tools without explicit authorization.
- Do not expose internal errors or provider secrets to users.
- Keep unavailable capabilities explicitly unavailable.
