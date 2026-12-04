
import { z } from "zod";

// GERSA Input Understanding Engine v3.0
// Foundational structured output contract.
// This file defines the data format, not the analysis logic.

export const ENGINE_VERSION = "3.0.0" as const;

export const MessageTypeSchema = z.enum([
  "statement",
  "question",
  "request",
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
  "research",
  "analysis",
  "planning",
  "creation",
  "modification",
  "continuation",
  "confirmation",
  "rejection",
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
  detected_language: z.string().min(1).max(35),
  languages_detected: z.array(z.string().min(1).max(35)).max(10),
  is_multilingual: z.boolean(),
  confidence: z.number().min(0).max(1)
}).strict();

export const IntentCandidateSchema = z.object({
  intent: IntentSchema,
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string().max(500)).max(10)
}).strict();

export const EntitySchema = z.object({
  name: z.string().min(1).max(200),
  type: z.string().min(1).max(100),
  confidence: z.number().min(0).max(1),
  references: z.array(z.string().max(200)).max(10)
}).strict();

export const NegationSchema = z.object({
  detected: z.boolean(),
  scope: z.string().max(1000).nullable(),
  targets: z.array(z.string().max(200)).max(20),
  temporary: z.boolean(),
  conditional: z.boolean(),
  cancellation: z.boolean()
}).strict();

export const ContextSchema = z.object({
  has_context: z.boolean(),
  topic: z.string().max(300).nullable(),
  project: z.string().max(300).nullable(),
  unresolved_references: z.array(z.string().max(200)).max(20),
  referenced_items: z.array(z.string().max(200)).max(30),
  relevant_context_ids: z.array(z.string().max(200)).max(30)
}).strict();

export const TaskSchema = z.object({
  id: z.string().min(1).max(100),
  description: z.string().min(1).max(2000),
  intent: IntentSchema,
  priority: z.enum(["low", "normal", "high", "urgent"]),
  dependencies: z.array(z.string().max(100)).max(20),
  sequence: z.number().int().min(0)
}).strict();

export const ConfidenceSchema = z.object({
  overall: z.number().min(0).max(1),
  language: z.number().min(0).max(1),
  intent: z.number().min(0).max(1),
  context: z.number().min(0).max(1),
  entities: z.number().min(0).max(1),
  references: z.number().min(0).max(1)
}).strict();

export const ClarificationSchema = z.object({
  required: z.boolean(),
  reason: z.string().max(1000).nullable(),
  questions: z.array(z.string().max(1000)).max(5)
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
  authorization_granted: z.boolean()
}).strict();

export const RiskSchema = z.object({
  level: z.enum(["none", "low", "medium", "high", "critical"]),
  reasons: z.array(z.string().max(500)).max(20),
  verification_required: z.boolean(),
  human_review_required: z.boolean()
}).strict();

export const UncertaintySchema = z.object({
  detected: z.boolean(),
  reasons: z.array(z.string().max(500)).max(20),
  missing_information: z.array(z.string().max(300)).max(20)
}).strict();

export const EvidenceSchema = z.object({
  verification_required: z.boolean(),
  sources: z.array(z.string().max(500)).max(30),
  unsupported_claims: z.array(z.string().max(500)).max(20)
}).strict();

export const InputUnderstandingSchema = z.object({
  schema_version: z.literal(ENGINE_VERSION),
  engine_version: z.literal(ENGINE_VERSION),

  original_input: z.string().min(1).max(10000),
  normalized_input: z.string().max(10000),

  message_type: MessageTypeSchema,
  primary_intent: IntentSchema,
  intent_candidates: z.array(IntentCandidateSchema).max(20),

  language: LanguageSchema,
  entities: z.array(EntitySchema).max(30),
  negation: NegationSchema,
  context: ContextSchema,

  tasks: z.array(TaskSchema).max(20),
  confidence: ConfidenceSchema,
  uncertainty: UncertaintySchema,
  clarification: ClarificationSchema,

  authority: AuthoritySchema,
  risk: RiskSchema,
  evidence: EvidenceSchema,

  needs_user_clarification: z.boolean(),

  metadata: z.object({
    processing_time_ms: z.number().min(0),
    analyzer_versions: z.record(z.string(), z.string()),
    created_at: z.string().datetime()
  }).strict()
}).strict();

export type InputUnderstanding = z.infer<
  typeof InputUnderstandingSchema
>;

export type Intent = z.infer<typeof IntentSchema>;

export type MessageType = z.infer<
  typeof MessageTypeSchema
>;

// Validates the complete structured output.
export function validateInputUnderstanding(
  value: unknown
): InputUnderstanding {
  return InputUnderstandingSchema.parse(value);
}
