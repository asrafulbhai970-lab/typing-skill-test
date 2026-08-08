/* ==========================================================================
   ads.js — lightweight placeholder ad-slot renderer
   --------------------------------------------------------------------------
   This project ships with simple placeholder boxes so you can see where
   ads would appear. To use a real ad network (e.g. Google AdSense):
     1. Add your ad network's script tag to the page <head>.
     2. Replace the contents of renderAdSlots() below with your network's
        ad unit code, or paste your ad unit's HTML directly into the
        elements with class="ad-slot" in each HTML file.
   ========================================================================== */

function renderAdSlots() {
  document.querySelectorAll('.ad-slot').forEach((slot) => {
    if (!slot.dataset.rendered) {
      slot.textContent = 'Ad Space — 728x90';
      slot.dataset.rendered = 'true';
    }
  });
}

window.renderAdSlots = renderAdSlots;
