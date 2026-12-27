import { describe, expect, it } from "vitest";
import { validateVideoJobRequest } from "../functions/_lib/video-jobs/request-validation.js";

const validRequest = {
  project_id: "123e4567-e89b-12d3-a456-426614174000",
  scene_id: "123e4567-e89b-12d3-a456-426614174001",
  idempotency_key: "123e4567-e89b-12d3-a456-426614174002"
};

describe("video job request contract", () => {
  it("accepts only the minimal project, scene and idempotency fields", () => {
    expect(validateVideoJobRequest(validRequest)).toEqual({
      ok: true,
      value: validRequest
    });
  });

  it("rejects browser-supplied identity and provider control fields", () => {
    for (const field of ["user_id", "provider", "model", "provider_url", "status", "quota"]) {
      expect(validateVideoJobRequest({ ...validRequest, [field]: "untrusted" })).toEqual({
        ok: false,
        error: "UNSUPPORTED_FIELD"
      });
    }
  });

  it("rejects non-object bodies and arrays", () => {
    expect(validateVideoJobRequest(null).error).toBe("INVALID_BODY");
    expect(validateVideoJobRequest([]).error).toBe("INVALID_BODY");
    expect(validateVideoJobRequest("body").error).toBe("INVALID_BODY");
  });

  it("validates project and scene UUIDs", () => {
    expect(validateVideoJobRequest({ ...validRequest, project_id: "../other-user" }).error)
      .toBe("INVALID_PROJECT_ID");
    expect(validateVideoJobRequest({ ...validRequest, scene_id: 42 }).error)
      .toBe("INVALID_SCENE_ID");
  });

  it("requires an idempotency UUID matching the database column type", () => {
    expect(validateVideoJobRequest({ ...validRequest, idempotency_key: "short" }).error)
      .toBe("INVALID_IDEMPOTENCY_KEY");
    expect(validateVideoJobRequest({ ...validRequest, idempotency_key: "x".repeat(129) }).error)
      .toBe("INVALID_IDEMPOTENCY_KEY");
    expect(validateVideoJobRequest({ ...validRequest, idempotency_key: "unsafe key value!" }).error)
      .toBe("INVALID_IDEMPOTENCY_KEY");
    expect(validateVideoJobRequest({ ...validRequest, idempotency_key: "request-identifier-0001" }).error)
      .toBe("INVALID_IDEMPOTENCY_KEY");
  });

  it("normalizes UUID casing", () => {
    const request = {
      ...validRequest,
      project_id: validRequest.project_id.toUpperCase(),
      scene_id: validRequest.scene_id.toUpperCase()
    };
    const result = validateVideoJobRequest(request);
    expect(result.ok).toBe(true);
    expect(result.value.project_id).toBe(validRequest.project_id);
    expect(result.value.scene_id).toBe(validRequest.scene_id);
  });
});
