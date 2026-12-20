# AGENTS.md — Gates Of Heaven & Hell

> Instructions for AI coding agents working in this repo: terse, project-specific facts only.
> **Maintenance:** after any meaningful change, update this file, `context/PROGRESS_TRACKER.md`,
> and the "Project Overview" section of `README.md` to reflect the current state — do this
> proactively, without being asked.

## Overview
Manifest V3 Chrome extension (v2.1.0) that blocks sites with `declarativeNetRequest` behind a no-bypass Hell gate, plus a soft Pause & Think crossroads with timed passes, schedules, friction-gated pausing, hard locks, a toolbar popup, synthesized gate sounds and local per-rule stats/streaks (clearable by hour / day / all time), and Google SafeSearch filtering (on by default, Settings toggle) (`safe=active` added before the page loads, chip auto-press as backup).

## Tech stack
- Vanilla JS / HTML / CSS, no build step, no dependencies, no frameworks (no Tailwind).
- Chrome APIs: `declarativeNetRequest` (dynamic rules), `storage.local`, `alarms`, `tabs`, `webNavigation`.

## Run & verify
- Load unpacked: `chrome://extensions` → Developer mode → Load unpacked → repo root. Reload the extension after edits.
- Seed rules: `bookOfLinks.jsonc` (gitignored, personal) is read once on first install; afterwards use Import in the Rule Book.
- Verify: `node --test`
- That finds `tests/*.test.js`; `tests/syntax.test.js` runs `node --check` on every script. Keep Verify shell-neutral (the stop hook runs it via cmd.exe).
- Browser behaviour can be driven with Playwright's bundled Chromium and `--load-extension` (branded Chrome ignores that flag).
- UI checks and screenshots: `node dev/serve.mjs` → http://localhost:5178/pages/options.html (also popup/pause/blocked). It injects `dev/chrome-stub.js`, a fake `chrome` API with neutral demo rules and stats in memory. Agents must use this, never the maintainer's real extension data (it's personal). Keep the stub's data neutral.

## Conventions & constraints
- `scripts/background.js` is an ephemeral MV3 service worker: no in-memory state, persist in `chrome.storage.local`, timers via `chrome.alarms` only (`lock:<id>`, `pauseCountdown:<id>`, `pauseResume:<id>`, `schedule:next`, `cooldownSettle`, `pauseSessionHeartbeat`).
- DNR rebuilds go through the single serialized `rebuildDnrRules()` chain; don't call `updateDynamicRules` elsewhere. `pauseSessions` writes in the worker go through `mutateSessions()`, rule-list/settings writes through `withStore()`, stats through `recordStat()` / `recordEndedPasses()`. The Rule Book's `save()` merges only its own changes onto fresh storage.
- DNR priorities: EXCLUDED 4 (allow) > open passes 3 (allow) > PAUSE_AND_THINK 2 (redirect `pause.html`) > BLOCKED 1 (redirect `blocked.html`). Paused and off-schedule rules are left out. The static ruleset `rules/google-safesearch.json` (priority 1, adds `safe=active` to `google.com/search`, toggled by `settings.safeSearch` via `syncSafeSearch` inside the rebuild chain) sits outside that chain; gates still win (higher priority, or re-matched after its redirect).
- `scripts/rules-engine.js` and `scripts/shared.js` stay pure (no `chrome.*`): they're shared by the worker, content script, pages and Node tests. Regexes must be RE2-compatible (no lookarounds/backreferences).
- Domain matching is exact host or parent domain plus optional path prefix (`x.com` ≠ `dropbox.com`); `*` = any site. Keep `ruleMatches` and `buildRegexFilter` in agreement (the tests check both).
- Google search rules (`google.*/search`) match the substring against the `q=` text only, and it must start a word (`ject` doesn't match "object").
- Gate URLs carry the original URL as the LAST param; read it with `RulesEngine.readTargetUrl`, never `URLSearchParams` (it truncates at `&`).
- Keep stored schemas backwards-compatible (see `context/ARCHITECTURE.md`); re-test JSONC import/export when changing rule shapes.
- New pages/scripts loaded from a redirect must be listed in `web_accessible_resources`.
- Pause gate phrase is exact and case-sensitive: the rule's note if it has one, else `Yes I Am Sure` (`SH.gatePhrase`). Paste is blocked.
- Gate-tab tracking: links opened in a new tab that hit a Blocked rule are closed at once; Pause & Think gate tabs live in `openGates` until resolved (closing = walk-away). Writes go through `mutateGates()`.
- Today's slips are never shown in the UI (gates, Journey); they appear from the next day. The popup shows no stats.
- No visible countdowns on gates (the reflection wait and the 5 s opening show no numbers or filling ring).
- Sounds: `scripts/sfx.js` (`Sfx.play(name)`) synthesizes everything with Web Audio; no audio files. Honour `settings.soundEffects`.
- Stats clearing goes through the worker's `CLEAR_STATS` (on `statsChain`) and `SH.clearStats`, which undoes events using `stats.log` (last 2 days, with undo info). Any new stat field must be undone there too.
- Fonts: Oswald (headings, big numbers), Inter (body), IBM Plex Mono (domains). No serif.

## Boundaries
- Never commit `bookOfLinks.jsonc` or `bookOfLinks.export*.jsonc` (personal rule lists).
- **Extra private repo: do a full privacy check of everything before each push.**
- **The repo is public; everyone's rules are private.** These rules protect every contributor (the maintainer included) from sharing personal things by accident. Nothing from anyone's own rule list, notes, gate messages, stats or browsing may appear in any committed file: code, tests, docs, examples, commit messages or images. Use neutral, safe-for-work placeholders only (`youtube.com`, `reddit.com`, `news.example.com`, words like `news`, `art`, `cats`).
- Screenshots: take them only in a fresh Playwright profile seeded with neutral demo rules, never in anyone's everyday browser profile or with `bookOfLinks.jsonc` loaded. Open and look at every image (all visible text: rule lists, notes, tester results, popup passes, toasts) before staging it.
- `tests/privacy.test.js` fails if any text file contains a word from a hashed list of unsafe or personal words. When a new personal word needs guarding, add its SHA-256 hash there, never the word itself. It can't read images; the screenshot rule above covers those.
- `node --test` runs this on every stop via the Verify hook.
- If something private does get committed: remove it from all history with `git filter-repo` (back up with `git bundle` first), and ask the maintainer to force-push (the guard hook blocks it for agents).
- Don't weaken the no-bypass design unless asked: no "proceed anyway", locked rules stay uneditable and survive import, shorter cooldowns (global and per-rule) stay staged, passes are only granted for a live Pause & Think rule, and the popup offers no one-click exception for a page that's currently gated.

## More context
- `README.md` — overview, features, install, rule format, FAQ.
- `context/PROGRESS_TRACKER.md` — current state, next steps, session log.
- `context/ARCHITECTURE.md` — components, data flow, storage schema, workflows.
- `context/UI_TOKENS.md` — colours, fonts and visual identity.
