import { ImagePlus, Send } from "lucide-react";
import "./ChatComposer.css";

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onGenerateImage,
  disabled = false
}) {
  const hasMessage = Boolean(value.trim());

  return (
    <form className="gersa-chat-composer" onSubmit={onSubmit}>
      <textarea
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={disabled ? "GERSA AI is preparing a response..." : "Message GERSA One Brain..."}
        aria-label="Message GERSA One Brain"
        rows={2}
        maxLength={10000}
        disabled={disabled}
      />
      <div className="gersa-chat-composer-footer">
        <span>Up to 10,000 characters · Image prompts up to 4,000 characters</span>
        <div className="gersa-chat-composer-actions">
          <button
            type="button"
            aria-label="Generate image"
            title="Generate image"
            onClick={onGenerateImage}
            disabled={!hasMessage || disabled}
          >
            <ImagePlus size={18}/>
            <span>Image</span>
          </button>
          <button
            type="submit"
            aria-label="Send message"
            title="Send message"
            disabled={!hasMessage || disabled}
          >
            <Send size={18}/>
            <span>Send</span>
          </button>
        </div>
      </div>
    </form>
  );
}
