import { describe, expect, it } from "vitest";
import { evaluateClaimEvidence } from "./verification.js";
describe("GERSA evidence conflict resolution",()=>{
 it("leaves context-only evidence unverified",()=>expect(evaluateClaimEvidence({evidence:[{id:"e1",relation:"context"}]}).status).toBe("unverified"));
 it("flags mixed evidence",()=>expect(evaluateClaimEvidence({evidence:[{relation:"supports"},{relation:"contradicts"}]})).toMatchObject({signal:"mixed",status:"partially_verified"}));
 it("requires explicit review to verify",()=>expect(evaluateClaimEvidence({evidence:[{relation:"supports"}],reviewerStatus:"verified"}).status).toBe("unverified"));
 it("accepts explicit reviewed positive decision without contradiction",()=>expect(evaluateClaimEvidence({evidence:[{relation:"supports"}],reviewed:true,reviewerStatus:"verified"}).status).toBe("verified"));
 it("does not override contradictory evidence with a verified label",()=>expect(evaluateClaimEvidence({evidence:[{relation:"supports"},{relation:"contradicts"}],reviewed:true,reviewerStatus:"verified"}).status).toBe("partially_verified"));
 it("rejects invalid relations and statuses",()=>{expect(()=>evaluateClaimEvidence({evidence:[{relation:"maybe"}]})).toThrow("reviewed supports");expect(()=>evaluateClaimEvidence({reviewerStatus:"certain"})).toThrow("Unsupported");});
});
