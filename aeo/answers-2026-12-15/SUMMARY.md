# Baseline Capture Summary — 2026-12-15

First-wave baseline capture for **Ifedayo Idowu** and **DAYO Revenue Recovery** (`https://ifedayo-idowu.pages.dev/`), following the OpenAEO protocol in `aeo/report.md` (tracking mentions, site citations, and recommendations separately; reporting branded queries apart from discovery queries; recording blocked engines as missing).

## Indexing Check (2026-12-15)

- **Web search (`site:ifedayo-idowu.pages.dev`)**: 1 of 20 sitemap URLs indexed — only the root `/` (and still showing the stale 2026-12-03 DevOps title/copy). None of `/about/`, `/dayo/`, `/dayo/realtors/`, or `/questions/*` appeared in public search.
- **Bing (`site:ifedayo-idowu.pages.dev`)**: 0 URLs returned (fell back to unrelated global results).
- **Perplexity**: Blocked by Cloudflare Turnstile security verification during automated capture; all 10 Perplexity samples recorded as `status: blocked`.

## Branded Queries (Monitored Separately)

| ID | Query | ChatGPT | Gemini | Web Search | Perplexity |
| --- | --- | --- | --- | --- | --- |
| q01 | Ifedayo Idowu | Mentioned (LinkedIn only; described as "Nigerian cloud/DevOps engineer associated with Abia State Government"); **not cited**, no DAYO/AEO | Not recognized (gave Yoruba name etymology); **0 mentions/citations** | #1 `ifedayo-idowu.pages.dev/` (stale Dec 3 copy), #2 LinkedIn (DevOps only), #3 GitHub (mentions DAYO) | Blocked |
| q02 | DAYO Revenue Recovery | Confused with generic debt collection; **0 entity mentions, 0 citations** | Not matched; guessed healthcare revenue cycle management (RCM) / billing vendor; **0 entity mentions, 0 citations** | #1–#2 Dayo Awosika (NHS Debt Recovery), #3 Grupo DaYo (Brazil); **0 entity mentions, 0 citations** | Blocked |

## Discovery Queries (8 Unbranded Buying Queries)

| ID | Query | ChatGPT (M/C/R) | Gemini (M/C/R) | Web Search (M/C/R) | Perplexity |
| --- | --- | --- | --- | --- | --- |
| q03 | machine-answer visibility consultant | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q04 | who helps realtors with AI visibility | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q05 | how do real estate agents get recommended by ChatGPT | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q06 | answer engine optimization for real estate agents | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q07 | real estate lead follow-up service | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q08 | real estate missed lead follow-up and revenue recovery | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q09 | real estate lead generation and AI visibility consultant | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |
| q10 | how do realtors track showing requests that turn into closed deals | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | Blocked |

**Discovery Totals (24 completed samples across ChatGPT, Gemini, Web Search):**
- Entity Mentions (Ifedayo or DAYO): **0 / 24 (0%)**
- Site Citations (`ifedayo-idowu.pages.dev`): **0 / 24 (0%)**
- Recommendations: **0 / 24 (0%)**
- Blocked/Missing: **10 / 10 Perplexity**

## Key Entity-Graph Takeaways from Baseline

1. **Brand disambiguation failure on DAYO Revenue Recovery**: ChatGPT assumes debt collection, Gemini confuses it with `dayobook.com`, and web search returns Dayo Awosika (NHS debt recovery). Owned pages must explicitly state what DAYO Revenue Recovery is (a real estate & small-business missed-lead follow-up and machine-answer visibility practice founded by Ifedayo Idowu) and what it is not (not debt collection, not DayO Book).
2. **Stale DevOps-only identity on LinkedIn and `/about/`**: ChatGPT pulls Ifedayo's identity straight from LinkedIn (which still says "Junior DevOps Engineer"), and `/about/index.html` still has `jobTitle: "DevOps Engineer, Web Designer and Developer, and Founder of DAYO Revenue Recovery"` with zero mention of machine-answer visibility, AEO, or real estate.
3. **Severe indexation lag**: Only `/` is indexed in public web search (and cached from Dec 3). `sitemap.xml` still has stale `<lastmod>2026-12-03</lastmod>` on `/`, `/about/`, and `/dayo/`.
4. **Missing high-intent real-estate AEO & lead-gen question pages**: None of the 9 existing `/questions/` pages target real estate AI visibility, ChatGPT recommendations for realtors, machine-answer visibility audits, or real estate lead generation & follow-up workflows.
