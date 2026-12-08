# Beachwood Court working example

A standalone static preview for Ifedayo to try, not a page on the portfolio or a launch on Rosie Inman's site. Serve this directory as the web root. From the repository root:

```sh
npm run dev -- demos/rosie-beachwood
npm run test:e2e -- tests/rosie-beachwood.spec.js
```

1. Open the seller inquiry form. Enter fictional details and pick a source.
2. Save the inquiry and open the dashboard **in the same browser and origin**. Expand the new inquiry, change the status or follow-up date, and save. The report and reminders update as you go.
3. Open **AI discoverability** to see how the seller-page facts, official sources, structured data, seller FAQ, and desired answer-engine output fit together. Open **Proof** for the dated ChatGPT/Gemini visibility evidence and the measurement plan.

The first visit seeds fictional inquiries relative to that day. Subsequent visits keep their dates and edits. Clear site data to reset. The report includes the current day and previous 29 calendar days; response time is based on the first time a reply, consultation, or signed listing is recorded. Sources come from the form, not referrer analytics. Nothing is sent and nothing is shared across browsers. This does not connect to a CRM or deliver email, text, or reminder notifications.

## Publishing boundary

Direct-upload only this directory to a separate Cloudflare Pages project for the demo; do not deploy it over the portfolio. The preview carries noindex in HTML and the Pages headers. Noindex is not authentication. No production analytics, sitemap submissions, MLS feed, or AI visibility claims are part of the preview. Before a real launch, Rosie would approve the copy and imagery, verify listing and agent details, and confirm the CRM, privacy notice, tracking, and follow-up workflow.

Sources: [official agent profile](https://poconorose.com/about), [official testimonials](https://poconorose.com/testimonials), [brokerage directory profile](https://my.flexmls.com/rosieninman), and [Rosie’s listing](https://poconorose.com/properties/12-beachwood-court-lake-harmony-pa-us-18624-20260928224637259908000000). The reference links provide current price, status, and photos. The demo uses source-listing photography with its embedded copyright watermark and Rosie's official profile headshot for evaluation only; production use would require Rosie's approval and confirmation of photo usage rights.

## Pitch angle

The demo is not pitched as a website makeover. It is a working seller-acquisition system in miniature: make Rosie easier for answer engines to connect with Lake Harmony, establish why sellers should trust her local and short-term-rental experience, convert cautious owners through a dedicated page, then prove what happened with inquiry quality, sources, follow-up state, response time, and a 30-day report. The call to action is a 15-minute conversation about what the production version would look like on PoconoRose.com.

## Design references

The redesign applies the stored Beautiful Shadows, Accessibility, Emil Design Engineering, Better Interface, Interaction Design, Frontend Design, Apple Design, Adapt, Impeccable, UI UX Pro Max, Hallmark, DESIGN.md, and shadcn guidance as local design constraints: editorial hierarchy, refined layered depth, visible focus states, reduced-motion support, responsive adaptation, restrained ornament, and small interactions that explain system state. Behance references used for direction, not as assets:

- [Xenia Hirmer](https://www.behance.net/gallery/139188603/Xenia-Hirmer-Brand-Identity-Website): an individual agent’s identity can carry the page instead of an oversized brokerage logo.
- [Sumavske Strane](https://www.behance.net/gallery/78915905/Sumavske-Strane-Brand-Digital-Communication): geography can lead the identity of a housing project.
- [Edelhaus](https://www.behance.net/gallery/236586897/Edelhaus-Luxury-Retreat-Website-Design): the slower pace of a retreat site fits a destination-market story.
- [Enclave](https://www.behance.net/gallery/237848497/ENCLAVE-MOUNTAIN-RETREAT-IDENTITY): a mountain-led identity makes the setting recognizable.
- [Aurelia](https://www.behance.net/gallery/239822401/AURELIA-Premium-Real-Estate-UIUX-Experience): property facts and editorial narrative can live at different visual scales.
- [Dwellio CRM](https://www.behance.net/gallery/220702849/Real-Estate-Dashboard-Dwellio-CRM): report metrics should be scannable before opening the detail view.
- [Livento CRM](https://www.behance.net/gallery/239045803/CRM-Dashboard-UI-UX-Branding-Case-Study): contacts and next actions belong in the same work surface.
