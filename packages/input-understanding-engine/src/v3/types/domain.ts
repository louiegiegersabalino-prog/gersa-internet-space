/**
 * GERSA Input Understanding Engine v3
 * Core Domain Types
 *
 * Defines the shared domain-level types used by the engine.
 * Validation schemas are maintained separately in schema.ts.
 */

export type EngineVersion = "3.0.0";

export type MessageType =
  | "question"
  | "request"
  | "instruction"
  | "statement"
  | "correction"
  | "confirmation"
  | "rejection"
  | "continuation"
  | "unknown";

export type Language =
  | "fil"
  | "en"
  | "tl"
  | "taglish"
  | "multilingual"
  | "unknown";

export type Intent =
  | "question"
  | "request"
  | "research"
  | "analysis"
  | "planning"
  | "creation"
  | "modification"
  | "continuation"
  | "confirmation"
  | "rejection"
  | "suggestion"
  | "comparison"
  | "explanation"
  | "troubleshooting"
  | "decision_support"
  | "unknown";

export type ConfidenceLevel =
  | "very_low"
  | "low"
  | "medium"
  | "high"
  | "very_high";

export type RiskLevel =
  | "none"
  | "low"
  | "medium"
  | "high"
  | "critical";

export type UncertaintyType =
  | "ambiguous_intent"
  | "missing_information"
  | "unclear_reference"
  | "conflicting_context"
  | "insufficient_evidence"
  | "unknown";

export type InstructionSource =
  | "user"
  | "system"
  | "developer"
  | "quoted_content"
  | "external_content"
  | "unknown";

export interface IntentCandidate {
  intent: Intent;
  confidence: number;
  evidence?: string[];
}

export interface Entity {
  id?: string;
  name: string;
  type: string;
  value?: unknown;
  confidence: number;
}

export interface Negation {
  detected: boolean;
  scope?: string;
  target?: string;
  temporary?: boolean;
}

export interface ContextReference {
  type: "message" | "project" | "file" | "decision" | "task" | "memory";
  id: string;
  relevance: number;
}

export interface TaskDependency {
  task_id: string;
  dependency_type: "requires" | "blocks" | "related_to";
}

export interface Task {
  id: string;
  description: string;
  intent: Intent;
  priority: "low" | "normal" | "high" | "urgent";
  status: "pending" | "in_progress" | "completed" | "blocked";
  dependencies: TaskDependency[];
}

export interface ConfidenceAssessment {
  overall: number;
  intent?: number;
  language?: number;
  context?: number;
  reference?: number;
  entity?: number;
}

export interface ClarificationRequest {
  required: boolean;
  reason?: string;
  questions: string[];
}

export interface AuthorityAssessment {
  instruction_source: InstructionSource;
  contains_quoted_instructions: boolean;
  contains_external_instructions: boolean;
  authorization_required: boolean;
}

export interface RiskAssessment {
  level: RiskLevel;
  reasons: string[];
  impact?: string;
  reversible?: boolean;
  requires_verification: boolean;
}

export interface UncertaintyAssessment {
  detected: boolean;
  types: UncertaintyType[];
  explanation?: string;
}

export interface EvidenceReference {
  source_type: "user_input" | "conversation" | "memory" | "external_source" | "system";
  source_id?: string;
  claim?: string;
  verified: boolean;
  confidence?: number;
}

/**
 * Shared metadata for engine processing.
 */
export interface EngineMetadata {
  engine_version: EngineVersion;
  request_id: string;
  processed_at: string;
  processing_time_ms?: number;
}

/**
 * Raw input supplied to the engine.
 */
export interface InputMessage {
  content: string;
  message_type?: MessageType;
  language?: Language;
}

/**
 * Domain-level result produced by the engine.
 */
export interface InputUnderstandingResult {
  original_input: string;
  normalized_input: string;
  message_type: MessageType;
  language: Language;
  intents: IntentCandidate[];
  entities: Entity[];
  negation: Negation;
  context_references: ContextReference[];
  tasks: Task[];
  confidence: ConfidenceAssessment;
  clarification: ClarificationRequest;
  authority: AuthorityAssessment;
  risk: RiskAssessment;
  uncertainty: UncertaintyAssessment;
  evidence: EvidenceReference[];
  metadata: EngineMetadata;
}
