# Saath — साथ

> A voice-first companion for parents (50–80) whose children live apart.
> Trained on the child's voice — with consent — to drive **more** real contact, not less.

This is a Next.js 14 + Tailwind prototype that demonstrates the full design system from `Saath_DesignSystem.pdf` and the parent + child UX flows from `Saath_PRD_v2.pdf`. The conversation engine is wired to Google Gemini; voice clone is mocked with the browser's Web Speech API (system voice in place of the trained clone).

## What's in here

- **Parent home** (`/`) — hero Call button (§6.1), today's rituals, yesterday's conversation glance, anti-replacement nudge.
- **Call screen** (`/call`) — voice-first conversation with listening / thinking / speaking states (§7), captions, text fallback when the browser doesn't support STT.
- **Settings** (`/settings`) — theme (system/light/dark), text size (1.0× / 1.15× / 1.3×), voice rate / volume / cap, consent state.
- **Child onboarding** (`/child/onboarding`) — Tier 1 Lite: 30 scripted lines + 10 persona questions + voice-cloning consent (§6.1, §13).
- **Child weekly digest** (`/child/digest`) — mood, recurring topics, smart nudges, and the **Honesty Report** (AI-time vs you-time, §6.4 / §10).

## Design system mapping

| PRD / DS reference | Where it lives |
| --- | --- |
| §2 Color tokens (light + dark) | `app/globals.css` (CSS custom properties) |
| §3 Type scale, user multiplier | `tailwind.config.ts` + `app/globals.css` (`--type-scale`) |
| §4 8-pt spacing | `tailwind.config.ts` (`s0`–`s8`) |
| §5 Touch targets ≥56dp / 96dp Call button | `Button.tsx`, `CallButton.tsx` |
| §6.1 Home Call button | `components/CallButton.tsx` |
| §6.2 Conversation card | `components/ConversationCard.tsx` |
| §6.3 Crisis banner (red / amber) | `components/CrisisBanner.tsx` |
| §6.4 Voice preference sliders | `components/Slider.tsx`, `app/settings/page.tsx` |
| §7 Voice UI states (idle / listening / thinking / speaking / interrupted) | `components/VoiceWaveform.tsx`, `app/call/page.tsx` |
| §9 WCAG 2.2 AA/AAA — contrast, motion, color independence | tokens + reduced-motion CSS in `globals.css` |
| §10 AI tone of voice (do / don't) | system prompt in `app/api/chat/route.ts` |
| PRD §8 Crisis tiers (red/amber/yellow) | `CrisisBanner` component + persona prompt classifier |
| PRD §10 Anti-replacement | Honesty Report on `/child/digest`, "Ask child to call" CTA |

## Setup

```powershell
# 1. install
npm install

# 2. add your Gemini key
copy .env.local.example .env.local
# then edit .env.local and paste your key from https://aistudio.google.com/app/apikey

# 3. run
npm run dev
```

Open <http://localhost:3000>.

## Trying the voice flow

1. Visit `/child/onboarding` first — fill in the parent's pet name, your filler words, recurring topics. This populates the persona prompt.
2. Go to `/` (parent home) and tap **Call <child name>**.
3. The browser will ask for microphone permission. Speak naturally. The cloned-voice reply uses your system's Indian-English voice.

If the browser doesn't support `SpeechRecognition` (Firefox today), use the **type your reply** input — the same Gemini pipeline runs.

## What's mocked vs what's real

| Real | Mocked |
| --- | --- |
| Conversation engine (Gemini 1.5 Flash with persona prompt + crisis-tier instructions) | Voice cloning (uses system TTS) |
| Design tokens, theming, accessibility scale | Vector memory store (history is in-memory per call) |
| Settings persistence (localStorage) | Weekly digest data (static demo fixtures) |
| Child onboarding flow & consent capture | Crisis classifier as a separate model (PRD §12 — handled inline by Gemini for the demo) |

## Out of scope for this prototype

- Production voice cloning vendor (ElevenLabs / Resemble) with watermarking
- Dedicated crisis classifier model
- Real WhatsApp/SMS integration for the child-bridge nudges
- DPDP-compliant data localization layer
- Mobile native build (this is web; PRD targets mobile in production)

## License & Ethics

Saath is built on three commitments from the PRD that should not be compromised in any future build:

1. **Transparency** — the AI never claims to be the real child (§10).
2. **Consent** — voice cloning requires explicit, revocable consent from the cloned person (§13).
3. **Anti-replacement** — every design decision should drive *more* real contact between parent and child, not substitute for it (§6.4, §10).

If a feature in this codebase ever conflicts with those, the feature is wrong.
