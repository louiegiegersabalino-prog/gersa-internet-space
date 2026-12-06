
import { z } from "zod";
import { ENGINE_VERSION, SCHEMA_VERSION } from "./metadata.js";

export { ENGINE_VERSION, SCHEMA_VERSION };

export const MAX_INPUT_CHARACTERS = 10000;

// --------------------------------------------------
// GERSA INPUT UNDERSTANDING ENGINE V3
// Canonical structured contract
// --------------------------------------------------

export const MessageTypeSchema = z.enum([
  "statement",
  "question",
  "request",
  "instruction",
  "command",
  "confirmation",
  "rejection",
  "correction",
  "suggestion",
  "continuation",
  "cancellation",
  "unknown"
]);

export const IntentSchema = z.enum([
  "question",
  "request",
  "research",
  "analysis",
  "planning",
  "creation",
  "modification",
  "continuation",
  "confirmation",
  "rejection",
  "suggestion",
  "comparison",
  "explanation",
  "troubleshooting",
  "decision_support",
  "technical",
  "system",
  "assistance",
  "unknown"
]);

export const LanguageSchema = z.object({
  detected_language: z.string().trim().min(1).max(35),
  languages_detected: z.array(z.string().trim().min(1).max(35)).max(10),
  is_multilingual: z.boolean(),
  confidence: z.number().min(0).max(1)
}).strict();

export const IntentCandidateSchema = z.object({
  intent: IntentSchema,
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string().max(500)).max(10)
}).strict();

export const EntitySchema = z.object({
  id: z.string().min(1).max(128).optional(),
  name: z.string().min(1).max(500),
  value: z.union([
    z.string().max(2000),
    z.number(),
    z.boolean(),
    z.null()
  ]).optional(),
  type: z.string().min(1).max(100),
  confidence: z.number().min(0).max(1),
  references: z.array(z.string().max(500)).max(10)
}).strict();

export const NegationSchema = z.object({
  detected: z.boolean(),
  scope: z.string().max(500).nullable(),
  target: z.string().max(500).nullable().optional(),
  targets: z.array(z.string().max(500)).max(20),
  temporary: z.boolean(),
  conditional: z.boolean(),
  cancellation: z.boolean()
}).strict();

export const ContextReferenceSchema = z.object({
  id: z.string().min(1).max(256),
  type: z.enum([
    "message",
    "conversation",
    "session",
    "project",
    "file",
    "task",
    "decision",
    "memory",
    "unknown"
  ]),
  relevance: z.number().min(0).max(1),
  description: z.string().max(1000).optional()
}).strict();

export const ContextSchema = z.object({
  has_context: z.boolean(),
  topic: z.string().max(500).nullable(),
  project: z.string().max(500).nullable(),
  unresolved_references: z.array(z.string().max(500)).max(20),
  referenced_items: z.array(z.string().max(500)).max(30),
  relevant_context_ids: z.array(z.string().max(256)).max(30),
  references: z.array(ContextReferenceSchema).max(50).optional()
}).strict();

export const TaskDependencySchema = z.object({
  task_id: z.string().min(1).max(128),
  relationship: z.enum([
    "requires",
    "blocks",
    "related_to"
  ])
}).strict();

export const TaskSchema = z.object({
  id: z.string().min(1).max(128),
  description: z.string().min(1).max(2000),
  intent: IntentSchema,
  priority: z.enum([
    "low",
    "normal",
    "high",
    "urgent"
  ]),
  dependencies: z.array(z.string().max(128)).max(50),
  dependency_details: z.array(TaskDependencySchema).max(50).optional(),
  sequence: z.number().int().min(0),
  status: z.enum([
    "pending",
    "in_progress",
    "completed",
    "blocked",
    "deferred",
    "cancelled"
  ]).optional()
}).strict();

export const TemporalEventSchema = z.object({
  text: z.string().min(1).max(500),
  date_time: z.string().datetime().nullable(),
  event_type: z.enum([
    "date",
    "time",
    "deadline",
    "duration",
    "schedule",
    "sequence",
    "unknown"
  ]),
  timezone: z.string().max(100).nullable()
}).strict();

export const TemporalSchema = z.object({
  detected: z.boolean(),
  events: z.array(TemporalEventSchema).max(50),
  timezone: z.string().max(100).nullable(),
  conflicts: z.array(z.string().max(500)).max(20)
}).strict();

