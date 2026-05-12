# Stock Analysis Agent v2

This app presents a Traditional Chinese system prompt and workflow specification for a reliability-first stock analysis agent.

The v2 specification focuses on:

- Current-date and filing freshness checks before analysis.
- Source governance across A0/A1/B1/B2/C/D tiers.
- Document date, event date, and period-covered tracking for every source.
- Separation of disclosed facts, management claims, forward guidance, media narrative, assumptions, and unknowns.
- Financial-statement validation before any valuation.
- Valuation readiness gates that output "not ready" when filings, share count, dilution, segment disclosure, or cash-flow evidence is incomplete.
- Required report fields, red flags, and QA metrics.

## Run locally

**Prerequisite:** Node.js

1. Install dependencies:
   `npm install`
2. Start the development server:
   `npm run dev`
3. Build for production:
   `npm run build`
