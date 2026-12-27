import { describe, expect, it } from "vitest";
import { routeOneBrainIntent } from "./router.js";
const input = (primary_intent, original_input) => ({
  primary_intent, original_input, needs_user_clarification: false, clarification: { required: false }
});
describe("One Brain capability refinement", () => {
  it("routes Filipino image requests", () => expect(routeOneBrainIntent(input("creation", "Gumawa ka ng larawan ng Earth."))).toMatchObject({ capability: "image_generation" }));
  it("routes Taglish image requests", () => expect(routeOneBrainIntent(input("creation", "Gawan mo ako ng image ng pusa."))).toMatchObject({ capability: "image_generation" }));
  it("asks for an image subject when the request only says generate image", () => expect(routeOneBrainIntent(input("creation", "Generate image: gawan"))).toMatchObject({ capability: null, needsClarification: true }));
  it("asks for an image subject when a Filipino image command is incomplete", () => expect(routeOneBrainIntent(input("creation", "Gawan mo ako ng larawan"))).toMatchObject({ capability: null, needsClarification: true }));
  it("routes Filipino image requests that name a visual subject without saying image", () => expect(routeOneBrainIntent(input("creation", "Gawan mo ako ng galit na dragon."))).toMatchObject({ capability: "image_generation" }));
  it("routes English image requests that name a visual subject without saying image", () => expect(routeOneBrainIntent(input("creation", "Make me an angry dragon."))).toMatchObject({ capability: "image_generation" }));
  it("routes Taglish requests for a visual character", () => expect(routeOneBrainIntent(input("creation", "Gawan mo ako ng futuristic na robot."))).toMatchObject({ capability: "image_generation" }));
  it("routes English image requests with a request pronoun and descriptive words", () => expect(routeOneBrainIntent(input("creation", "Make me a beautiful cinematic image of a city."))).toMatchObject({ capability: "image_generation" }));
  it("routes Filipino image requests with descriptive words", () => expect(routeOneBrainIntent(input("creation", "Gawan mo ako ng magandang futuristic na larawan ng Maynila."))).toMatchObject({ capability: "image_generation" }));
  it("routes Taglish poster requests with descriptive words", () => expect(routeOneBrainIntent(input("creation", "Gumawa ka ng minimalist event poster para sa concert."))).toMatchObject({ capability: "image_generation" }));
  it("keeps explicit sketch requests on the sketching capability", () => expect(routeOneBrainIntent(input("creation", "Make a sketch of a small house."))).toMatchObject({ capability: "sketching" }));
  it("routes direct English drawing requests to the drawing capability", () => expect(routeOneBrainIntent(input("creation", "Draw me a dragon."))).toMatchObject({ capability: "drawing" }));
  it("routes direct Filipino drawing requests to the drawing capability", () => expect(routeOneBrainIntent(input("creation", "Iguhit mo ang isang dragon."))).toMatchObject({ capability: "drawing" }));
  it("routes video requests", () => expect(routeOneBrainIntent(input("creation", "Create a short video."))).toMatchObject({ capability: "video_generation" }));
  it("routes code requests", () => expect(routeOneBrainIntent(input("technical", "Write code for a React app."))).toMatchObject({ capability: "code_generation" }));
  it("identifies audio requests as an explicit capability", () => expect(routeOneBrainIntent(input("creation", "Create a song with vocals."))).toMatchObject({ capability: "audio", needsClarification: false }));
  it("identifies document file requests as an explicit capability", () => expect(routeOneBrainIntent(input("creation", "Generate a PDF report file."))).toMatchObject({ capability: "document_creation", needsClarification: false }));
  it("identifies 3D requests as an explicit capability", () => expect(routeOneBrainIntent(input("creation", "Design a 3D model of a house."))).toMatchObject({ capability: "three_d_design", needsClarification: false }));
  it("identifies automation requests as an explicit capability", () => expect(routeOneBrainIntent(input("technical", "Automate this workflow."))).toMatchObject({ capability: "automation", needsClarification: false }));
  it("routes the dedicated Drama Creator intent through its One Brain capability", () => expect(routeOneBrainIntent(input("drama_creation", ""))).toMatchObject({ capability: "drama_generation", needsClarification: false }));
  it("keeps ordinary questions on conversation", () => expect(routeOneBrainIntent(input("question", "What is a database?"))).toMatchObject({ capability: "conversation" }));
  it("does not guess unknown intent", () => expect(routeOneBrainIntent(input("unknown", "Maybe the blue one."))).toMatchObject({ capability: null, needsClarification: true }));
});
