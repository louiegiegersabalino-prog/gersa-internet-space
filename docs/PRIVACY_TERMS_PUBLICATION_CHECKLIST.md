# Privacy Policy and Terms publication checklist

Do not publish a final legal policy until the operator confirms the items below. This checklist is based on the current repository implementation and must be rechecked before launch.

## Facts visible in the current implementation

- Supabase is used for authentication and account-scoped records.
- AI conversation titles and messages are stored in `ai_conversations` and `ai_messages`.
- My Files uses private, account-scoped Supabase Storage.
- Story & Scene Creator stores structured project, episode, character, and scene data.
- Chat requests can be sent to configured Gemini, Groq, OpenAI, or Anthropic adapters.
- Image generation uses the Cloudflare Workers AI binding when configured.
- Meta Video Generator currently provides an external/manual handoff; it is not a native GERSA video-rendering service.
- Local preferences are stored in browser localStorage.
- The app currently has no verified self-service account deletion flow or published support contact in the repository.

## Operator confirmations required

1. **Legal operator name** — the individual or registered entity responsible for GERSA.
2. **Privacy/support contact email** — a monitored address for privacy requests, complaints, and account help.
3. **Operating jurisdiction and governing law** — confirm the applicable country and legal entity; do not infer this from a developer's location.
4. **Retention periods** — account records, chat history, uploaded files, generated media, backups, logs, and deleted records.
5. **Deletion workflow** — how a member requests account deletion and how related files, conversations, and backups are handled.
6. **Provider data terms** — confirm the active provider accounts, regions, subprocessors, and each provider's applicable retention/training settings.
7. **Analytics and cookies** — confirm whether any analytics, advertising, tracking, or additional cookies are enabled in production.
8. **Age eligibility** — set a clear minimum age and any parental-consent requirements.
9. **Payments** — currently no verified billing/credits wallet is implemented; update the Terms before enabling any paid feature.
10. **External services** — document that Meta AI and other external services have separate terms and privacy practices when members leave GERSA.

## Publication gate

- Keep policy pages marked as drafts until every applicable confirmation is complete.
- Ensure the policy matches the deployed build, database schema, provider settings, and actual retention configuration.
- Add visible Privacy Policy and Terms links to the public homepage and authenticated workspace.
- Provide a working contact channel and a documented account/data request process.
- Obtain appropriate legal review for the operator's jurisdiction before public release.
