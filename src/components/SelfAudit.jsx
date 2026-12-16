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
  const isDatabaseReport = report?.mode === "read-only-database-schema";
  const isSourceReport = isCodeReport || isDatabaseReport;
  const isAIReport = report?.mode === "read-only-ai-consistency";
  const isLiveReport = report?.mode === "read-only-live-website";
  const isFullReport = report?.mode === "read-only-full-website-audit";
  const overallLabel = isLiveReport ? report.overall_status === "healthy" ? "Live website checks passed" : "Live website needs review" : isFullReport ? report.overall_status === "healthy" ? "Full website audit completed" : report.overall_status === "partial" ? "Full audit partially completed" : "Website findings need review" : isCodeReport
    ? report.overall_status === "healthy" ? "No flagged patterns found" : report.overall_status === "partial" ? "Partial scan completed" : "Findings need review"
    : isDatabaseReport ? report.overall_status === "healthy" ? "Tracked SQL policy checks passed" : report.overall_status === "partial" ? "Partial tracked SQL scan completed" : "Tracked SQL policy review needed"
    : isAIReport ? report.overall_status === "healthy" ? "AI architecture checks passed" : report.overall_status === "partial" ? "Partial AI audit completed" : "AI consistency needs attention" : report?.overall_status === "healthy" ? "Runtime checks passed" : report?.overall_status === "attention" ? "Some checks need attention" : "Audit not run";

  return (
    <section className="self-audit-page">
      <header className="self-audit-heading">
        <div className="self-audit-heading-icon"><ClipboardCheck size={25} /></div>
        <div>
          <div className="section-kicker">GERSA ONE BRAIN · SYSTEM INTELLIGENCE</div>
          <h1>GERSA Self-Audit</h1>
          <p>Read-only checks for GERSA runtime, source code, AI consistency, and workspace integration. No automatic repairs.</p>
        </div>
      </header>

      <article className="self-audit-summary">
        <div className="self-audit-summary-copy">
          <span className="self-audit-eyebrow"><Activity size={15} /> {isFullReport ? "FULL WEBSITE AUDIT" : isCodeReport ? "CODE & SECURITY AUDIT" : isDatabaseReport ? "TRACKED SQL & RLS SOURCE SCAN" : isAIReport ? "AI CONSISTENCY AUDIT" : isLiveReport ? "LIVE WEBSITE HEALTH" : report?.mode === "read-only-workspace-integration" ? "WORKSPACE INTEGRATION AUDIT" : "SYSTEM HEALTH"}</span>
          <h2>{overallLabel}</h2>
          <p>{report?.generated_at ? `Last checked: ${new Date(report.generated_at).toLocaleString()}` : "Choose an audit to inspect the current GERSA system."}</p>
        </div>
        <div className="self-audit-actions">
          <button className="self-audit-run-button" onClick={() => runAudit("full")} disabled={Boolean(loading)}>
            {loading === "full" ? <LoaderCircle className="self-audit-spin" size={17} /> : <ClipboardCheck size={17} />}
            Full Website Audit
          </button>
          <button className="self-audit-run-button" onClick={() => runAudit("runtime")} disabled={Boolean(loading)}>
            {loading === "runtime" ? <LoaderCircle className="self-audit-spin" size={17} /> : <RefreshCw size={17} />}
            Runtime Audit
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("ai-consistency")} disabled={Boolean(loading)}>
            {loading === "ai-consistency" ? <LoaderCircle className="self-audit-spin" size={17} /> : <Activity size={17} />}
            AI Consistency Audit
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("workspace")} disabled={Boolean(loading)}>
            {loading === "workspace" ? <LoaderCircle className="self-audit-spin" size={17} /> : <ClipboardCheck size={17} />}
            Workspace Integration Audit
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("database")} disabled={Boolean(loading)}>
            {loading === "database" ? <LoaderCircle className="self-audit-spin" size={17} /> : <LockKeyhole size={17} />}
            Tracked SQL & RLS Scan
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("live-website")} disabled={Boolean(loading)}>
            {loading === "live-website" ? <LoaderCircle className="self-audit-spin" size={17} /> : <Activity size={17} />}
            Live Website Health
          </button>
          <button className="self-audit-run-button self-audit-secondary-button" onClick={() => runAudit("code")} disabled={Boolean(loading)}>
            {loading === "code" ? <LoaderCircle className="self-audit-spin" size={17} /> : <Code2 size={17} />}
            Code & Security Scan
          </button>
        </div>
      </article>

      {error && <div className="self-audit-error" role="alert">{error}</div>}

      {report && isLiveReport && (
        <article className="self-audit-scope">
          <div className="self-audit-scope-title"><Activity size={18} /><h3>Live website HTTP checks</h3></div>
          <p>Website: {report.website}</p>
          <div className="self-audit-check-grid">
            {(report.checks || []).map(item => (
              <article className={`self-audit-check self-audit-${item.status}`} key={item.id}>
                <div className="self-audit-check-top"><StatusIcon status={item.status} /><span>{STATUS_LABELS[item.status] || "Needs review"}</span></div>
                <h3>{item.title}</h3><p>{item.detail}</p>
              </article>
            ))}
          </div>
          <p className="self-audit-disclaimer">{report.disclaimer}</p>
          <span className="self-audit-readonly"><ShieldCheck size={14} /> READ-ONLY · PUBLIC HTTP CHECKS ONLY</span>
        </article>
      )}
      {report && !isSourceReport && !isFullReport && !isLiveReport && (
        <div className="self-audit-check-grid">
          {report.checks.map(check => (
            <article className={`self-audit-check self-audit-${check.status}`} key={check.id}>
              <div className="self-audit-check-top"><StatusIcon status={check.status} /><span>{STATUS_LABELS[check.status] || (check.status === "pass" ? "Passed" : "Needs review")}</span></div>
              <h3>{check.title}</h3><p>{check.detail}</p>{Array.isArray(check.files) && check.files.length > 0 && <p>Files: {check.files.join(", ")}</p>}
            </article>
          ))}
        </div>
      )}

      {report && isFullReport && (
        <>
          <div className="self-audit-check-grid">
            <article className="self-audit-check">
              <div className="self-audit-check-top"><Activity size={18} /><span>SECTIONS COMPLETED</span></div>
              <h3>{report.summary?.sections_completed ?? report.sections?.length ?? 0} / {report.sections?.length ?? 6}</h3>
              <p>Runtime, AI architecture, workspace integration, database/RLS, source-code security, and live website health.</p>
            </article>
            <article className="self-audit-check">
              <div className="self-audit-check-top"><AlertTriangle size={18} /><span>FINDINGS & WARNINGS</span></div>
              <h3>{report.summary?.findings_and_warnings ?? 0}</h3>
              <p>Items that need review; static matches are not automatically confirmed vulnerabilities.</p>
            </article>
          </div>
          <div className="self-audit-check-grid">
            {(report.sections || []).map(section => (
              <article className="self-audit-check" key={section.mode}>
                <div className="self-audit-check-top"><StatusIcon status={section.overall_status} /><span>{String(section.overall_status || "not checked").toUpperCase()}</span></div>
                <h3>{section.title}</h3>
                <p>{section.findings?.length || 0} static findings · {section.checks?.filter(item => item.status === "warning").length || 0} warnings</p>
              </article>
            ))}
          </div>
          <article className="self-audit-scope">
            <div className="self-audit-scope-title"><FileSearch size={18} /><h3>Full audit report</h3></div>
            {(report.sections || []).map(section => (
              <div className="self-audit-finding" key={section.mode}>
                <div className="self-audit-finding-heading"><strong>{section.title}</strong><span>{String(section.overall_status || "not checked").toUpperCase()}</span></div>
                {(section.checks || []).filter(item => ["warning", "attention", "not_checked"].includes(item.status)).slice(0, 8).map((item, index) => (
                  <p key={item.id || index}>[{STATUS_LABELS[item.status] || item.status}] {item.title}: {item.detail}</p>
                ))}
                {(section.findings || []).slice(0, 8).map((item, index) => (
                  <p key={item.id + "-" + index}><strong>{String(item.severity || "review").toUpperCase()} · {item.title}</strong>{" — "}{item.file || "source"}{item.line ? ":" + item.line : ""}. {item.detail}</p>
                ))}
                {section.truncated && <p>Partial scan: more eligible files may remain outside the scan limit.</p>}
                {section.failed_files?.length > 0 && <p>Files not inspected: {section.failed_files.length}</p>}
              </div>
            ))}
            <p className="self-audit-disclaimer">{report.disclaimer}</p>
            <span className="self-audit-readonly"><ShieldCheck size={14} /> READ-ONLY · NO AUTOMATIC REPAIRS</span>
          </article>
        </>
      )}
      {report && isSourceReport && (
        <>
          <div className="self-audit-check-grid">
            <article className="self-audit-check"><div className="self-audit-check-top"><FileSearch size={18} /><span>{isDatabaseReport ? "SQL FILES SCANNED" : "FILES SCANNED"}</span></div><h3>{report.scanned_file_count} / {report.eligible_file_count}</h3><p>{isDatabaseReport ? `${report.inspected_table_count} tables found in tracked SQL. Proposal-only migrations excluded.` : `Tracked source/config files inspected. Scan limit: ${report.scan_limit} files.`}</p></article>
            <article className="self-audit-check"><div className="self-audit-check-top"><AlertTriangle size={18} /><span>FINDINGS</span></div><h3>{report.findings.length}</h3><p>Static pattern matches requiring human review.</p></article>
          </div>
          {report.truncated && <div className="self-audit-error">Partial coverage: the repository contains more eligible files than this scan limit. A full scan has not been completed.</div>}
          {report.failed_files?.length > 0 && <div className="self-audit-error">Some files could not be retrieved: {report.failed_files.join(", ")}</div>}
          <article className="self-audit-scope">
            <div className="self-audit-scope-title"><LockKeyhole size={18} /><h3>{isDatabaseReport ? "Database policy findings" : "Static scan findings"}</h3></div>
            {report.findings.length === 0
              ? <p>{isDatabaseReport ? "No missing RLS or policy patterns were detected in the scanned SQL. This does not verify live Supabase settings." : "No configured risky patterns were detected in the scanned files. This does not prove the repository is secure."}</p>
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
          <p>Runtime Audit checks server configuration. Code & Security Scan inspects tracked public source files. Tracked SQL & RLS Scan inspects tracked SQL migrations only; it does not connect to or verify the live Supabase database. AI Consistency Audit checks shared routing, conversation context, and provider identity. Workspace Integration Audit checks navigation and shared AI wiring across the main workspaces. These checks do not use AI generation credits or change data.</p>
        </article>
      )}
    </section>
  );
}
