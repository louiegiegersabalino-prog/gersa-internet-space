import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Activity, AlertTriangle, CheckCircle2, ClipboardCheck, LoaderCircle, RefreshCw, ShieldCheck, CircleHelp } from "lucide-react";

const STATUS_LABELS = {
  pass: "Passed",
  warning: "Needs attention",
  not_checked: "Not checked"
};

function StatusIcon({ status }) {
  if (status === "pass") return <CheckCircle2 size={18} />;
  if (status === "warning") return <AlertTriangle size={18} />;
  return <CircleHelp size={18} />;
}

export default function SelfAudit() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAudit() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      if (!supabase) throw new Error("Hindi available ang Supabase connection.");
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const token = data.session?.access_token;
      if (!token) throw new Error("Mag-login muli para magpatakbo ng Self-Audit.");

      const response = await fetch("/api/self-audit", {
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
      setLoading(false);
    }
  }

  const overallLabel = report?.overall_status === "healthy"
    ? "Runtime checks passed"
    : report?.overall_status === "attention"
      ? "Some checks need attention"
      : "Audit not run";

  return (
    <section className="self-audit-page">
      <header className="self-audit-heading">
        <div className="self-audit-heading-icon"><ClipboardCheck size={25} /></div>
        <div>
          <div className="section-kicker">GERSA ONE BRAIN · SYSTEM INTELLIGENCE</div>
          <h1>GERSA Self-Audit</h1>
          <p>Read-only health checks for the live GERSA runtime. No files, account data, or settings are changed.</p>
        </div>
      </header>

      <article className="self-audit-summary">
        <div className="self-audit-summary-copy">
          <span className="self-audit-eyebrow"><Activity size={15} /> SYSTEM HEALTH</span>
          <h2>{overallLabel}</h2>
          <p>{report?.generated_at ? `Last checked: ${new Date(report.generated_at).toLocaleString()}` : "Run an audit to inspect the current runtime configuration."}</p>
        </div>
        <button className="self-audit-run-button" onClick={runAudit} disabled={loading}>
          {loading ? <LoaderCircle className="self-audit-spin" size={17} /> : <RefreshCw size={17} />}
          {loading ? "Auditing..." : report ? "Run again" : "Run Self-Audit"}
        </button>
      </article>

      {error && <div className="self-audit-error" role="alert">{error}</div>}

      {report && (
        <>
          <div className="self-audit-check-grid">
            {report.checks.map(check => (
              <article className={`self-audit-check self-audit-${check.status}`} key={check.id}>
                <div className="self-audit-check-top">
                  <StatusIcon status={check.status} />
                  <span>{STATUS_LABELS[check.status] || "Unknown"}</span>
                </div>
                <h3>{check.title}</h3>
                <p>{check.detail}</p>
              </article>
            ))}
          </div>
          <article className="self-audit-scope">
            <div className="self-audit-scope-title"><ShieldCheck size={18} /><h3>Audit scope and limitations</h3></div>
            <p>This first version checks authenticated runtime configuration only. It does not scan GitHub source code, run paid AI generation, inspect private user files, query private database records, or verify database RLS policies.</p>
            <p>Checks marked “Not checked” are intentionally excluded to avoid unsafe or costly actions. A future administrator-authorized audit can add source-code, dependency, security, and regression analysis.</p>
            <span className="self-audit-readonly"><ShieldCheck size={14} /> READ-ONLY · NO AUTOMATIC REPAIRS</span>
          </article>
        </>
      )}

      {!report && !loading && !error && (
        <article className="self-audit-empty">
          <ClipboardCheck size={34} />
          <h2>Ready to inspect GERSA</h2>
          <p>The audit checks the authenticated backend, configured AI providers, and available Workers AI binding without consuming AI credits.</p>
        </article>
      )}
    </section>
  );
}
