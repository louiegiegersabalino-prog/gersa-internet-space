
/**
 * GERSA Input Understanding Engine v3
 * Analyzer Registry
 *
 * Manages analyzer registration, lookup, removal,
 * validation, and ordered retrieval.
 */

import type { PipelineAnalyzer } from "./pipeline.js";

export class AnalyzerSet {
  private readonly analyzers = new Map<string, PipelineAnalyzer>();

  constructor(initialAnalyzers: PipelineAnalyzer[] = []) {
    this.registerMany(initialAnalyzers);
  }

  /**
   * Register one analyzer.
   */
  register(analyzer: PipelineAnalyzer): this {
    this.validateAnalyzer(analyzer);

    if (this.analyzers.has(analyzer.name)) {
      throw new Error(
        `Analyzer '${analyzer.name}' is already registered.`
      );
    }

    this.analyzers.set(analyzer.name, analyzer);

    return this;
  }

  /**
   * Register multiple analyzers.
   * Validation is completed before modifying the registry.
   */
  registerMany(analyzers: PipelineAnalyzer[]): this {
    if (!Array.isArray(analyzers)) {
      throw new Error("Analyzers must be provided as an array.");
    }

    const pending = new Map<string, PipelineAnalyzer>();

    for (const analyzer of analyzers) {
      this.validateAnalyzer(analyzer);

      if (
        this.analyzers.has(analyzer.name) ||
        pending.has(analyzer.name)
      ) {
        throw new Error(
          `Duplicate analyzer name: '${analyzer.name}'.`
        );
      }

      pending.set(analyzer.name, analyzer);
    }

    for (const [name, analyzer] of pending) {
      this.analyzers.set(name, analyzer);
    }

    return this;
  }

  /**
   * Remove an analyzer by name.
   */
  unregister(name: string): boolean {
    return this.analyzers.delete(name);
  }

  /**
   * Find an analyzer by name.
   */
  get(name: string): PipelineAnalyzer | undefined {
    return this.analyzers.get(name);
  }

  /**
   * Check whether an analyzer is registered.
   */
  has(name: string): boolean {
    return this.analyzers.has(name);
  }

  /**
   * Return all registered analyzers in registration order.
   * A new array is returned to protect the internal registry.
   */
  getAll(): PipelineAnalyzer[] {
    return Array.from(this.analyzers.values());
  }

  /**
   * Return the number of registered analyzers.
   */
  get size(): number {
    return this.analyzers.size;
  }

  /**
   * Remove all registered analyzers.
   */
  clear(): void {
    this.analyzers.clear();
  }

  /**
   * Validate analyzer structure before registration.
   */
  private validateAnalyzer(
    analyzer: PipelineAnalyzer
  ): void {
    if (!analyzer || typeof analyzer !== "object") {
      throw new Error("Invalid analyzer: expected an object.");
    }

    if (
      typeof analyzer.name !== "string" ||
      analyzer.name.trim().length === 0
    ) {
      throw new Error(
        "Invalid analyzer: a non-empty name is required."
      );
    }

    if (analyzer.name !== analyzer.name.trim()) {
      throw new Error(
        "Invalid analyzer: name cannot contain leading or trailing spaces."
      );
    }

    if (typeof analyzer.analyze !== "function") {
      throw new Error(
        `Invalid analyzer '${analyzer.name}': analyze must be a function.`
      );
    }

    if (
      analyzer.version !== undefined &&
      (
        typeof analyzer.version !== "string" ||
        analyzer.version.trim().length === 0
      )
    ) {
      throw new Error(
        `Invalid analyzer '${analyzer.name}': version must be a non-empty string.`
      );
    }
  }
}

/**
 * Create an empty or pre-populated analyzer registry.
 */
export function createAnalyzerSet(
  analyzers: PipelineAnalyzer[] = []
): AnalyzerSet {
  return new AnalyzerSet(analyzers);
}
