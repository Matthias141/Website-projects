# Fix 03 — Chicago permit proof case study

**Status:** implemented locally at `/research/chicago-permit-decision-maker-verification/`.

## Problem

The Chicago evidence was either absent or overcompressed into unsafe claims. The raw draft claimed broader resolution than the strict validation evidence supports.

## Required content

- Chicago appears once as a single proof asset.
- Strict rows 51–100: 50 unique permit rows, 50 firms, 35 rows with email evidence, 29 LinkedIn fallback rows, 35 phone rows, zero validation errors.
- Raw 100-row artifact disclosed separately: 56 email values, 69 LinkedIn values, 54 phone values, only 71 nonblank company-resolution fields, and some weaker evidence surfaces.
- No claim that the whole raw file is aggregator-free or fully resolved.

## Acceptance check

Every number must match the validation artifact or be labeled as a raw-artifact count.
