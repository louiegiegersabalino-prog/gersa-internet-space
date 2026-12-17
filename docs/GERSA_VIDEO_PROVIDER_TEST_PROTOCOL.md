# GERSA Video Studio — provider test protocol

**Scope:** Manual, owner-controlled comparison of Meta AI, Kling AI, Runway, and Google Vids / Veo. This protocol does not authorize subscriptions, purchases, account upgrades, paid credits, API connections, or automatic transfer of private GERSA assets.

## 1. Cost and privacy gate — before opening Generate

For each provider, confirm in its own account:

- [ ] The video-generation feature is available to this account and region.
- [ ] The exact action is free or the user knowingly accepts the displayed charge.
- [ ] Remaining credits and the cost of this specific generation are visible and understood.
- [ ] No trial auto-renewal, subscription, or payment confirmation is required.
- [ ] The provider's privacy, retention, training-use, and content-license terms are acceptable.
- [ ] Watermark and export/download restrictions are understood.
- [ ] Only non-sensitive test text or assets are being shared. Do not upload private GERSA My Files assets during the first comparison.

**Stop rule:** If price, credit deduction, renewal, or data-use terms are unclear, do not press Generate and do not add a payment method. Record the provider as "Not tested — cost/access unclear".

## 2. Current public provider notes (checked 17 December 2026)

These are public product-page facts, not confirmation that the feature is enabled for the user's account or region. Re-check the account screen immediately before generating.

- **Meta AI / Vibes:** Meta says Vibes supports AI-generated videos and image animation, but its Help Center says Meta AI and Vibes are not available everywhere and some features may not be available in every area. Therefore, verify video creation in the signed-in account first. Official pages: https://ai.meta.com/meta-ai/vibes and https://www.meta.com/help/artificial-intelligence/3898022273743835/
- **Kling AI:** Kling's official feature page says selected video-generation features may use free credits for eligible accounts; the balance, model availability, and credit cost are shown after sign-in. Eligibility and watermark-free/high-resolution options may vary. Official page: https://kling.ai/feature/text-to-video
- **Runway:** Its official pricing page currently lists a Free plan with a one-time 125-credit deposit, while paid plans are separate. Do not assume that every video model or duration is covered by the free balance; check the exact model's credit cost and remaining balance in the account. Official pages: https://runway.com/pricing and https://help.runwayml.com/hc/en-us/articles/15124877443219-How-do-credits-work
- **Google Vids / Veo:** Do not assume access from the product link alone. Verify the exact Veo feature, Workspace/Google account eligibility, region, generation quota, and any subscription requirement in the signed-in Google account before testing. No free access is assumed by this protocol.

## 3. Fair comparison setup

Use one identical production plan for every provider. Keep these constant where the provider supports them:

- Same story brief and scene description.
- Same character reference and appearance description.
- Same aspect ratio and approximate clip duration.
- Same visual style, camera direction, and motion request.
- Same reference image only if it is safe to share and each provider supports it.
- Same number of attempts. Record any provider-specific limitation instead of silently changing the prompt.

Providers may not support the same settings or clip lengths. Record differences; do not claim a direct apples-to-apples comparison when settings differ.

## 4. Suggested neutral test prompt

Replace the bracketed fields once, then reuse the exact same text with each provider:

> Create a [duration]-second [aspect ratio] cinematic video. Subject: [character description]. Setting: [location and time]. Action: [one clear action with beginning, middle, and end]. Camera: [shot type and camera movement]. Visual style: [style]. Lighting: [lighting]. Preserve the subject's face, clothing, body proportions, and key identifying details consistently throughout the clip. Use natural motion, coherent physics, stable backgrounds, and clean details. Audio: [dialogue/music/ambience, or silent]. Avoid identity drift, extra limbs or fingers, distorted faces, flicker, unwanted text, logos, and abrupt scene changes.

Do not include personal data, credentials, private user content, or copyrighted character/brand references unless the user has rights and intentionally chooses to test them.

## 5. Record each result

For each provider, record:

| Field | What to record |
|---|---|
| Provider / date | Provider name and test date |
| Access | Available, unavailable, waitlist, or region/account restricted |
| Cost | Displayed credit deduction or price; write "unclear" if unknown |
| Attempts | Number of generations actually made |
| Duration / ratio | Actual output settings |
| Watermark | None, present, or unknown |
| Download | Download available, restricted, or unavailable |
| Prompt accuracy | Score 1–5 |
| Visual quality | Score 1–5 |
| Subject consistency | Score 1–5 |
| Motion / details | Score 1–5 |
| Generation speed | Score 1–5; note approximate wait time |
| Notes | Failures, restrictions, visible artifacts, and terms to revisit |

Only rate quality after viewing the actual output. Do not treat a provider's marketing page or a storyboard prompt as a generated-video result.

## 6. Decision rule

- Prefer a provider only after its actual output, cost, privacy terms, watermark, and export restrictions have been checked.
- A free result is not automatically the best result; include quality and rights in the decision.
- Do not connect provider APIs or automate uploads as part of this test.
- Keep the GERSA-native renderer as a separate future engineering milestone. External-provider results must be labeled with the provider that generated them.

## 7. Current GERSA boundary

The current Video Studio provides storyboard planning, local draft storage, production-plan copy/export, manual provider links, and browser-local scorecards. It does not render video, assemble clips/audio, synchronize drafts to Supabase, or export a finished MP4/WEBM. This protocol is a test checklist, not evidence that any provider has been tested or that native rendering is available.
