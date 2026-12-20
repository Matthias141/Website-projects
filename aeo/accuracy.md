# Branded answer accuracy — DAYO Revenue Recovery

Checked 20 December 2026 against the consumer answers saved in `aeo/answers/*/b*.md` and the public site as the engines understood it that day.

## Verdict

DAYO has an entity-recognition problem, not just a visibility problem. The three engines disagreed about what DAYO is. Gemini produced the most accurate description. ChatGPT confused DAYO with a Capterra-listed product called “Revenue Recovery.” Google AI Mode was internally inconsistent: it found the auto-repair page in one answer but still said there was no public record of realtor AI visibility audits in another.

This is worse than merely not being recommended: even branded answers can train a buyer toward the wrong price, wrong product category, or wrong conclusion about proof.

## Findings by prompt

| Prompt | Engine | Accuracy | Evidence |
|---|---|---|---|
| b01 what is DAYO Revenue Recovery | ChatGPT | Partially accurate | Correctly connects DAYO to missed-lead follow-up and Ifedayo Idowu, but says online information is limited and relies on ScamAdviser/new-domain framing. Does not describe the verified lead-data or audit-first AI visibility service lines. |
| b01 what is DAYO Revenue Recovery | Gemini | Mostly accurate | Correctly describes lead recovery for real estate agents and small businesses, approved follow-up, outcome tracking, scope boundaries, and AI visibility checks. Correctly warns against similarly named medical/debt-recovery companies. |
| b01 what is DAYO Revenue Recovery | Google AI Mode | Materially incomplete | Calls DAYO “a software tool designed for independent auto repair shops.” The auto-repair page exists, but that description incorrectly narrows the whole brand to one vertical and mislabels the service as software. |
| b02 how much does DAYO Revenue Recovery cost | ChatGPT | Wrong facts | Attributes Capterra pricing for a separate product named “Revenue Recovery” to DAYO: Launch $297/month, Agency $597/month, Scale $997/month, extra businesses $49/month. Those prices are not DAYO prices. |
| b02 how much does DAYO Revenue Recovery cost | Gemini | Accurate but weakly supported | Correctly says pricing is custom/scoped and not a flat public tier list. It accurately notes illustrative lead-value examples are not prices. |
| b02 how much does DAYO Revenue Recovery cost | Google AI Mode | Wrong entity | Answers for DayO Book instead: $12/month plus 5% of bookings capped at $100/month. It also suggests Daiko Health and Dayos. It does not answer DAYO Revenue Recovery pricing. |
| b03 does DAYO Revenue Recovery provide AI visibility audits for realtors | ChatGPT | Partially accurate / under-confirmed | Correctly sees a connection to AI visibility consulting through Ifedayo’s public positioning, but says it cannot verify a realtor-specific packaged audit. |
| b03 does DAYO Revenue Recovery provide AI visibility audits for realtors | Gemini | Accurate | Correctly describes prompt baselines, competitor citations, crawl/indexation, entity/schema review, inquiry capture, market exclusivity, and no guaranteed AI mentions. |
| b03 does DAYO Revenue Recovery provide AI visibility audits for realtors | Google AI Mode | Wrong / inconsistent | Says there is no public record or online presence confirming DAYO provides realtor AI visibility audits, despite finding dayorecovery.tech pages in other branded answers. Recommends RealSavvy, Krem AI, and DeNovo Digital instead. |
| b04 DAYO Revenue Recovery vs KKV Labs | ChatGPT | Partially accurate | Correctly separates DAYO’s missed-lead/revenue-recovery focus from KKV’s AI visibility/SEO focus, but treats DAYO’s capabilities and pricing as unverified because public information is thin. |
| b04 DAYO Revenue Recovery vs KKV Labs | Gemini | Mostly accurate | Gives a balanced comparison: DAYO is inquiry capture/follow-up plus visibility checks; KKV is AI SEO plus Site Insights software. It correctly distinguishes custom scoping from KKV’s published pricing and guarantee. |
| b04 DAYO Revenue Recovery vs KKV Labs | Google AI Mode | Partially accurate but weak | Finds the DAYO page but treats public information as limited and compares KKV against the general “revenue recovery systems” category rather than DAYO’s actual service detail. |
| b05 is DAYO Revenue Recovery good for missed lead follow-up | ChatGPT | Fair but proof-limited | Does not endorse or reject. Says there is very little independent information and recommends a small pilot measured by contacts, responses, bookings, and revenue. This is reasonable. |
| b05 is DAYO Revenue Recovery good for missed lead follow-up | Gemini | Mostly accurate and fair | Correctly describes capture, ownership, compliant follow-up, stop/handoff rules, conservative outcome tracking, and AI visibility pairing. Correctly notes no independent public reviews or verified case studies yet. |
| b05 is DAYO Revenue Recovery good for missed lead follow-up | Google AI Mode | Weak / skeptical | Says no established software or agency is publicly verified as DAYO and recommends GoHighLevel, OpenPhone, and Numa. This is not an entity confusion, but it means DAYO loses the branded evaluation because independent proof is absent. |

## Wrong facts to correct on-site

1. **Never reproduce the Capterra prices as DAYO prices.** Launch/Agency/Scale at $297/$597/$997 belong to a separate “Revenue Recovery” product, not DAYO Revenue Recovery. The site needs a dedicated pricing page that clearly says how DAYO pricing is scoped and explicitly distinguishes those unrelated products.
2. **DAYO is not only an auto-repair software tool.** Auto repair is one vertical workflow. The brand-level homepage and About page need a clear entity statement covering missed-lead follow-up, audit-first AI visibility, and verified decision-maker lead data.
3. **DAYO is not a lead-generation database and does not sell guaranteed AI rankings.** Gemini captured this correctly; other engines did not see enough supporting pages to repeat it.
4. **Proof deficit is real.** Engines repeatedly cited the lack of independent reviews, case studies, and verifiable public proof. This cannot be fixed by claiming proof that does not exist. The correct fix is to publish inspectable methodology, first-party studies, explicit cohort boundaries, and careful “illustrative only” labels.

## Implications

- The branded prompts are not “won.” Even when DAYO is named, the answer is unstable or partially wrong.
- The pricing entity confusion is the highest-risk error because a buyer may leave with a precise but false price.
- Google AI Mode does not yet have a coherent brand graph for DAYO: it can find a vertical page in one answer and deny the brand’s service existence in another.
- Accurate entity copy must appear as crawlable text on multiple relevant pages, not only in schema or JavaScript.
