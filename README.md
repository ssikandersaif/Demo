# Krishi Mitra / Kisan First-Alert

Krishi Mitra is a farmer-focused Next.js website for crop first-alerts, agricultural questions, weather, market prices, government schemes and expert referral. It is a responsive website; this repository does not contain an Android, Expo or React Native application.

## Run locally

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
# Add the server-side keys described below
npm.cmd run dev
```

Open `http://localhost:9002`.

For production verification:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd start
```

## Configuration

`GOOGLE_GENERATIVE_AI_API_KEY` is used only by the server-side AI routes. `GEMINI_MODEL` selects the configured Gemini model. `DATA_GOV_IN_API_KEY` is used only by the server-side AGMARKNET market-price service. `OPENWEATHER_API_KEY` is optional; weather falls back to Open-Meteo when it is absent.

Never commit `.env.local`, print credentials, or put API keys in browser code. Rotate a key if it has been shared publicly.

## Main routes

The website includes the dashboard, crop scanner, Crop Doctor, Talk to AI, Voice Query, market prices, weather, government schemes, farm diary, officer directory and FAQ. The AI routes are `/api/v1/health`, `/api/v1/chat`, `/api/v1/triage`, `/api/v1/transcribe` and `/api/v1/officers`.

## Languages

The switcher supports English and the 22 scheduled Indian languages. Preferences persist in the browser, update the document language and are sent to AI requests. Local catalog coverage is tracked in `src/locales/coverage.json`; Hindi is complete for the currently extracted interface strings, while several other languages still contain English fallbacks and require native review.

## Government schemes

The scheme selector covers all 28 states and 8 union territories. Every region currently exposes five national programmes with official links, eligibility caveats and application guidance. These are not five state-exclusive grants, and selecting a state does not prove eligibility.

See [SCHEMES.md](SCHEMES.md) for the exact records, sources and limitations.

## Data and safety notes

Market prices come from the Government of India AGMARKNET resource and are daily arrivals, not second-by-second prices. Demonstration values are labelled when the API is unavailable. Officer cards are demonstration records; the verified national Kisan Call Centre is `1800-180-1551`.

Crop assessments are preliminary. The scanner validates and compresses images, accepts farmer context and avoids generating pesticide dosages or confirmed outbreak claims. Voice transcription and text-to-speech depend on browser permissions, available voices and configured AI credentials.

## Verification status

The current workspace has passing typecheck, lint, build and 68 mocked API/scheme tests. Live AI, physical camera/microphone hardware, WhatsApp delivery and district officer verification remain environment-dependent. See [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md) for the recovery record.
