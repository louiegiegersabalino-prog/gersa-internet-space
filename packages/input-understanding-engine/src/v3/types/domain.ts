/**
 * GERSA Input Understanding Engine v3
 * Core Domain Types
 *
 * Domain aliases are derived from the canonical Zod schemas.
 * This prevents independent interfaces from drifting away from schema.ts.
 */

import type {
  InputUnderstanding,
  Intent as CanonicalIntent,
  MessageType as CanonicalMessageType,
  IntentCandidate as CanonicalIntentCandidate,
  Entity as CanonicalEntity,
  Negation as CanonicalNegation,
  ContextReference as CanonicalContextReference,
  TaskDependency as CanonicalTaskDependency,
  Task as CanonicalTask,
  Confidence as CanonicalConfidence,
  Clarification as CanonicalClarification,
  Authority as CanonicalAuthority,
  Risk as CanonicalRisk,
  Uncertainty as CanonicalUncertainty,
  EvidenceProvenance as CanonicalEvidenceProvenance,
  EngineMetadataContract
} from "./schema.js";

export type EngineVersion = "3.0.0";

export type MessageType = CanonicalMessageType;
export type Language = string;
export type Intent = CanonicalIntent;

export type ConfidenceLevel =
  | "very_low"
  | "low"
  | "medium"
  | "high"
  | "very_high";

export type RiskLevel = CanonicalRisk["level"];
export type UncertaintyType = NonNullable<CanonicalUncertainty["types"]>[number];
export type InstructionSource = CanonicalAuthority["instruction_source"];

export type IntentCandidate = CanonicalIntentCandidate;
export type Entity = CanonicalEntity;
export type Negation = CanonicalNegation;
export type ContextReference = CanonicalContextReference;
export type TaskDependency = CanonicalTaskDependency;
export type Task = CanonicalTask;
export type ConfidenceAssessment = CanonicalConfidence;
export type ClarificationRequest = CanonicalClarification;
export type AuthorityAssessment = CanonicalAuthority;
export type RiskAssessment = CanonicalRisk;
export type UncertaintyAssessment = CanonicalUncertainty;
export type EvidenceReference = CanonicalEvidenceProvenance;
export type EngineMetadata = EngineMetadataContract;

export interface InputMessage {
  content: string;
  message_type?: MessageType;
  language?: Language;
}

/** Canonical result alias retained for domain-oriented consumers. */
export type InputUnderstandingResult = InputUnderstanding;
