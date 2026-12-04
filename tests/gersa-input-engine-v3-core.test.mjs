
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
    expect(registry.get("language")).toBe(analyzerA);
    expect(registry.size).toBe(1);
  });

  it("registers multiple analyzers", () => {
    const registry = createAnalyzerSet([
      analyzerA,
      analyzerB
    ]);

    expect(registry.size).toBe(2);
    expect(registry.getAll()).toEqual([
      analyzerA,
      analyzerB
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