export const ConfidenceSchema = z.object({
  overall: z.number().min(0).max(1),
  language: z.number().min(0).max(1),
  intent: z.number().min(0).max(1),
  context: z.number().min(0).max(1),
  entities: z.number().min(0).max(1),
  references: z.number().min(0).max(1),
  interpretation: z.number().min(0).max(1).optional()
}).strict();

export const UncertaintySchema = z.object({
  detected: z.boolean(),
  reasons: z.array(z.string().max(1000)).max(20),
  missing_information: z.array(z.string().max(500)).max(20),
  types: z.array(z.enum([
    "ambiguous_intent",
    "missing_context",
    "unclear_reference",
    "insufficient_evidence",
    "conflicting_information",
    "language_uncertainty",
    "temporal_uncertainty",
    "other"
  ])).max(20).optional()
}).strict();

export const ClarificationSchema = z.object({
  required: z.boolean(),
  reason: z.string().max(1000).nullable(),
  questions: z.array(z.string().max(1000)).max(5)
}).strict();

export const CorrectionSchema = z.object({
  detected: z.boolean(),
  correction_type: z.enum([
    "intent",
    "entity",
    "reference",
    "scope",
    "preference",
    "decision",
    "factual",
    "other"
  ]),
  target: z.string().max(500).nullable(),
  previous_value: z.string().max(1000).nullable(),
  corrected_value: z.string().max(1000).nullable(),
  confidence: z.number().min(0).max(1),
  source_message_id: z.string().max(256).nullable()
}).strict();

export const AuthoritySchema = z.object({
  instruction_source: z.enum([
    "user",
    "system",
    "developer",
    "quoted_content",
    "external_content",
    "unknown"
  ]),
  contains_quoted_instructions: z.boolean(),
  contains_external_instructions: z.boolean(),
  authorization_required: z.boolean(),
  conflicts: z.array(z.string().max(500)).max(20).optional()
}).strict();

// IMPORTANT:
// Input Understanding Engine can detect authorization requirements.
// It cannot grant authorization.
// Actual authorization must be verified by a trusted Core layer.

export const RiskSchema = z.object({
  level: z.enum([
    "none",
    "low",
    "medium",
    "high",
    "critical"
  ]),
  reasons: z.array(z.string().max(1000)).max(20),
  verification_required: z.boolean(),
  human_review_required: z.boolean(),
  impact: z.string().max(1000).nullable().optional(),
  reversible: z.boolean().optional(),
  safe_alternatives: z.array(z.string().max(1000)).max(10).optional()
}).strict();

export const EvidenceProvenanceSchema = z.object({
  source_type: z.enum([
    "user_input",
    "conversation",
    "memory",
    "external_source",
    "system",
    "unknown"
  ]),
  source_id: z.string().max(256).nullable(),
  claim: z.string().max(2000),
  verification_status: z.enum([
    "unverified",
    "verified",
    "contradicted",
    "insufficient_evidence"
  ]),
  confidence: z.number().min(0).max(1)
}).strict();

export const EvidenceSchema = z.object({
  verification_required: z.boolean(),
  sources: z.array(z.string().max(1000)).max(50),
  unsupported_claims: z.array(z.string().max(1000)).max(50),
  provenance: z.array(EvidenceProvenanceSchema).max(100).optional()
}).strict();

export const MemoryAssessmentSchema = z.object({
  relevant_memory_ids: z.array(z.string().max(256)).max(50),
  stale_memory_ids: z.array(z.string().max(256)).max(50),
  conflicting_memory_ids: z.array(z.string().max(256)).max(50),
  access_decision: z.enum([
    "allowed",
    "denied",
    "requires_authorization",
    "not_applicable"
  ])
}).strict();

// --------------------------------------------------
// ENGINE METADATA
// --------------------------------------------------

export const ProcessingModeSchema = z.enum([
  "standard",
  "low_resource",
  "offline",
  "replay"
]);

export const ExecutionEnvironmentSchema = z.enum([
  "browser",
  "cloud",
  "edge",
  "local",
  "unknown"
]);

export const RequestMetadataSchema = z.object({
  request_id: z.string().min(1).max(256),
  session_id: z.string().max(256).nullable().optional(),
  project_id: z.string().max(256).nullable().optional(),
  user_id: z.string().max(256).nullable().optional(),
  created_at: z.string().datetime()
}).strict();

