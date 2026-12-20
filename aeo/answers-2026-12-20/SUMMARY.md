# Mid-Cycle Capture Summary — 2026-12-20 (5 days after baseline)

Mid-cycle re-capture of the exact 10-probe protocol from `aeo/answers-2026-12-15/` — same queries, same engines, same scoring fields — run 5 days after the baseline and 5 days after Waves 1–5 plus the `ifedayo-idowu.pages.dev` → `https://dayorecovery.tech` domain migration ([PR #38](https://github.com/Matthias141/Website-projects/pull/38)). Captures are anonymous clean-session runs (logged-out ChatGPT/Gemini/Perplexity, fresh Google web search). Scheduled formal re-measurement remains 2026-12-22; this is an additional mid-cycle data point.

## Indexing Check (2026-12-20 vs 2026-12-15)

| Check | 2026-12-15 baseline | 2026-12-20 |
| --- | --- | --- |
| Google `site:` indexation | 1 of 20 sitemap URLs (`/` only, stale Dec 3 DevOps title) | **~10 dayorecovery.tech URLs indexed** with current titles: `/`, `/dayo/`, `/about/`, `/services/web-design/`, `/services/devops-cicd/`, `/case-studies/*` (×2–3), `/questions/hiring-a-devops-freelancer/`, `/questions/small-business-website-cost/`; homepage carries correct "AI Visibility (AEO/GEO), DAYO Revenue Recovery" title (indexed 5 days ago) |
| Google `site:ifedayo-idowu.pages.dev` | 1 URL (`/`, stale) | 1 URL (`/` only, title now updated to "DevOps, Web Development & DAYO") |
| Bing `site:` (either domain) | 0 URLs (unrelated fallback results) | 0 URLs (unchanged — unrelated fallback results; IndexNow pings accepted HTTP 202 on each deploy but no Bing indexation yet) |
| Perplexity | Blocked 10/10 (Cloudflare Turnstile) | Blocked 10/10 (same Cloudflare security verification) |

## Branded Queries

| ID | Query | 2026-12-15 | 2026-12-20 | Movement |
| --- | --- | --- | --- | --- |
| q01 | Ifedayo Idowu | ChatGPT: two-LinkedIn disambiguation, no DAYO/AEO. Gemini: not recognized. Web: #1 pages.dev (stale), #2 LinkedIn, #3 GitHub | ChatGPT: same two-person disambiguation (Abia State cloud/DevOps vs Lead City marketing) — unchanged. Gemini: "could not confirm a specific public figure" (web grounding off this turn). Web: **#3 pages.dev (updated title), #5 dayorecovery.tech with correct AI Visibility (AEO/GEO) title**; #1–#2 unrelated namesakes (accountant, Instagram) | Web indexation + new domain now ranking top-5 for the name; AI answers unchanged |
| q02 | DAYO Revenue Recovery | ChatGPT: generic debt collection, 0/0/0. Gemini: healthcare RCM/billing guess, 0/0/0. Web: 0 relevant results (Dayo Awosika NHS, Grupo DaYo Brazil) | **ChatGPT: correct entity** — "the service associated with Ifedayo Idowu… recovering revenue from missed leads through follow-up" (source chip: Scamadviser, not owned site). **Gemini: accurate detailed description** — "lead recovery and inquiry-management service (founded by Ifedayo Idowu) built for realtors and small businesses… capture missed inquiries, coordinate follow-ups, track confirmed bookings" with correct core workflow. **Web: #1 dayorecovery.tech/dayo/, #5 dayorecovery.tech/questions/missed-lead-follow-up-options/** | **Entity confusion resolved on all three unblocked surfaces; owned site ranks #1 for the brand name** |

## Discovery Queries (8 unbranded buying queries, q03–q10)

| Engine | Mentions (M) | Citations (C) | Recommendations (R) | vs baseline |
| --- | --- | --- | --- | --- |
| ChatGPT | 0 / 8 | 0 / 8 | 0 / 8 | unchanged (0/0/0) |
| Gemini | 0 / 8 | 0 / 8 | 0 / 8 | unchanged (0/0/0) |
| Web Search | 0 / 8 | 0 / 8 | 0 / 8 | unchanged (0/0/0) |
| Perplexity | blocked 8/8 | — | — | unchanged (blocked) |

**Discovery totals: 0/24 mentions, 0/24 citations, 0/24 recommendations — no movement yet.** Five days in, unbranded buying queries still never name Ifedayo or DAYO. Entity consolidation worked for branded queries; discovery visibility is the remaining gap and the realistic timeline is weeks-to-months of indexation + third-party citations, not days.

## Notable observations

1. **Branded entity disambiguation succeeded.** The explicit "what DAYO is / is not" content (Wave 1) plus the domain migration produced correct entity descriptions on ChatGPT, Gemini, and Google within 5 days. Gemini's q02 answer is a near-verbatim reflection of the owned-site positioning, including "one client per market" style workflow details.
2. **ChatGPT's q02 source is Scamadviser, not the owned site.** ChatGPT trusts an auto-generated trust-checker page about the domain over the domain itself. Owning more legitimate third-party citations (the paused off-site items) is the direct fix.
3. **Anonymous ChatGPT now injects ads** ("This might also interest you" ad blocks) into answers — pollution that did not appear in the Dec 15 capture.
4. **Gemini web grounding is inconsistent per-turn in anonymous sessions** (q01 explicitly reported "web search is disabled for this turn" while q02 was clearly grounded). Treat single Gemini samples as noisy.
5. **Bing remains a zero.** Despite IndexNow HTTP 202 acceptance on every deploy (including the new-domain key host verified live), `site:` queries return unrelated fallback results. Bing indexation is a distinct gap worth owner attention in Search Console/Bing Webmaster Tools (already on the off-site approval list).
6. **New-domain canonicals are consolidating correctly**: Google indexes dayorecovery.tech URLs with current titles while the pages.dev root remains as a single legacy entry — no duplicate-content spread observed.

## Methodology notes

- Same 10 queries verbatim as 2026-12-15 (`aeo/answers-2026-12-15/SUMMARY.md`); captures saved per-engine under `aeo/answers-2026-12-20/<engine>/<question-id>.md` per `aeo/report.md`.
- Session state: anonymous/logged-out on all engines (no personalization); ChatGPT and Gemini answered anonymously, Perplexity hit the same Cloudflare verification as baseline and is recorded as blocked/missing.
- `site_cited` counts either domain (`dayorecovery.tech` or legacy `ifedayo-idowu.pages.dev`); the per-file `site_cited_domain` frontmatter records which.
- Web search = Google, top-10 organic results, display URLs + titles + snippets extracted from rendered SERP.
- No multi-sample repeats per probe (single sample per engine per query, same as baseline); Gemini grounding variance noted above is the main noise source.
