// chrome-stub.js — a fake `chrome` API with neutral demo data, so the
// extension's pages can be opened in any browser (via dev/serve.mjs) without
// the real extension or anyone's real rules, notes or stats. Storage lives in
// memory and resets on reload. Never put real personal data in here.

(function () {
  'use strict';
  const MIN = 60 * 1000;
  const DAY = 24 * 60 * MIN;
  const now = Date.now();
  const created = now - 90 * DAY;

  const rule = (id, domain, extra) => Object.assign({ id, domain, createdAt: created }, extra);
  const blocked = [
    rule('b1', 'youtube.com', { substring: 'shorts', message: 'Short videos eat the evening.', locked: true, lockedUntil: now + 6 * DAY }),
    rule('b2', 'reddit.com', { substring: '/r/all', locked: false, lockedUntil: null }),
    rule('b3', 'news.example.com', { message: 'The news can wait until lunch.', locked: false, lockedUntil: null, schedule: { days: [1, 2, 3, 4, 5], start: '09:00', end: '17:00' } }),
    rule('b4', 'games.example.com', { locked: false, lockedUntil: null, paused: true, pausedUntil: now + 40 * MIN }),
    rule('b5', 'shop.example.com', { locked: false, lockedUntil: null, cooldownMinutes: 120 }),
    rule('b6', 'twitch.tv', { locked: false, lockedUntil: null }),
    rule('b7', 'social.example.com', { locked: false, lockedUntil: null }),
    rule('b8', 'video.example.com', { substring: 'trending', locked: false, lockedUntil: null }),
    rule('b9', 'forum.example.com', { message: 'Ask, then leave.', locked: false, lockedUntil: null }),
    rule('b10', 'sports.example.com', { locked: false, lockedUntil: null }),
  ];
  const pauseAndThink = [
    rule('p1', 'youtube.com', { note: 'I Will Watch One Video' }),
    rule('p2', 'reddit.com', { waitSeconds: 45, passMode: 'fixed', passMinutes: 15 }),
    rule('p3', 'wikipedia.org', { substring: 'random' }),
    rule('p4', 'google.com/search', { substring: 'cats' }),
    rule('p5', 'google.com/search', { substring: 'dogs' }),
    rule('p6', 'google.com/search', { substring: 'weather' }),
  ];
  const excluded = [
    rule('e1', 'youtube.com', { substring: 'recipe', note: 'Cooking is fine.' }),
    rule('e2', 'reddit.com', { substring: '/r/learnprogramming' }),
  ];
  const pauseSessions = [
    { ruleId: 'p2', domain: 'reddit.com', substring: '', activatedAt: now - 5 * MIN, lastActiveAt: now - MIN, mode: 'fixed', expiresAt: now + 10 * MIN },
  ];

  const store = { blocked, pauseAndThink, excluded, pauseSessions, openGates: {} };

  // Journey stats are built on first read, once shared.js has loaded.
  function demoStats() {
    const SH = self.Shared;
    if (!SH || !SH.recordEvent) return undefined;
    let s = null;
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const all = [...blocked.map((r) => ['blocked', r]), ...pauseAndThink.map((r) => ['pauseAndThink', r])];
    for (let d = 120; d >= 1; d--) {
      const n = Math.floor(rand() * 6);
      for (let k = 0; k < n; k++) {
        const [list, r] = all[Math.floor(rand() * all.length)];
        const at = now - d * DAY + Math.floor(rand() * 14 + 8) * 60 * MIN;
        const info = { ruleId: r.id, list, label: r.substring ? `${r.domain} · ${r.substring}` : r.domain, createdAt: created };
        if (list === 'blocked') s = SH.recordEvent(s, 'blocked-view', at, info);
        else {
          s = SH.recordEvent(s, 'pause-view', at, info);
          if (rand() < 0.75) s = SH.recordEvent(s, 'walk-away', at + MIN, info);
          else {
            s = SH.recordEvent(s, 'go-through', at + MIN, info);
            s = SH.recordPassTime(s, r.id, 5 + Math.floor(rand() * 25), at + 30 * MIN, info);
          }
        }
      }
    }
    return s;
  }

  const pick = (keys) => {
    if (!('settings' in store) && self.Shared) store.settings = self.Shared.mergeSettings({});
    if (!('stats' in store)) { const st = demoStats(); if (st) store.stats = st; }
    const list = keys == null ? Object.keys(store) : typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
    const out = {};
    for (const k of list) if (k in store) out[k] = JSON.parse(JSON.stringify(store[k]));
    return out;
  };

  const listeners = [];
  const noop = () => {};
  self.chrome = {
    storage: {
      local: {
        get: async (keys) => pick(keys),
        set: async (items) => {
          const changes = {};
          for (const [k, v] of Object.entries(items)) { changes[k] = { oldValue: store[k], newValue: v }; store[k] = JSON.parse(JSON.stringify(v)); }
          setTimeout(() => listeners.forEach((fn) => fn(changes, 'local')), 0);
        },
        remove: async () => {},
      },
      session: { get: async () => ({}), set: async () => {} },
      onChanged: { addListener: (fn) => listeners.push(fn), removeListener: noop },
    },
    runtime: {
      sendMessage: async () => ({ ok: true }),
      getURL: (p) => `${location.origin}/${p}`,
      onMessage: { addListener: noop },
      lastError: undefined,
    },
    alarms: { create: noop, clear: async () => true, onAlarm: { addListener: noop } },
    tabs: {
      create: ({ url }) => window.open(url, '_blank'),
      // The popup's "current tab": ?tab=<url> on the page, else a demo YouTube search.
      query: async () => [{ id: 1, url: new URLSearchParams(location.search).get('tab') || 'https://www.youtube.com/results?search_query=cats' }], update: async () => {}, getCurrent: async () => null },
  };
})();
