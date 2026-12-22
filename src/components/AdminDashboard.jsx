import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import SelfAudit from "./SelfAudit";
import "./AdminDashboard.css";

export default function AdminDashboard({ userEmail, onBack, onSignOut }) {
  return (
    <div className="gersa-admin-shell">
      <header className="gersa-admin-topbar">
        <a className="gersa-admin-brand" href="/" onClick={event => { event.preventDefault(); onBack(); }}>
          <span className="gersa-admin-brand-mark"><ShieldCheck size={22} /></span>
          <span><strong>GERSA</strong><small>ADMINISTRATION</small></span>
        </a>
        <div className="gersa-admin-account">
          <span className="gersa-admin-secure-label"><ShieldCheck size={14} /> ADMIN ONLY</span>
          <span className="gersa-admin-email">{userEmail}</span>
          <button type="button" onClick={onSignOut}><LogOut size={16} /> Sign out</button>
        </div>
      </header>

      <main className="gersa-admin-content">
        <div className="gersa-admin-heading">
          <div>
            <div className="section-kicker">PRIVATE CONTROL CENTER</div>
            <h1>Admin Dashboard</h1>
            <p>Internal system monitoring and read-only website audit tools. This area is not part of the member workspace.</p>
          </div>
          <button type="button" className="gersa-admin-back" onClick={onBack}><ArrowLeft size={16} /> Back to Workspace</button>
        </div>
        <div className="gersa-admin-boundary" role="note">
          <ShieldCheck size={18} />
          <span>Restricted administrator area. Audit actions are read-only and do not automatically modify code, database records, or production settings.</span>
        </div>
        <SelfAudit />
      </main>
    </div>
  );
}
