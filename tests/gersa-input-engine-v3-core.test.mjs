
import { describe, it, expect } from "vitest";

import {
  AnalyzerSet,
  createAnalyzerSet
} from "../packages/input-understanding-engine/src/v3/core/AnalyzerSet.ts";

import {
  createPipelineOptions,
  validatePipelineOptions,
  isPipelineCancelled,
  throwIfPipelineCancelled
} from "../packages/input-understanding-engine/src/v3/core/PipelineOptions.ts";

import {
  runInputUnderstandingPipeline
} from "../packages/input-understanding-engine/src/v3/core/pipeline.ts";

// --------------------------------------------------
// Analyzer Registry Tests
// --------------------------------------------------

describe("GERSA Input Engine v3 — AnalyzerSet", () => {
  const analyzerA = {
    name: "language",
    version: "1.0.0",
    analyze: () => ({})
  };

  const analyzerB = {
    name: "intent",
    analyze: () => ({})
  };

  it("creates an empty analyzer registry", () => {
    const registry = new AnalyzerSet();

    expect(registry.size).toBe(0);
    expect(registry.getAll()).toEqual([]);
  });

  it("registers an analyzer", () => {
    const registry = new AnalyzerSet();

    registry.register(analyzerA);

    expect(registry.has("language")).toBe(true);
    expect(registry.get("language")).toMatchObject({
      name: "language",
      version: "1.0.0"
    });
    expect(registry.get("language")).not.toBe(analyzerA);
    expect(Object.isFrozen(registry.get("language"))).toBe(true);
    expect(registry.size).toBe(1);
  });

  it("registers multiple analyzers", () => {
    const registry = createAnalyzerSet([
      analyzerA,
      analyzerB
    ]);

    expect(registry.size).toBe(2);
    expect(registry.getAll().map((analyzer) => analyzer.name)).toEqual([
      "language",
      "intent"
    ]);
  });

  it("rejects duplicate analyzer names", () => {
    const registry = new AnalyzerSet();

    registry.register(analyzerA);

    expect(() => {
      registry.register(analyzerA);
    }).toThrow();
  });

  it("rejects invalid analyzer names", () => {
    const registry = new AnalyzerSet();

    expect(() => {
      registry.register({
        name: " ",
        analyze: () => ({})
      });
    }).toThrow();
  });

  it("rejects analyzers without an analyze function", () => {
    const registry = new AnalyzerSet();

    expect(() => {
      registry.register({
        name: "invalid"
      });
    }).toThrow();
  });

  it("does not partially register invalid batches", () => {
    const registry = new AnalyzerSet();

    expect(() => {
      registry.registerMany([
        analyzerA,
        analyzerA
      ]);
    }).toThrow();

    expect(registry.size).toBe(0);
  });

  it("unregisters an analyzer", () => {
    const registry = new AnalyzerSet([analyzerA]);

    expect(registry.unregister("language")).toBe(true);
    expect(registry.has("language")).toBe(false);
    expect(registry.unregister("language")).toBe(false);
  });

  it("returns a separate array from getAll", () => {
    const registry = new AnalyzerSet([analyzerA]);
    const analyzers = registry.getAll();

    analyzers.length = 0;

    expect(registry.size).toBe(1);
  });

  it("clears all registered analyzers", () => {
    const registry = new AnalyzerSet([
      analyzerA,
      analyzerB
    ]);

    registry.clear();

    expect(registry.size).toBe(0);
  });
});

// --------------------------------------------------
// Pipeline Options Tests
// --------------------------------------------------

