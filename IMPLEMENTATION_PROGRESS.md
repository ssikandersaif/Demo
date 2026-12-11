# Website recovery — 12 December 2026

Status: implementation complete for the scoped website changes; external/live integrations remain environment-dependent.

Baseline: 12 website pages, four REST endpoints, legacy Genkit server actions, inline translations. Existing uncommitted language context/switcher edits preserved. No mobile work, deployment, commit or push performed.

Recovery archive (source/docs/root non-secret files): `C:\Users\sakata\AppData\Local\Temp\kisan-website-backup-20261212-011424.zip`. Environment files intentionally excluded.

Confirmed defects: language dropdown lacked trigger; translations contain mixed scripts and English fallbacks; triage asks for pesticide dosages; raw provider errors are logged; model names hardcoded; tests lack runner; README is starter text. Officer records are mock data. Full functionality remains unverified.

Checks: clean dependency restore completed with `npm.cmd ci` after stopping the workspace dev server. `npm.cmd run typecheck` exit 0, `npm.cmd run lint` exit 0, `npm.cmd test` exit 0 (68 mocked contract tests), `npm.cmd run build` exit 0 (20 routes). Browser smoke report covers 11 routes, 23 language selections and mocked Hindi chat; the final CSS fix removed overflow on scan, schemes and officer pages. Dashboard needs one additional browser pass after the final width constraint.

Completed: local language catalogs and 22-language switcher, selected-language AI prompts, camera/gallery image processing, editable voice symptoms, safe triage categories, media validation, rate/body limits, expert referral consent flow, verified Kisan Call Centre link, five sourced national schemes across all 28 states and 8 UTs, local farm diary persistence, demo/live data labels, and deployment build.

Market update: configured `DATA_GOV_IN_API_KEY` in the ignored `.env.local` using the user-provided data.gov.in credential. Live request to resource `9ef84268-d588-465a-a308-a864a43d0070` succeeded on 12 December 2026: 5 records returned, 19,480 total, expected AGMARKNET fields present. The key was not printed or added to tracked files.

Gemini update: the provided AI Studio key listed models successfully, but Gemini returned 404 for `gemini-2.5-flash` because that model is unavailable to new users. The API explicitly recommended `gemini-3.5-flash-lite`; a direct live request to that model returned `OK`. `.env.local` now selects that model. Restart the server after changing environment variables.

Local route note: direct SDK verification succeeds, while the local Next production route reports `fetch failed` because this restricted environment blocks the server process's outbound provider request. The deployed Demo environment must allow outbound HTTPS to `generativelanguage.googleapis.com`.

Limitations: English coverage is 416 extracted app strings. Hindi has 416 local entries. Malayalam 168, Tamil/Telugu/Kannada/Bengali/Marathi/Gujarati/Punjabi 135–168 entries; Assamese, Bodo, Dogri, Kashmiri, Konkani, Maithili, Manipuri, Nepali, Odia, Sanskrit, Santali, Sindhi and Urdu currently have only language labels plus fallback. Existing inline strings with mojibake need native review. Live Gemini, real camera images, physical microphones, WhatsApp delivery and verified district officers were not live-tested. No deployment, commit or push performed.
