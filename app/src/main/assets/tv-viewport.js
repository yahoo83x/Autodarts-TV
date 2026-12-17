(function () {
  'use strict';
  if (window.__tvViewport) return;
  window.__tvViewport = true;

  var LAYOUT_WIDTH = 720;
  var CONTENT = 'width=' + LAYOUT_WIDTH;

  function apply() {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return false;
    if (meta.getAttribute('content') !== CONTENT) meta.setAttribute('content', CONTENT);
    return true;
  }

  if (window.screen && screen.width >= LAYOUT_WIDTH) return;

  apply();
  new MutationObserver(apply).observe(document, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['content']
  });
  document.addEventListener('DOMContentLoaded', apply);
})();

// --- Custom Portrait Grid CSS + Fixed Player Seats (4+ players) ---
(function () {
  'use strict';
  if (window.__customPortraitCss) return;
  window.__customPortraitCss = true;

  var TRACK_SEL = '[class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(5))';

  var CSS = `
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(4)) {
      display: grid !important;
      transform: none !important;
      transition: none !important;
      width: 100% !important;
    }
    ${TRACK_SEL} > :first-child {
      display: none !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(4):last-child),
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(5):last-child) {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(6):last-child),
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(7):last-child) {
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(8)) {
      grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(6):last-child)::after,
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(8):last-child)::after {
      content: "";
      display: block;
      order: 99 !important;
      background-color: var(--color-black-80, #16161a);
      border-bottom: 1px solid rgba(0, 0, 0, 0.35);
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(4)) > div {
      width: 100% !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(4)) > div > div {
      height: 100% !important;
      padding-top: 5px !important;
      padding-bottom: 5px !important;
      border-bottom: 1px solid rgba(0, 0, 0, 0.35) !important;
    }
    [class*="gameplay-bar-height"] .overflow-hidden > .flex:has(> div[style*="flex-shrink"] .ph-no-capture):has(> :nth-child(4)) > div > div > div {
      gap: 2px !important;
    }
  `;

  var seatState = null;
  var observerStarted = false;

  function injectCss() {
    var target = document.head || document.documentElement;
    if (!target) return;
    var existing = document.getElementById('custom-portrait-css');
    if (existing) {
      if (document.head && document.head.lastElementChild !== existing) {
        document.head.appendChild(existing);
      }
      return;
    }
    var style = document.createElement('style');
    style.id = 'custom-portrait-css';
    style.textContent = CSS;
    target.appendChild(style);
  }

  function lockSeats() {
    var track = document.querySelector(TRACK_SEL);
    if (!track) {
      seatState = null;
      return;
    }
    var cards = Array.prototype.slice.call(track.children, 1);
    var n = cards.length;
    if (n < 4) return;

    var names = cards.map(function (c) {
      var el = c.querySelector('.ph-no-capture');
      return el ? el.textContent.trim() : '';
    });
    if (names.some(function (name) { return !name; })) return;

    var path = location.pathname;
    var needReset =
      !seatState ||
      seatState.path !== path ||
      seatState.count !== n ||
      names.indexOf(seatState.anchorName) === -1;

    if (needReset) {
      var counts = {};
      names.forEach(function (name) { counts[name] = (counts[name] || 0) + 1; });
      var anchorIdx = names.findIndex(function (name) { return counts[name] === 1; });
      if (anchorIdx === -1) return;
      seatState = { path: path, count: n, anchorName: names[anchorIdx], anchorHome: anchorIdx };
    }

    var curIdx = names.indexOf(seatState.anchorName);
    if (curIdx === -1) return;

    var shift = (seatState.anchorHome - curIdx + n) % n;
    cards.forEach(function (card, i) {
      var slot = String((i + shift) % n);
      if (card.style.order !== slot) card.style.order = slot;
    });
  }

  function startObserver() {
    if (observerStarted || !document.body) return;
    observerStarted = true;
    lockSeats();
    new MutationObserver(lockSeats).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  injectCss();
  startObserver();
  document.addEventListener('DOMContentLoaded', function () {
    injectCss();
    startObserver();
  });
  window.addEventListener('load', function () {
    injectCss();
    startObserver();
  });
})();
