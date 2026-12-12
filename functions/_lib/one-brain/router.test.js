import { describe, expect, it } from "vitest";
import { routeOneBrainIntent } from "./router.js";

const input = (primary_intent, original_input) => ({
  primary_intent,
  original_input,
  needs_user_clarification: false,
  clarification: { required: false }
});

describe("One Brain capability refinement", () => {
  it("routes Filipino image requests", () => {
    expect(routeOneBrainIntent(input("creation", "Gumawa ka ng larawan ng Earth.")))
      .toMatchObject({ capability: "image_generation" });
  });

  it("routes English image requests", () => {
    expect(routeOneBrainIntent(input("creation", "Generate an image of a mountain.")))
      .toMatchObject({ capability: "image_generation" });
  });

  it("routes video requests with descriptive modifiers", () => {
    expect(routeOneBrainIntent(input("creation", "Create a short video.")))
      .toMatchObject({ capability: "video_generation" });
  });

  it("routes drawing, sketching, and lettering to their visual capabilities", () => {
    expect(routeOneBrainIntent(input("creation", "Draw a cat.")))
      .toMatchObject({ capability: "drawing" });
    expect(routeOneBrainIntent(input("creation", "Sketch a simple house.")))
      .toMatchObject({ capability: "sketching" });
    expect(routeOneBrainIntent(input("creation", "Create calligraphy lettering.")))
      .toMatchObject({ capability: "lettering" });
  });

  it("routes code requests", () => {
    expect(routeOneBrainIntent(input("technical", "Write code for a React app.")))
      .toMatchObject({ capability: "code_generation" });
  });

  it("routes greetings to conversation", () => {
    expect(routeOneBrainIntent(input("assistance", "hello gersa")))
      .toMatchObject({ capability: "conversation" });
  });

  it("keeps ordinary questions on conversation", () => {
    expect(routeOneBrainIntent(input("question", "What is a database?")))
      .toMatchObject({ capability: "conversation" });
  });

  it("does not guess unknown intent", () => {
    expect(routeOneBrainIntent(input("unknown", "Maybe the blue one.")))
      .toMatchObject({ capability: null, needsClarification: true });
  });
});