export const ProcessingMetadataSchema = z.object({
  engine_name: z.string().min(1).max(200),
  engine_version: z.literal(ENGINE_VERSION),
  schema_version: z.literal(SCHEMA_VERSION),
  processing_mode: ProcessingModeSchema,
  execution_environment: ExecutionEnvironmentSchema,
  started_at: z.string().datetime(),
  completed_at: z.string().datetime().nullable().optional(),
  processing_time_ms: z.number().min(0)
}).strict();

export const ReproducibilityMetadataSchema = z.object({
  replay_supported: z.boolean(),
  input_hash: z.string().min(1).max(256),
  context_version: z.string().min(1).max(100),
  policy_version: z.string().min(1).max(100),
  analyzer_versions: z.record(z.string(), z.string())
}).strict();

export const EngineMetadataSchema = z.object({
  request: RequestMetadataSchema,
  processing: ProcessingMetadataSchema,
  reproducibility: ReproducibilityMetadataSchema
}).strict();

// --------------------------------------------------
// COMPLETE INPUT UNDERSTANDING RESULT
// --------------------------------------------------

export const InputUnderstandingSchema = z.object({
  schema_version: z.literal(SCHEMA_VERSION),
  engine_version: z.literal(ENGINE_VERSION),

  original_input: z.string().min(1).max(MAX_INPUT_CHARACTERS),
  normalized_input: z.string().min(1).max(MAX_INPUT_CHARACTERS),

  message_type: MessageTypeSchema,
  primary_intent: IntentSchema,
  intent_candidates: z.array(IntentCandidateSchema).max(20),

  language: LanguageSchema,
  entities: z.array(EntitySchema).max(100),
  negation: NegationSchema,
  context: ContextSchema,
  tasks: z.array(TaskSchema).max(50),

  temporal: TemporalSchema.optional(),

  confidence: ConfidenceSchema,
  uncertainty: UncertaintySchema,
  clarification: ClarificationSchema,

  corrections: z.array(CorrectionSchema).max(50).optional(),
  memory_assessment: MemoryAssessmentSchema.optional(),

  authority: AuthoritySchema,
  risk: RiskSchema,
  evidence: EvidenceSchema,

  needs_user_clarification: z.boolean(),

  metadata: EngineMetadataSchema
}).strict();

// --------------------------------------------------
// INFERRED TYPES
// --------------------------------------------------

export type InputUnderstanding = z.infer<
  typeof InputUnderstandingSchema
>;

export type Intent = z.infer<typeof IntentSchema>;

export type MessageType = z.infer<typeof MessageTypeSchema>;

export type LanguageAssessment = z.infer<
  typeof LanguageSchema
>;

export type Entity = z.infer<typeof EntitySchema>;

export type Task = z.infer<typeof TaskSchema>;

export type EngineMetadataContract = z.infer<typeof EngineMetadataSchema>;
export type IntentCandidate = z.infer<typeof IntentCandidateSchema>;
export type Negation = z.infer<typeof NegationSchema>;
export type ContextReference = z.infer<typeof ContextReferenceSchema>;
export type TaskDependency = z.infer<typeof TaskDependencySchema>;
export type TemporalEvent = z.infer<typeof TemporalEventSchema>;
export type Temporal = z.infer<typeof TemporalSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Uncertainty = z.infer<typeof UncertaintySchema>;
export type Clarification = z.infer<typeof ClarificationSchema>;
export type Correction = z.infer<typeof CorrectionSchema>;
export type Authority = z.infer<typeof AuthoritySchema>;
export type Risk = z.infer<typeof RiskSchema>;
export type EvidenceProvenance = z.infer<typeof EvidenceProvenanceSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type MemoryAssessment = z.infer<typeof MemoryAssessmentSchema>;
export type ProcessingMode = z.infer<typeof ProcessingModeSchema>;
export type ExecutionEnvironment = z.infer<typeof ExecutionEnvironmentSchema>;
export type RequestMetadataContract = z.infer<typeof RequestMetadataSchema>;
export type ProcessingMetadataContract = z.infer<typeof ProcessingMetadataSchema>;
export type ReproducibilityMetadataContract = z.infer<typeof ReproducibilityMetadataSchema>;

// --------------------------------------------------
// VALIDATION
// --------------------------------------------------

export function validateInputUnderstanding(
  input: unknown
): InputUnderstanding {
  return InputUnderstandingSchema.parse(input);
}

export function safeValidateInputUnderstanding(input: unknown) {
  return InputUnderstandingSchema.safeParse(input);
}