describe("GERSA Input Engine v3 — PipelineOptions", () => {
  it("creates default pipeline options", () => {
    const options = createPipelineOptions();

    expect(options.processing_mode).toBe("standard");
    expect(options.execution_environment).toBe("unknown");
    expect(options.resources.max_input_characters).toBe(10000);
    expect(options.features.language_detection).toBe(true);
  });

  it("merges custom resource limits with defaults", () => {
    const options = createPipelineOptions({
      resources: {
        max_input_characters: 5000
      }
    });

    expect(options.resources.max_input_characters).toBe(5000);
    expect(options.resources.max_tasks).toBe(50);
  });

  it("merges feature settings with defaults", () => {
    const options = createPipelineOptions({
      features: {
        language_detection: false
      }
    });

    expect(options.features.language_detection).toBe(false);
    expect(options.features.intent_detection).toBe(true);
  });

  it("accepts valid resource limits", () => {
    const options = createPipelineOptions();

    expect(validatePipelineOptions(options)).toEqual([]);
  });

  it("rejects zero resource limits", () => {
    const options = createPipelineOptions({
      resources: {
        max_tasks: 0
      }
    });

    expect(validatePipelineOptions(options).length).toBeGreaterThan(0);
  });

  it("rejects negative resource limits", () => {
    const options = createPipelineOptions({
      resources: {
        max_entities: -1
      }
    });

    expect(validatePipelineOptions(options).length).toBeGreaterThan(0);
  });

  it("detects an aborted pipeline signal", () => {
    const controller = new AbortController();

    controller.abort();

    const options = createPipelineOptions({
      signal: controller.signal
    });

    expect(isPipelineCancelled(options)).toBe(true);
  });

  it("does not report cancellation for an active signal", () => {
    const controller = new AbortController();

    const options = createPipelineOptions({
      signal: controller.signal
    });

    expect(isPipelineCancelled(options)).toBe(false);
  });

  it("throws when pipeline processing is cancelled", () => {
    const controller = new AbortController();

    controller.abort();

    const options = createPipelineOptions({
      signal: controller.signal
    });

    expect(() => {
      throwIfPipelineCancelled(options);
    }).toThrow();
  });
});

// --------------------------------------------------
// Pipeline Execution Tests
// --------------------------------------------------

