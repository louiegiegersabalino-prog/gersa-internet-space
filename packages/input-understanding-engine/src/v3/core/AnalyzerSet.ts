/**
 * GERSA Input Understanding Engine v3
 * Analyzer Registry
 *
 * Stores validated, shallow-frozen analyzer descriptors in registration order.
 */

import type { PipelineAnalyzer } from "./pipeline.js";
import { createEngineError } from "../types/errors.js";

function snapshotAnalyzer(analyzer: PipelineAnalyzer): PipelineAnalyzer {
  const name = analyzer.name;
  const version = analyzer.version;
  const feature = analyzer.feature;
  const analyze = analyzer.analyze;

  return Object.freeze({
    name,
    version,
    feature,
    analyze: analyze.bind(analyzer)
  });
}

export class AnalyzerSet {
  private readonly analyzers = new Map<string, PipelineAnalyzer>();

  constructor(initialAnalyzers: PipelineAnalyzer[] = []) {
    this.registerMany(initialAnalyzers);
  }

  register(analyzer: PipelineAnalyzer): this {
    this.validateAnalyzer(analyzer);

    if (this.analyzers.has(analyzer.name)) {
      throw createEngineError({
        code: "ANALYSIS_FAILED",
        category: "analysis",
        severity: "error",
        message: "An analyzer with this name is already registered.",
        details: { stage: "analyzer_registration" }
      });
    }

    this.analyzers.set(analyzer.name, snapshotAnalyzer(analyzer));
    return this;
  }

  /**
   * Validates the entire batch before changing registry state.
   */
  registerMany(analyzers: PipelineAnalyzer[]): this {
    if (!Array.isArray(analyzers)) {
      throw new TypeError("Analyzers must be provided as an array.");
    }

    const pending = new Map<string, PipelineAnalyzer>();

    for (const analyzer of analyzers) {
      this.validateAnalyzer(analyzer);

      if (this.analyzers.has(analyzer.name) || pending.has(analyzer.name)) {
        throw createEngineError({
          code: "ANALYSIS_FAILED",
          category: "analysis",
          severity: "error",
          message: "Duplicate analyzer registration was rejected.",
          details: { stage: "analyzer_registration" }
        });
      }

      pending.set(analyzer.name, snapshotAnalyzer(analyzer));
    }

    for (const [name, analyzer] of pending) {
      this.analyzers.set(name, analyzer);
    }

    return this;
  }

  unregister(name: string): boolean {
    return typeof name === "string" ? this.analyzers.delete(name) : false;
  }

  get(name: string): PipelineAnalyzer | undefined {
    return this.analyzers.get(name);
  }

  has(name: string): boolean {
    return this.analyzers.has(name);
  }

  /**
   * A fresh array is returned. The registered descriptors themselves are
   * shallow-frozen snapshots, so callers cannot replace their name/version/
   * feature/analyze fields after registration.
   */
  getAll(): PipelineAnalyzer[] {
    return Array.from(this.analyzers.values());
  }

  get size(): number {
    return this.analyzers.size;
  }

  clear(): void {
    this.analyzers.clear();
  }

  private validateAnalyzer(analyzer: PipelineAnalyzer): void {
    if (!analyzer || typeof analyzer !== "object" || Array.isArray(analyzer)) {
      throw new TypeError("Invalid analyzer: expected an object.");
    }

    if (
      typeof analyzer.name !== "string" ||
      analyzer.name.trim().length === 0 ||
      analyzer.name !== analyzer.name.trim()
    ) {
      throw new TypeError("Invalid analyzer: name must be non-empty and trimmed.");
    }

    if (typeof analyzer.analyze !== "function") {
      throw new TypeError("Invalid analyzer: analyze must be a function.");
    }

    if (
      analyzer.version !== undefined &&
      (
        typeof analyzer.version !== "string" ||
        analyzer.version.trim().length === 0 ||
        analyzer.version !== analyzer.version.trim()
      )
    ) {
      throw new TypeError("Invalid analyzer: version must be non-empty and trimmed.");
    }

    if (
      analyzer.feature !== undefined &&
      ![
        "language_detection",
        "intent_detection",
        "entity_extraction",
        "context_resolution",
        "reference_resolution",
        "instruction_analysis",
        "risk_assessment",
        "evidence_analysis",
        "clarification_detection"
      ].includes(analyzer.feature)
    ) {
      throw new TypeError("Invalid analyzer: feature is not a supported pipeline feature.");
    }
  }
}

export function createAnalyzerSet(
  analyzers: PipelineAnalyzer[] = []
): AnalyzerSet {
  return new AnalyzerSet(analyzers);
}
