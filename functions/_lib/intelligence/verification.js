import { EVIDENCE_RELATIONS, CLAIM_STATUSES } from "./contracts.js";
/** Summarizes pre-reviewed relations; it does not infer semantic truth. */
export function evaluateClaimEvidence({ evidence = [], reviewed = false, reviewerStatus = null } = {}) {
 if (!Array.isArray(evidence)) throw new TypeError("evidence must be an array");
 for (const item of evidence) if (!item || !EVIDENCE_RELATIONS.includes(item.relation)) throw new TypeError("Every evidence item must have a reviewed supports, contradicts, or context relation");
 if (reviewerStatus !== null && !CLAIM_STATUSES.includes(reviewerStatus)) throw new TypeError("Unsupported reviewer status");
 const supporting=evidence.filter(x=>x.relation==="supports"), contradicting=evidence.filter(x=>x.relation==="contradicts"), contextual=evidence.filter(x=>x.relation==="context");
 const signal=supporting.length&&contradicting.length?"mixed":supporting.length?"supporting":contradicting.length?"contradicting":"insufficient";
 let status=signal==="mixed"?"partially_verified":signal==="contradicting"?"contradicted":"unverified";
 if (reviewed===true && reviewerStatus!==null) {
  if (reviewerStatus==="verified" && supporting.length>0 && contradicting.length===0) status="verified";
  else if (reviewerStatus==="outdated") status="outdated";
  else if (reviewerStatus==="partially_verified" && supporting.length>0) status="partially_verified";
  else if (reviewerStatus==="contradicted" && contradicting.length>0) status="contradicted";
  else if (reviewerStatus==="unverified") status="unverified";
 }
 return Object.freeze({signal,status,counts:Object.freeze({supporting:supporting.length,contradicting:contradicting.length,contextual:contextual.length,total:evidence.length}),evidenceIds:Object.freeze(evidence.map(x=>x.id).filter(x=>typeof x==="string")),reviewed:reviewed===true,limitations:Object.freeze(["Evidence relations are inputs and are not semantically inferred here.","Different URLs or publishers do not prove source independence.","Verified status requires an explicit reviewer decision."])});
}
