import { MessageSquare, Plus, Clock3 } from "lucide-react";
import "./ConversationSidebar.css";

export default function ConversationSidebar({
  conversations = [],
  activeConversationId,
  onSelect,
  onNew,
  loading = false,
  disabled = false
}) {
  return (
    <aside className="conversation-sidebar" aria-label="Conversation history">
      <button
        type="button"
        className="conversation-new-button"
        onClick={onNew}
        disabled={disabled || loading}
      >
        <Plus size={17} />
        <span>New message</span>
      </button>

      <div className="conversation-sidebar-heading">
        <span>Recent conversations</span>
        <span className="conversation-count">{conversations.length}</span>
      </div>

      <div className="conversation-sidebar-list">
        {loading && conversations.length === 0 ? (
          <div className="conversation-sidebar-empty">Loading conversations…</div>
        ) : conversations.length === 0 ? (
          <div className="conversation-sidebar-empty">
            <MessageSquare size={19} />
            <span>Your conversations will appear here.</span>
          </div>
        ) : conversations.map(item => (
          <button
            type="button"
            key={item.id}
            className={`conversation-sidebar-item ${activeConversationId === item.id ? "active" : ""}`}
            onClick={() => onSelect(item.id)}
            disabled={disabled || loading}
            title={item.title}
          >
            <MessageSquare size={15} />
            <span>{item.title || "New conversation"}</span>
          </button>
        ))}
      </div>

      <div className="conversation-sidebar-footer">
        <Clock3 size={13} />
        <span>Saved to your GERSA account</span>
      </div>
    </aside>
  );
}
