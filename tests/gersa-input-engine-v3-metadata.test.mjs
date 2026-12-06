import { describe, it, expect } from "vitest";

import {
  createRequestId,
  createRequestMetadata,
  createProcessingMetadata,
  completeProcessingMetadata
} from "../packages/input-understanding-engine/src/v3/types/metadata.ts";

describe("GERSA Input Engine v3 — metadata utilities", () => {
  it("creates a UUID-shaped request identifier", () => {
    expect(createRequestId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it("preserves optional request context and provides a timestamp", () => {
    const request = createRequestMetadata({
      session_id: "session-1",
      project_id: "project-1"
    });

    expect(request.session_id).toBe("session-1");
    expect(request.project_id).toBe("project-1");
    expect(Number.isNaN(Date.parse(request.created_at))).toBe(false);
  });

  it("initializes processing time and completes the metadata contract", () => {
    const initial = createProcessingMetadata();
    expect(initial.processing_time_ms).toBe(0);

    const completed = completeProcessingMetadata(initial);
    expect(Number.isNaN(Date.parse(completed.completed_at))).toBe(false);
    expect(completed.processing_time_ms).toBeGreaterThanOrEqual(0);
  });

  it("rejects invalid start timestamps", () => {
    const invalid = {
      ...createProcessingMetadata(),
      started_at: "not-a-date"
    };

    expect(() => completeProcessingMetadata(invalid)).toThrow(RangeError);
  });
});
