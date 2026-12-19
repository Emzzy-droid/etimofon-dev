/* ==========================================================
   motion.js — scroll motion for the portfolio
   Works together with motion.css. Load with "defer" in <head>.

   What it does:
   - Headline words rise into place on load
   - Hero text, sections, cards and lists fade up as you scroll
   - Screenshots and the portrait unveil with a soft wipe
   - Hero numbers count up
   - A thin progress bar shows how far you have scrolled

   It never hides anything if: JavaScript fails, the browser is
   old, or the visitor prefers reduced motion.
   ========================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  function init() {
    try {
      setup();
    } catch (err) {
      // If anything goes wrong, undo all motion so the page stays readable
      document.querySelectorAll('.m-rise, .m-media').forEach(clean);
      console.warn('motion.js disabled:', err);
    }
  }

  function setup() {
    var triggers = new Map();          // trigger element -> [elements to reveal]

    function reveal(trigger) {
      var els = triggers.get(trigger);
      if (!els) return;
      triggers.delete(trigger);
      io.unobserve(trigger);
      els.forEach(function (el) { el.classList.add('m-in'); });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    /* Backup check: reveals anything already on screen, so nothing can
       stay hidden even if the observer misses it */
    function sweep() {
      var h = window.innerHeight || document.documentElement.clientHeight;
      Array.from(triggers.keys()).forEach(function (trigger) {
        var r = trigger.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h * 0.94) reveal(trigger);
      });
    }
    var sweeping = false;
    function queueSweep() {
      if (sweeping) return;
      sweeping = true;
      requestAnimationFrame(function () { sweeping = false; sweep(); });
    }
    window.addEventListener('scroll', queueSweep, { passive: true });
    window.addEventListener('resize', queueSweep);
    window.addEventListener('load', queueSweep);

    /* Put one element into the system */
    function prep(el, kind, delay) {
      if (!el || el.dataset.motion) return null;
      el.dataset.motion = '1';
      el.classList.add(kind === 'media' ? 'm-media' : 'm-rise');
      el.style.setProperty('--d', (delay || 0) + 'ms');

      // Remove the motion classes when finished so they never fight
      // with your own hover effects or transforms in style.css
      el.addEventListener('animationend', function (e) {
        var isOwn = e.target === el;
        var isMediaImg = el.classList.contains('m-media') && e.target.tagName === 'IMG';
        if (isOwn || isMediaImg) clean(el);
      });
      setTimeout(function () {
        if (el.classList.contains('m-in')) clean(el);
      }, 6000);
      return el;
    }

    /* Reveal a single element when it scrolls into view */
    function single(selector, kind, delay) {
      document.querySelectorAll(selector).forEach(function (el) {
        if (!prep(el, kind, delay)) return;
        triggers.set(el, [el]);
        io.observe(el);
      });
    }

    /* Reveal the children of a container one after another */
    function group(selector, childSelector, step, base) {
      document.querySelectorAll(selector).forEach(function (parent) {
        var kids = Array.prototype.slice.call(
          childSelector ? parent.querySelectorAll(childSelector) : parent.children
        );
        var ready = [];
        kids.forEach(function (kid, i) {
          if (prep(kid, 'rise', (base || 0) + i * step)) ready.push(kid);
        });
        if (!ready.length) return;
        triggers.set(parent, ready);
        io.observe(parent);
      });
    }

    /* ---------- Hero ---------- */
    var h1 = document.querySelector('h1');
    if (h1) {
      splitWords(h1);
      var column = h1.parentElement;
      var past = false, before = 0, after = 0, list = [];
      Array.prototype.forEach.call(column.children, function (child) {
        if (child === h1) { past = true; return; }
        var delay = past ? 450 + (after++) * 90 : (before++) * 80;
        if (prep(child, 'rise', delay)) list.push(child);
      });
      if (list.length) { triggers.set(column, list); io.observe(column); }
    }

    single('.portrait-card', 'rise', 200);
    single('.portrait-image', 'media', 450);
    single('.intro-strip', 'rise', 0);

    /* ---------- Section headings ---------- */
    single('.section-heading', 'rise', 0);
    single('.section-lead', 'rise', 100);

    /* ---------- Featured case studies ---------- */
    single('.case-visual .project-screenshot', 'media', 0);
    group('.case-copy', null, 80, 150);

    /* ---------- Other work ---------- */
    single('.other-work-heading', 'rise', 0);
    group('.project-list', null, 90, 0);
    single('.concept-card', 'rise', 0);

    /* ---------- Approach ---------- */
    single('.approach-layout > :first-child', 'rise', 0);
    group('.approach-steps', null, 110, 0);

    /* ---------- Tech stack ---------- */
    group('.stack-grid', null, 90, 0);
    single('.stack-footnote', 'rise', 0);

    /* ---------- About & contact ---------- */
    group('.about-layout', null, 120, 0);
    group('.contact-panel', null, 100, 0);

    countUp();
    progressBar();
    queueSweep();
  }

  /* Remove all motion classes from an element */
  function clean(el) {
    el.classList.remove('m-rise', 'm-media', 'm-in');
    el.style.removeProperty('--d');
  }

  /* Split a headline into words wrapped in masks, keeping it readable
     to screen readers and keeping <br> and inner <span>s intact */
  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', label);
    var index = 0;

    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            // Neutral element names (not <span>) so style.css rules such as
            // "h1 span { color: green }" do not recolour every word
            var outer = document.createElement('mw-word');
            outer.className = 'mw';
            outer.setAttribute('aria-hidden', 'true');
            var inner = document.createElement('mw-char');
            inner.className = 'mw-i';
            inner.style.setProperty('--i', index++);
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
  }

  /* Hero numbers (4, 5, 3) count up from 0 */
  function countUp() {
    document.querySelectorAll('.hero-proof strong').forEach(function (el) {
      var text = el.textContent.trim();
      if (!/^\d+$/.test(text)) return;
      var target = parseInt(text, 10);
      var duration = 900;
      var start = null;
      el.textContent = '0';

      setTimeout(function () {
        requestAnimationFrame(function tick(now) {
          if (start === null) start = now;
          var t = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(tick);
        });
      }, 600);
    });
  }

  /* Scroll progress bar at the top of the page */
  function progressBar() {
    var bar = document.createElement('div');
    bar.className = 'm-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var waiting = false;
    function update() {
      var root = document.documentElement;
      var max = root.scrollHeight - root.clientHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      waiting = false;
    }
    window.addEventListener('scroll', function () {
      if (!waiting) { waiting = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
