import { describe, it, expect } from "vitest";
import {
  ENGINE_VERSION,
  MessageTypeSchema,
  IntentSchema,
  LanguageSchema,
  IntentCandidateSchema,
  EntitySchema,
  NegationSchema,
  ContextSchema,
  TaskSchema,
  ConfidenceSchema,
  ClarificationSchema,
  AuthoritySchema,
  RiskSchema,
  UncertaintySchema,
  EvidenceSchema,
  InputUnderstandingSchema,
  ProcessingMetadataSchema,
  ReproducibilityMetadataSchema,
  validateInputUnderstanding
} from "../packages/input-understanding-engine/src/v3/types/schema.ts";

describe("GERSA Input Engine v3 — Schema Validation", () => {
  it("uses the correct engine version", () => {
    expect(ENGINE_VERSION).toBe("3.0.0");
  });

  it("accepts valid message types", () => {
    expect(MessageTypeSchema.safeParse("question").success).toBe(true);
    expect(MessageTypeSchema.safeParse("request").success).toBe(true);
  });

  it("rejects unknown message types", () => {
    expect(MessageTypeSchema.safeParse("invalid").success).toBe(false);
  });

  it("accepts valid intents", () => {
    expect(IntentSchema.safeParse("research").success).toBe(true);
    expect(IntentSchema.safeParse("planning").success).toBe(true);
  });

  it("rejects invalid confidence values", () => {
    expect(
      ConfidenceSchema.safeParse({
        overall: 1.5,
        language: 0.9,
        intent: 0.9,
        context: 0.9,
        entities: 0.9,
        references: 0.9
      }).success
    ).toBe(false);
  });

  it("accepts valid language data", () => {
    expect(
      LanguageSchema.safeParse({
        detected_language: "Filipino",
        languages_detected: ["Filipino", "English"],
        is_multilingual: true,
        confidence: 0.95
      }).success
    ).toBe(true);
  });

  it("rejects empty entity names", () => {
    expect(
      EntitySchema.safeParse({
        name: "",
        type: "project",
        confidence: 0.9,
        references: []
      }).success
    ).toBe(false);
  });

  it("accepts valid negation data", () => {
    expect(
      NegationSchema.safeParse({
        detected: true,
        scope: "Do not modify the file",
        targets: ["file"],
        temporary: false,
        conditional: false,
        cancellation: false
      }).success
    ).toBe(true);
  });

  it("accepts valid context data", () => {
    expect(
      ContextSchema.safeParse({
        has_context: true,
        topic: "GERSA",
        project: "Input Engine",
        unresolved_references: [],
        referenced_items: [],
        relevant_context_ids: []
      }).success
    ).toBe(true);
  });

  it("accepts valid task data", () => {
    expect(
      TaskSchema.safeParse({
        id: "task-1",
        description: "Validate schema",
        intent: "technical",
        priority: "high",
        dependencies: [],
        sequence: 0
      }).success
    ).toBe(true);
  });

  it("accepts valid clarification data", () => {
    expect(
      ClarificationSchema.safeParse({
        required: false,
        reason: null,
        questions: []
      }).success
    ).toBe(true);
  });

  it("does not allow authorization_granted", () => {
    expect(
      AuthoritySchema.safeParse({
        instruction_source: "user",
        contains_quoted_instructions: false,
        contains_external_instructions: false,
        authorization_required: true,
        authorization_granted: true
      }).success
    ).toBe(false);
  });

  it("accepts valid authority data without approval status", () => {
    expect(
      AuthoritySchema.safeParse({
        instruction_source: "user",
        contains_quoted_instructions: false,
        contains_external_instructions: false,
        authorization_required: true
      }).success
    ).toBe(true);
  });

  it("accepts valid risk data", () => {
    expect(
      RiskSchema.safeParse({
        level: "low",
        reasons: [],
        verification_required: false,
        human_review_required: false
      }).success
    ).toBe(true);
  });

  it("accepts valid uncertainty data", () => {
    expect(
      UncertaintySchema.safeParse({
        detected: false,
        reasons: [],
        missing_information: []
      }).success
    ).toBe(true);
  });

  it("accepts valid evidence data", () => {
    expect(
      EvidenceSchema.safeParse({
        verification_required: false,
        sources: [],
        unsupported_claims: []
      }).success
    ).toBe(true);
  });

  it("rejects extra fields in strict schemas", () => {
    expect(
      LanguageSchema.safeParse({
        detected_language: "English",
        languages_detected: ["English"],
        is_multilingual: false,
        confidence: 0.95,
        unexpected_field: true
      }).success
    ).toBe(false);
  });

  it("exports the complete validation function", () => {
    expect(typeof validateInputUnderstanding).toBe("function");
    expect(typeof InputUnderstandingSchema.safeParse).toBe("function");
  });
});


describe("GERSA Input Engine v3 — metadata contract regression tests", () => {
  it("requires a valid processing duration", () => {
    const base = {
      engine_name: "GERSA Input Understanding Engine",
      engine_version: "3.0.0",
      schema_version: "3.0.0",
      processing_mode: "standard",
      execution_environment: "unknown",
      started_at: "2026-12-06T00:00:00.000Z"
    };

    expect(ProcessingMetadataSchema.safeParse({
      ...base,
      processing_time_ms: 0
    }).success).toBe(true);
    expect(ProcessingMetadataSchema.safeParse(base).success).toBe(false);
  });

  it("requires all reproducibility record fields", () => {
    expect(ReproducibilityMetadataSchema.safeParse({
      replay_supported: false,
      input_hash: "sha256:abc",
      context_version: "unversioned",
      policy_version: "unversioned",
      analyzer_versions: {}
    }).success).toBe(true);

    expect(ReproducibilityMetadataSchema.safeParse({
      replay_supported: true,
      analyzer_versions: {}
    }).success).toBe(false);
  });
});
