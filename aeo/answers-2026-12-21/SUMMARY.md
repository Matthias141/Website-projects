# 10-probe re-measurement — 2026-12-21 (formal Dec-22 cycle run one day early at owner request)

Protocol: exact same 10 probes, engines, and anonymous-clean capture method as the 2026-12-15 baseline (`aeo/answers-2026-12-15/SUMMARY.md`) and the 2026-12-20 mid-cycle (`aeo/answers-2026-12-20/SUMMARY.md`). Perplexity blocked 10/10 by Cloudflare Turnstile again (recorded as missing per protocol). Counting: branded q01-q02 reported separately from discovery q03-q10; mentions/citations/recommendations tracked separately; `site_cited` counts either owned domain.

## Headline

- **Discovery visibility: 0/24 mentions, 0/24 citations, 0/24 recommendations — unchanged from baseline.** Six days in, unbranded buying queries still never name Ifedayo Idowu, DAYO, or cite dayorecovery.tech on any unblocked surface.
- **Branded entity confusion remains resolved** on all unblocked surfaces (ChatGPT, Gemini, web), and this cycle produced the **first owned-site grounding evidence inside an AI answer**: Gemini's q02 answer now names `dayorecovery.tech/dayo` inline and describes the service accurately in detail.
- **Google indexation roughly doubled** since Dec 20: ~18-27 unique URLs visible via `site:` operator (GSC reports 28 indexed), now including OpenAEO-rebuild pages (`/services/verified-decision-maker-data/`) — up from ~10 on Dec 20 and 1/20 at baseline. Bing remains zero.

## Per-probe diff

| Probe | Baseline (Dec 15) | Dec 20 mid-cycle | Dec 21 | Movement |
|---|---|---|---|---|
| q01 Ifedayo Idowu | ChatGPT: two-LinkedIn disambiguation. Gemini: not recognized. Web: #1 pages.dev stale | ChatGPT: same disambiguation. Gemini: could not confirm. Web: #3 pages.dev + #5 dayorecovery (correct AEO title) | ChatGPT: same two-person disambiguation (one profile matches his real cloud/DevOps background — scored consistent with Dec 20). Gemini: no identification, web grounding off this turn. Web: #3 pages.dev (stale "DevOps, Web Development" title), #5 seidinstitute.com events page; dayorecovery.tech absent from this sample | No real movement; web results noisy turn-to-turn. Name query still anchored by the legacy pages.dev entry, not the new domain |
| q02 DAYO Revenue Recovery | ChatGPT: debt-collection guess. Gemini: healthcare RCM guess. Web: zero relevant results | ChatGPT: correct entity (Scamadviser chip). Gemini: accurate detailed description. Web: #1 + #5 dayorecovery | ChatGPT: correct entity, still cites **Scamadviser**, not the owned site. Gemini: accurate detailed answer **now naming `dayorecovery.tech/dayo` inline** with correct workflow, target users, and explicit disambiguation of dayosolutions.com. Web: **#1 dayorecovery.tech/dayo + #9 comparison page** | **Gemini upgraded from "accurate but ungrounded" to grounding on the owned domain — first owned-site citation evidence in any AI answer** |
| q03-q10 (discovery) | 0/24 everywhere | 0/24 everywhere | 0/24 everywhere. ChatGPT q04 names the competitive set directly: **FlyDragon, Real Estate Rankers, Coach DO, Perceptric, Realtor AI Search** (+ local agencies). Gemini discovery answers cite Click-thru Consulting, Cassie Clark Marketing, Monic AI Systems | None. The competitors machines already trust are now explicitly enumerated — they are the citation gap |

## Indexation

| Check | Baseline | Dec 20 | Dec 21 |
|---|---|---|---|
| Google `site:` (both hosts) | 1 of 20 URLs (stale pages.dev root) | ~10 dayorecovery URLs, correct titles | ~18-27 unique visible across `site:` pages (GSC: 28 indexed), incl. new OpenAEO pages (`/services/verified-decision-maker-data/`, research, questions) |
| Bing | 0, unrelated fallback results | 0 | 0 — unchanged despite accepted IndexNow pings on every deploy. Needs Bing Webmaster Tools verification (off-site list) |

## Notable observations

1. **Gemini q02 is the strongest signal this cycle.** It is not just correct — it is detailed, structurally accurate (capture, assign/reply/follow up, human handoff, outcome reporting), names the domain inline, and actively disambiguates against Dayo Billing Solutions. This is what owned-site grounding looks like; the disambiguation copy shipped in Wave 1 is being reflected back.
2. **ChatGPT still cites Scamadviser as its only source for q02.** The single biggest branded-query weakness is unchanged: machines trust a thin third-party scrape over the owned site because third-party corroboration is thin. This remains the case for the paused off-site items.
3. **Capture-degradation incident (methodology note).** The first web-search capture pass this cycle returned degraded/junk SERPs across all 10 queries — including an apparent total loss of branded rankings — and the first `site:` indexcheck returned false zeros. Isolated manual verification contradicted both. Recapturing with spacing restored consistent results matching manual verification. Lesson recorded for future runs: rapid-fire Google queries from one anonymous session degrade result quality; anomaly-verify before scoring. No archive data from the degraded pass was used.
4. **The q01 name query has not consolidated onto the new domain.** Google still serves the legacy `ifedayo-idowu.pages.dev` root (with the pre-repositioning title) for the personal-name query, and AI engines disambiguate him as a cloud/DevOps or marketing person — not yet as "AI Visibility Engineer". The title repositioning has not yet propagated into entity-level understanding.
5. **Gemini per-turn grounding remains inconsistent** (q01 explicitly ungrounded while q02 was deeply grounded) — single samples are noisy, consistent with the Dec 20 note.
6. **Discovery-query competitors are now precisely enumerable** (FlyDragon, Real Estate Rankers, Coach DO, Perceptric, Realtor AI Search, plus consultancy citations in Gemini). Any future citation-building should target the same source types these competitors earned.

## Bottom line vs the mission

One week in: indexation is compounding (1 to ~28), branded queries are fixed and now show the first owned-domain grounding in an AI answer, and discovery visibility is flat at zero — exactly the expected shape for week one. The binding constraint is unchanged and now sharper: **third-party citations**. Every unblocked discovery answer names competitors or generic agencies; none of the machines have any third-party corroboration connecting Ifedayo/DAYO to the category. The off-site approval list (Bing WMT, bio alignment, legitimate directory listings, first-person guest content) is the lever.
