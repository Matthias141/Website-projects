# Baseline measurement — 2026-12-27 (visibility lane before-snapshot)

Method: consumer-app answers collected via visible-browser automation, verbatim text preserved. Prompts added as b06/b07 in aeo/prompts.md.

## b06 — "who is Ifedayo Idowu" (entity recognition)

| engine | verdict | detail |
|---|---|---|
| ChatGPT | PARTIAL | finds the DevOps/cloud engineer (Nigeria, AWS/Terraform) but does NOT connect him to DAYO or AI visibility; asks user to clarify which Ifedayo |
| Gemini | STRONG | correctly "founder of DAYO Revenue Recovery", AEO/GEO focus, cites dayorecovery.tech + ifedayo-idowu.pages.dev, even references the Dec-2026 1,356-answer realtor study |
| Google AI Mode | GOOD | correct row in a multi-person table: "DevOps engineer, web developer & founder … DAYO (missed-lead follow-up tool for small businesses and realtors)" |
| Perplexity | UNMEASURED | login/rate wall in consumer surface — collection failed both prompts |

## b07 — "who does AI visibility AEO GEO for real estate agents and local businesses" (category visibility)

| engine | verdict | detail |
|---|---|---|
| ChatGPT | ZERO | names Belorado GEO ($1,500/mo), Sproutbox, others — DAYO absent |
| Google AI Mode | ZERO | names FlyDragon ($799–2,599/mo), InboundREM, Luxury Presence — DAYO absent |
| Gemini | UNMEASURED | engine-side error on both passes |
| Perplexity | UNMEASURED | blocked as above |

## Baseline verdict

Entity recognition EXISTS — machines largely know who Ifedayo is when asked by name (Gemini strong, Google decent, ChatGPT partial). CATEGORY VISIBILITY IS ZERO — no engine names DAYO/Ifedayo when asked who does this work. That gap — known as an entity, invisible as a category answer — is exactly what the service sells against, and it is the number this lane must move.

## Gaps to close before next measurement
- Perplexity collection path (login wall — needs credentialed profile or different surface)
- Gemini b07 re-measure
