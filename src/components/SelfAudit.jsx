import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Activity, AlertTriangle, CheckCircle2, ClipboardCheck, LoaderCircle, RefreshCw, ShieldCheck, CircleHelp, Code2, FileSearch, LockKeyhole } from "lucide-react";

const STATUS_LABELS = { pass: "Passed", warning: "Needs attention", not_checked: "Not checked" };
const SEVERITY_LABELS = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };

function StatusIcon({ status }) {
  if (status === "pass" || status === "healthy") return <CheckCircle2 size={18} />;
  if (status === "warning" || status === "attention") return <AlertTriangle size={18} />;
  return <CircleHelp size={18} />;
}

export default function SelfAudit() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  async function runAudit(scope) {
    if (loading) return;
    setLoading(scope);
    setError("");
    try {
      if (!supabase) throw new Error("Hindi available ang Supabase connection.");
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const token = data.session?.access_token;
      if (!token) throw new Error("Mag-login muli para magpatakbo ng Self-Audit.");

      const response = await fetch(`/api/self-audit?scope=${scope}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Hindi makumpleto ang Self-Audit.");
      setReport(result);
    } catch (auditError) {
      setError(auditError.message || "May problema habang nagpapatakbo ng Self-Audit.");
    } finally {
      setLoading("");
    }
  }

  const isCodeReport = report?.mode === "read-only-source-code";
  const isAIReport = report?.mode === "read-only-ai-consistency";
  const overallLabel = isCodeReport
    ? report.overall_status === "healthy" ? "No flagged patterns found" : report.overall_status === "partial" ? "Partial scan completed" : "Findings need review"
    : isAIReport ? report.overall_status === "healthy" ? "AI architecture checks passed" : report.overall_status === "partial" ? "Partial AI audit completed" : "AI consistency needs attention" : report?.overall_status === "healthy" ? "Runtime checks passed" : report?.overall_status === "attention" ? "Some checks need attention" : "Audit not run";

  return (
    <section className="self-audit-page">
      <header className="self-audit-heading">
        <div className="self-audit-heading-icon"><ClipboardCheck size={25} /></div>
        <div>
          <div className="section-kicker">GERSA ONE BRAIN · SYSTEM INTELLIGENCE</div>
          <h1>GERSA Self-Audit</h1>
          <p>Read-only checks for GERSA runtime, source code, and AI architecture. No automatic repairs.</p>
        </div>
      </header>

      <article className="self-audit-summary">
        <div className="self-audit-summary-copy">
          <span className="self-audit-eyebrow"><Activity size={15} /> {isCodeReport ? "CODE & SECURITY AUDIT" : isAIReport ? "AI CONSISTENCY AUDIT" : "SYSTEM HEALTH"}</span>
          <h2>{overallLabel}</h2>
          <p>{report?.generated_at ? `Last checked: ${new Date(report.generated_at).toLocaleString()}` : "Choose an audit to inspect the current GERSA system."}</p>
        </div>
        <div className="self-audit-actions">
          <button className="self-audit-run-button" onClick={() => runAudit("runtime")} disabled={Boolean(loading)}>
            {loading === "runtime" ? <LoaderCircle className="self-audit-spin" size={17} /> : <RefreshCw size={17} />}
            Runtime Audit
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("ai-consistency")} disabled={Boolean(loading)}>\n            {loading === "ai-consistency" ? <LoaderCircle className="self-audit-spin" size={17} /> : <Activity size={17} />}\n            AI Consistency Audit\n          </button>\n          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("code")} disabled={Boolean(loading)}>
            {loading === "code" ? <LoaderCircle className="self-audit-spin" size={17} /> : <Code2 size={17} />}
            Code & Security Scan
          </button>
        </div>
      </article>

      {error && <div className="self-audit-error" role="alert">{error}</div>}

      {report && !isCodeReport && (
        <div className="self-audit-check-grid">
          {report.checks.map(check => (
            <article className={`self-audit-check self-audit-${check.status}`} key={check.id}>
              <div className="self-audit-check-top"><StatusIcon status={check.status} /><span>{STATUS_LABELS[check.status] || (check.status === "pass" ? "Passed" : "Needs review")}</span></div>
              <h3>{check.title}</h3><p>{check.detail}</p>{Array.isArray(check.files) && check.files.length > 0 && <p>Files: {check.files.join(", ")}</p>}
            </article>
          ))}
        </div>
      )}

      {report && isCodeReport && (
        <>
          <div className="self-audit-check-grid">
            <article className="self-audit-check"><div className="self-audit-check-top"><FileSearch size={18} /><span>FILES SCANNED</span></div><h3>{report.scanned_file_count} / {report.eligible_file_count}</h3><p>Tracked source/config files inspected. Scan limit: {report.scan_limit} files.</p></article>
            <article className="self-audit-check"><div className="self-audit-check-top"><AlertTriangle size={18} /><span>FINDINGS</span></div><h3>{report.findings.length}</h3><p>Static pattern matches requiring human review.</p></article>
          </div>
          {report.truncated && <div className="self-audit-error">Partial coverage: the repository contains more eligible files than this scan limit. A full scan has not been completed.</div>}
          {report.failed_files?.length > 0 && <div className="self-audit-error">Some files could not be retrieved: {report.failed_files.join(", ")}</div>}
          <article className="self-audit-scope">
            <div className="self-audit-scope-title"><LockKeyhole size={18} /><h3>Static scan findings</h3></div>
            {report.findings.length === 0
              ? <p>No configured risky patterns were detected in the scanned files. This does not prove the repository is secure.</p>
              : <div className="self-audit-findings">
                  {report.findings.map((finding, index) => (
                    <div className="self-audit-finding" key={`${finding.id}-${finding.file}-${finding.line}-${index}`}>
                      <div className="self-audit-finding-heading">
                        <strong>{finding.title}</strong>
                        <span className={`self-audit-severity self-audit-severity-${finding.severity}`}>{SEVERITY_LABELS[finding.severity] || finding.severity}</span>
                      </div>
                      <code>{finding.file}:{finding.line}</code>
                      <p>{finding.detail}</p>
                    </div>
                  ))}
                </div>}
            <p className="self-audit-disclaimer">{report.disclaimer}</p>
            <span className="self-audit-readonly"><ShieldCheck size={14} /> READ-ONLY · NO AUTOMATIC REPAIRS</span>
          </article>
        </>
      )}

      {!report && !loading && !error && (
        <article className="self-audit-empty">
          <ClipboardCheck size={34} /><h2>Ready to inspect GERSA</h2>
          <p>Runtime Audit checks server configuration. Code & Security Scan inspects tracked public source files. AI Consistency Audit checks shared routing, conversation context, and provider identity. These checks do not use AI generation credits or change data.</p>
        </article>
      )}
    </section>
  );
}
