# Progress Tracker — Gates Of Heaven & Hell

> Running record of where the project stands, so a new session can pick up where the last
> left off. Update "Current state", "In progress" and "Next steps" after meaningful work, and
> add a dated entry (newest first) to the session log. Collapse stale log entries into
> "Earlier history" rather than deleting them.

## Current state
v2.1.0, loaded unpacked (not on the Chrome Web Store). All features below working and covered by unit tests plus a Playwright run with the extension loaded.
- **Blocking**: DNR dynamic rules; EXCLUDED (4) > open passes (3) > PAUSE_AND_THINK (2) > BLOCKED (1). Precise host/parent-domain matching, `*` wildcard site, schedules.
- **Hell gate**: portcullis with heat shimmer, flame wall + embers + flares, custom message or reminder, per-rule last paused/streak, single Turn Back → Heaven transition. Links opened in a new tab to a Blocked site close instantly (counted as held).
- **Crossroads (Pause & Think)**: night sky with split light, whole Heaven card = Turn Back, visible-time wait, phrase = rule note or `Yes I Am Sure` (no paste), 5 s gate opening before the pass, no visible countdown, passes (while on site / fixed / end of day), per-rule overrides, per-rule last went through/streak, closing the tab = walk-away, End pass re-gates tabs.
- **Rule Book**: Rules (filter, quick add, lint fixes, schedules, lock, pause with chosen length, sentence-style per-rule timings, per-rule Blocked cooldown), Journey (8 tiles, 30-day chart, year calendar, hour heatmap, funnel, pass time, sortable per-rule table; today's slips hidden; clear last hour / today / all time), Settings in three columns: Gates / Experience / Tools (defaults, cooldown, reminders, SafeSearch, import/export, URL tester, per-site timings). Layout: slim sticky top bar (brand, status chips, Rules / Journey / Settings) over a wide main area (max 1480px); Rules shows one list at a time via Blocked / Pause & Think / Exceptions tabs (filter searches all three, tabs show match counts). JSONC import/export keeps old format, locked rules and (by site + text) rule ids/stats.
- **Popup**: verdict + reason, quick add with editable site + optional URL text and preview, open passes (no stats).
- **Sounds**: synthesized Web Audio SFX on both gates and the Heaven transition; toggle in Settings.
- **Stats**: per rule (streak, best, last slip, views, held, slips, pass minutes), 365 days, weekday × hour views. Fonts: Oswald + Inter (no serif).
- **Other**: split incognito; YouTube search interceptor; Google SafeSearch with a Settings toggle, on by default (`safe=active` via static DNR rule + Filter chip auto-press backup); SPA navigation gating; Google search rules match the query text only.

## In progress
- Nothing active.

## Next steps
- [ ] Retake screenshots with neutral example rules only (e.g. `youtube.com`, `reddit.com`, `news.example.com`; no personal rules, notes or stats): Pause & Think crossroads, Rule Book with the URL tester, Rule Book quick add, toolbar popup. Put them back in `docs/screenshots/` and the README.
- [ ] Upload `docs/social-preview.png` as the repo's social preview (GitHub Settings → General; no API).
- [ ] Chrome Web Store listing (privacy policy page, store screenshots from `docs/screenshots/`).
- [ ] Optional `chrome.storage.sync` for non-locked rules (locks stay local).
- [ ] Keyboard shortcut / context menu "Gate this site".

## Session log

### 2026-12-20
- Rule Book redesign (picked from grey-box mockups): list tabs on Rules, three-column Settings, page width up to 1480px. A left sidebar was tried and dropped (felt like wasted space); a slim top bar holds the brand, status chips and section tabs. Headings switched from Space Grotesk to Oswald on every page. Added `dev/serve.mjs` + `dev/chrome-stub.js` (fake data) for UI checks without real extension data.
- Follow-up: rules two per row on wide screens (editing/quick-add/open groups span the row), Every Rule table paged 10 at a time, rule names show a capital first letter (CSS `::first-letter`; matching is unchanged).
- Polish: Settings columns rebalanced (Backup under Tools); Journey estimate gets Auto (average pass minutes per go-through, 20 min default) or Fixed (`settings.reclaimMode`); Clear stats is a compact pill group; collapsed site groups centre in their row; popup gets a gear icon (opens the Rule Book), arch-shaped Block / Pause / Allow tiles and deduped, muted near-miss notes.

### 2026-12-05
- Feature: Settings toggle to turn Google SafeSearch off (`settings.safeSearch`, default on; included in JSONC export/import). Instant, no cooldown.
- Privacy cleanup (repo is public): removed screenshots that showed personal rules (tester, quick add, crossroads, popup) and an old Hell gate shot with a personal note, and replaced personal and unsafe test words and a personal site with neutral examples. Rewrote all git history with `git filter-repo` so none of it survives; retake screenshots is a to-do. Added privacy rules to AGENTS.md (Boundaries) and `tests/privacy.test.js` (hashed word list, runs with Verify).

### 2026-11-15
- Feature: always-on Google SafeSearch. Static DNR rule `rules/google-safesearch.json` adds `safe=active` before the request (invisible), and `scripts/content-google.js` presses the "Filter" chip as a backup. No setting (user's choice). Verified in Playwright against mocked Google pages: one request, no loop, `safe=off` overridden, Blocked/Pause gates on search still win.

### 2026-11-09
- Fix: Google search words now have to start a word in the query (`ject` no longer gates "Where-Object"; `art` still catches "artist"). `searchTextHas` in the engine, matching word-start prefix in `buildRegexFilter`, tests added.

### 2026-11-08 (v2.1 polish)
- Journey: tiles and charts share one gap; clear-stats buttons (last hour / today / all time, click twice) fill the header's empty right side. Undo log `stats.log` + `SH.clearStats` + `CLEAR_STATS`.
- Gate SFX (`scripts/sfx.js`, Web Audio, Settings toggle). Removed the visible countdown from the crossroads (ring + opening). Removed popup stat cards. README features and social preview (Space Grotesk, no serif) refreshed.

### 2026-11-08 (v2.1)
- Feedback pass (14 items, settled in a grill-me Q&A): per-rule streaks and "last went through" on gates, auto-close of link-opened tabs to Blocked sites, closing a gate tab yourself counts as a walk-away (`openGates`), the note replaces `Yes I Am Sure`, 5 s go-through animation, more fire on the Hell gate, night-sky crossroads with the whole Heaven card as the button, Space Grotesk instead of Cormorant, bento Settings (import/export + tester moved in), per-site timings + per-rule Blocked cooldown, popup site/substring fields, big-data Journey, today's slips hidden.
- Review fixes: popup exception with extra text hidden on hosts that have gate rules (it could exempt other gated URLs), serialized `usedTabs` writes, import keeps ids of existing rules so streaks survive, `gate-unlocked` counted once per tab.
- Verified with 21 unit tests and a Playwright run with the extension loaded (auto-close, walk-away on close, note phrase, pass only after the opening, popup substring add).

### 2026-11-08
- Diagnosed movies.example.com not pausing: its rule had "Limited Access" in the substring slot, so only URLs containing that text matched. Added notes, a URL tester and lint with a "Move to note" fix.
- v2.0: precise domain matching (fixes `x.com` matching `dropbox.com`), gate URLs keep `&` intact, schedules, timed passes, customizable wait / pass / cooldown / pause length, auto-resume, re-gating open tabs, SPA navigation gating, stats & streaks, Journey tab, Settings tab, toolbar popup, quick substring add, Heaven/Hell gate redesign, universal vs faith reminder packs, import can't clear locks.
- Serialized all pass writes (`mutateSessions`) after an e2e run showed a tab event could resurrect an ended pass.
- Review fixes: passes only for live Pause & Think rules (a hand-opened `pause.html` could bypass a Blocked rule since v1), http(s)-only continue target, `withStore` chain plus merge-on-save in the Rule Book, passes ended on import/rule edit, schedule-alarm self-check, failure badge, `*`-without-word lint, more `shared.js` tests.
- GitHub SEO: README rewrite, MIT license, screenshots, social preview image, repo description and topics.

### 2026-11-04
- Moved agent docs out of `.agents/`: `AGENTS.md` at root, `ARCHITECTURE.md` and this tracker in `context/`, added `context/UI_TOKENS.md`.
- Pause sessions tracked with `lastActiveAt` + 1-minute heartbeat; DNR rebuilds serialized; confirmation phrase case-sensitive.
- Google search rules match the substring against the `q=` text only, and it must start a word there.

### Earlier history
Initial MV3 rebuild of the original Tampermonkey blocker on `declarativeNetRequest`, then icons, inline editing and domain grouping, folder restructure with split incognito and custom blocked messages, the Pause-vs-Delete refactor (reflection + 30-min cooldown), and the Pause & Think soft-gate tier.
