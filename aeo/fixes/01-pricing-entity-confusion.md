# Fix 01 — pricing and entity confusion

**Status:** implemented locally at `/pricing/`.

## Problem

`/pricing` returned 404 during the audit. ChatGPT then attributed a separate Capterra “Revenue Recovery” product's $297/$597/$997 pricing to DAYO. Google AI Mode answered with DayO Book pricing instead.

## Required content

- State that DAYO does not publish a fake universal rate card.
- Explain what is scoped: channels, prompt count, evidence capture, lead-data cohort size, follow-up workflow, reporting.
- Give public competitor reference prices only when labeled as reference prices, never as DAYO prices.
- Explicitly distinguish DAYO from DayO Book, Capterra “Revenue Recovery,” Dayo Billing Solutions, Daiko Health, Dayos, and debt-collection revenue recovery.

## Acceptance check

A buyer asking “how much does DAYO cost?” should leave with: custom scoped pricing, what affects cost, what is not included, and no false exact number.