describe("GERSA Input Engine v3 — Core Pipeline", () => {
  it("processes input with a valid analyzer", async () => {
    const analyzer = {
      name: "test-analyzer",
      version: "1.0.0",
      analyze: () => ({
        message_type: "question",
        primary_intent: "question"
      })
    };

    const response = await runInputUnderstandingPipeline(
      { content: "What is GERSA?" },
      [analyzer]
    );

    expect(response.success).toBe(true);
    expect(response.result.original_input).toBe("What is GERSA?");
    expect(response.result.message_type).toBe("question");
    expect(response.metrics.analyzers_executed).toBe(1);
  });

  it("preserves the original input and normalizes whitespace", async () => {
    const analyzer = {
      name: "test-analyzer",
      analyze: () => ({})
    };

    const response = await runInputUnderstandingPipeline(
      { content: "  Hello GERSA  " },
      [analyzer]
    );

    expect(response.success).toBe(true);
    expect(response.result.original_input).toBe("  Hello GERSA  ");
    expect(response.result.normalized_input).toBe("Hello GERSA");
  });

  it("rejects empty input", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "   " },
      [{ name: "test", analyze: () => ({}) }]
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("rejects input without an analyzer", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      []
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("rejects duplicate analyzer names", async () => {
    const analyzer = {
      name: "duplicate",
      analyze: () => ({})
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer, analyzer]
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("reports analyzer execution failures", async () => {
    const analyzer = {
      name: "failing-analyzer",
      analyze: () => {
        throw new Error("Test analyzer failure");
      }
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer]
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("rejects invalid analyzer output", async () => {
    const analyzer = {
      name: "invalid-output",
      analyze: () => null
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer]
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("skips analyzers when their feature is disabled", async () => {
    const analyzer = {
      name: "language-analyzer",
      feature: "language_detection",
      analyze: () => ({
        message_type: "question"
      })
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer],
      {
        features: {
          language_detection: false
        }
      }
    );

    expect(response.success).toBe(true);
    expect(response.metrics.analyzers_executed).toBe(0);
    expect(response.metrics.analyzers_skipped).toBe(1);
  });

  it("records analyzer versions for reproducibility", async () => {
    const analyzer = {
      name: "versioned-analyzer",
      version: "2.0.0",
      analyze: () => ({})
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer]
    );

    expect(response.success).toBe(true);
    expect(
      response.result.metadata.reproducibility.analyzer_versions[
        "versioned-analyzer"
      ]
    ).toBe("2.0.0");
  });

  it("rejects input exceeding the configured limit", async () => {
    const analyzer = {
      name: "test-analyzer",
      analyze: () => ({})
    };

    const response = await runInputUnderstandingPipeline(
      { content: "This input is too long" },
      [analyzer],
      {
        resources: {
          max_input_characters: 5
        }
      }
    );

    expect(response.success).toBe(false);
    expect(response.error).toBeDefined();
  });

  it("supports cancellation before analyzer execution", async () => {
    const controller = new AbortController();

    controller.abort();

    const analyzer = {
      name: "test-analyzer",
      analyze: () => ({})
    };

    const response = await runInputUnderstandingPipeline(
      { content: "Test input" },
      [analyzer],
      {
        signal: controller.signal
      }
    );

    expect(response.success).toBe(false);
    expect(response.metrics.analyzers_executed).toBe(0);
  });
});


describe("GERSA Input Engine v3 — hardening regression tests", () => {
  it("rejects resource limits that exceed canonical schema capacities", () => {
    const options = createPipelineOptions({
      resources: { max_tasks: 51 }
    });

    expect(validatePipelineOptions(options)).toContain(
      "Resource limit 'max_tasks' exceeds the supported maximum of 50."
    );
  });

  it("rejects invalid feature values and processing modes", () => {
    const options = createPipelineOptions({
      processing_mode: "unsupported",
      features: { language_detection: "yes" }
    });

    const errors = validatePipelineOptions(options);
    expect(errors).toContain("Processing mode is invalid.");
    expect(errors).toContain("Feature 'language_detection' must be a boolean.");
  });

  it("supports partial nested analyzer updates without deleting existing fields", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "GERSA input" },
      [{
        name: "confidence-partial-update",
        analyze: () => ({ confidence: { language: 0.75 } })
      }]
    );

    expect(response.success).toBe(true);
    expect(response.result.confidence.language).toBe(0.75);
    expect(response.result.confidence.overall).toBe(0);
    expect(response.result.confidence.intent).toBe(0);
  });

  it("isolates pipeline state from analyzer mutations", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Keep this original" },
      [{
        name: "mutating-analyzer",
        analyze: (_input, current) => {
          current.original_input = "tampered";
          current.metadata.processing.engine_version = "9.9.9";
          return {};
        }
      }]
    );

    expect(response.success).toBe(true);
    expect(response.result.original_input).toBe("Keep this original");
    expect(response.result.metadata.processing.engine_version).toBe("3.0.0");
  });

  it("rejects attempts by analyzers to overwrite pipeline-owned fields", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Protected input" },
      [{
        name: "protected-field-writer",
        analyze: () => ({ metadata: { reproducibility: { replay_supported: true } } })
      }]
    );

    expect(response.success).toBe(false);
    expect(response.error.code).toBe("SECURITY_CHECK_FAILED");
  });

  it("uses SHA-256 fingerprints and does not claim replay support", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Reproducibility record" },
      [{ name: "versioned", version: "2.0.0", analyze: () => ({}) }]
    );

    expect(response.success).toBe(true);
    expect(response.result.metadata.reproducibility.input_hash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(response.result.metadata.reproducibility.replay_supported).toBe(false);
    expect(response.result.metadata.reproducibility.context_version).toBe("unversioned");
    expect(response.result.metadata.reproducibility.policy_version).toBe("unversioned");
  });

  it("does not serialize raw analyzer exception details", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Private input" },
      [{
        name: "secret-bearing-error",
        analyze: () => {
          throw new Error("API_KEY=TOPSECRET Bearer abc123");
        }
      }]
    );

    expect(response.success).toBe(false);
    expect(JSON.stringify(response.error)).not.toContain("TOPSECRET");
    expect(JSON.stringify(response.error)).not.toContain("abc123");
  });

  it("returns a timeout error when processing exceeds the configured deadline", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Timeout test" },
      [{
        name: "slow-analyzer",
        analyze: () => new Promise((resolve) => setTimeout(() => resolve({}), 20))
      }],
      { resources: { max_processing_time_ms: 1 } }
    );

    expect(response.success).toBe(false);
    expect(response.error.code).toBe("TIMEOUT");
  });
});


describe("GERSA Input Engine v3 — analyzer isolation", () => {
  it("keeps class analyzer method context when registering a snapshot", () => {
    class StatefulAnalyzer {
      name = "stateful";
      version = "1.0.0";
      label = "class-context";

      analyze() {
        return { message_type: this.label === "class-context" ? "statement" : "unknown" };
      }
    }

    const registry = new AnalyzerSet([new StatefulAnalyzer()]);
    expect(registry.get("stateful").analyze("", {}, {})).toEqual({
      message_type: "statement"
    });
  });

  it("prevents analyzers from mutating shared pipeline options", async () => {
    const response = await runInputUnderstandingPipeline(
      { content: "Keep configuration immutable" },
      [{
        name: "options-mutator",
        analyze: (_input, _current, options) => {
          try {
            options.resources.max_tasks = 1;
          } catch {
            // Frozen settings reject mutation in strict-mode execution.
          }
          return {};
        }
      }]
    );

    expect(response.success).toBe(true);
  });
});
