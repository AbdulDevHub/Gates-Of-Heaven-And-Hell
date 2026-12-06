// content-google.js
// Backup for the static DNR rule (rules/google-safesearch.json), which already
// adds safe=active to every google.com/search URL before the page loads. If
// Google still renders its "Filter" (SafeSearch) chip un-pressed, press it the
// instant it appears. Runs at document_start and watches with a
// MutationObserver, since Google re-renders results without full reloads.
// Does nothing when settings.safeSearch is off.

const SELECTOR = '[role="button"][data-key="filter"][aria-pressed="false"]';
const pressed = new WeakSet(); // press each chip once, so un-pressing it by hand sticks

function tryPress() {
  for (const el of document.querySelectorAll(SELECTOR)) {
    if (pressed.has(el) || !/filter/i.test(el.textContent || '')) continue;
    pressed.add(el);
    el.click();
  }
}

chrome.storage.local.get('settings').then(({ settings }) => {
  if (settings && settings.safeSearch === false) return;
  new MutationObserver(tryPress).observe(document.documentElement, { childList: true, subtree: true });
  tryPress();
});
