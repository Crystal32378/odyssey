# Gameplay polish · the same voyage, closer to the deck

- The fourteen shores, action tags, endings, model configuration, and browser-session storage contract are unchanged.
- The Ship’s Log shows the current shore and exact prior player words without sending another request. Suggested bearings fill an empty answer or replace an unedited suggestion; they never advance the ship or overwrite player-written words.
- For the Harbor of Giants, the calm approach painting from the prior local v2 study comes before the choice. Players can inspect three landmarks. Astra’s read-only review identified a tell: the headland read as the only sensible choice. The revision gives the bay shelter and the open-sea berth a difficult watch; the Homer painting and the source comparison move to Circe. Both harbor decisions still use the live narrative and the existing engine like any ordinary authored or typed response. The painting illustrates the epic, not an alternate outcome.
- Crossing failures leave the answer intact; retry or edit it without restarting. Restart confirms before clearing the tab’s current journey. No model migration or deployment is included.

## Checks

`npm test` and `npm run build`. For browser smoke testing, start the app with `npm run dev -- --port 4178`, install Playwright/Chromium in a separate QA workspace, then run `ODYSSEY_PLAYWRIGHT_FROM=/absolute/qa/package.json node tests/browser/gameplay-smoke.mjs`. It intercepts only the local narrative endpoints with labeled fixtures; it cannot prove live Homer prose quality or paid model readiness. Verify separately on provisioned Preview before merging. The Book X reference uses Samuel Butler’s translation as hosted by Perseus.
