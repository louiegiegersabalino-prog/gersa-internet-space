import { describe, expect, it } from "vitest";
import { extractClaimCandidates, matchEvidenceCandidates } from "./claims.js";
describe("GERSA claim extraction", () => {
 it("preserves source offsets and provenance", () => {
  const text="A short note. The research team published a detailed report in 2026.";
  const result=extractClaimCandidates(text,{sourceId:"s1",sourceUrl:"https://example.com"});
  expect(result).toHaveLength(1); expect(result[0]).toMatchObject({id:"candidate-1",text:"The research team published a detailed report in 2026.",sourceId:"s1",start:14,reviewStatus:"needs_review"});
  expect(text.slice(result[0].start,result[0].end)).toBe(result[0].text);
 });
 it("validates input bounds",()=>{expect(()=>extractClaimCandidates(" ")).toThrow("non-empty");expect(()=>extractClaimCandidates("x".repeat(50001))).toThrow("maximum");});
 it("matches lexical candidates without claiming truth",()=>{
  const matches=matchEvidenceCandidates([{id:"c1",text:"The research team published a detailed report in 2026."}],[{id:"e1",url:"https://example.com",title:"Research team report",excerpt:"The team published its detailed report during 2026."}]);
  expect(matches).toHaveLength(1); expect(matches[0]).toMatchObject({matchType:"lexical_candidate",relation:"undetermined",reviewRequired:true});
 });
 it("rejects weak overlap and invalid arguments",()=>{expect(matchEvidenceCandidates([{text:"Unrelated astronomy statement"}],[{title:"Weather report"}])).toEqual([]);expect(()=>matchEvidenceCandidates({},[])).toThrow("arrays");expect(()=>matchEvidenceCandidates([],[],{minSharedTerms:0})).toThrow("positive integer");});
});
