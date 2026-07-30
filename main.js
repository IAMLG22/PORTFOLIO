/* =============================================================
   Portafolio 2026 — main.js  (IIFE, classic script)
   Content is hardcoded in HTML; JS only enriches.
   ============================================================= */
(function () {
  "use strict";

  var $  = function (s, sc) { return (sc || document).querySelector(s); };
  var $$ = function (s, sc) { return Array.prototype.slice.call((sc || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---- Nav: solidify on scroll ---- */
  function initNav() {
    var nav = $("[data-nav]");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- Smooth anchor scroll (native, with nav offset) ---- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#" || id === "#top") {
        if (id === "#top") { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); }
        return;
      }
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---- Folder open on load ---- */
  function initFolder() {
    var folder = $("[data-folder]");
    if (!folder) return;
    // Open shortly after load for the "wow"; if JS/timers fail, CSS still opens via class fallback below.
    setTimeout(function () { folder.classList.add("is-open"); }, reduced ? 60 : 500);
    // toggle on click (playful)
    folder.addEventListener("click", function () { folder.classList.toggle("is-open"); });
    // Safety: ensure open by 3s no matter what
    setTimeout(function () { folder.classList.add("is-open"); }, 3000);
  }

  /* ---- Reveal on scroll ---- */
  function initReveals() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var group = el.parentElement ? $$(".reveal", el.parentElement).indexOf(el) : 0;
          el.style.transitionDelay = Math.min(group, 5) * 70 + "ms";
          el.classList.add("is-visible");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });

    // Mandatory safety net: reveal anything still hidden after 6s
    setTimeout(function () {
      $$(".reveal:not(.is-visible)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add("is-visible");
      });
    }, 6000);
  }

  /* ---- Count-up stats ---- */
  function initCountUp() {
    var nums = $$("[data-count-to]");
    if (!nums.length || !("IntersectionObserver" in window)) {
      nums.forEach(function (n) { n.textContent = n.getAttribute("data-count-to") + (n.getAttribute("data-suffix") || ""); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; io.unobserve(el);
        var to = parseInt(el.getAttribute("data-count-to"), 10) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        if (reduced) { el.textContent = to + suffix; return; }
        var start = null, dur = 1100;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(to * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.35 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---- 3D tilt on cards ---- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      var max = 6;
      function move(e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + (px * max) + "deg) rotateX(" + (-py * max) + "deg) translateY(-4px)";
      }
      function leave() { card.style.transform = ""; }
      card.addEventListener("mousemove", move);
      card.addEventListener("mouseout", function (e) { if (!card.contains(e.relatedTarget)) leave(); });
    });
  }

  /* ---- Magnetic buttons ---- */
  function initMagnetic() {
    if (!fineHover) return;
    $$("[data-magnetic]").forEach(function (btn) {
      var strength = 0.35;
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * strength;
        var y = (e.clientY - r.top - r.height / 2) * strength;
        btn.style.transform = "translate(" + x + "px," + y + "px)";
      });
      btn.addEventListener("mouseout", function (e) { if (!btn.contains(e.relatedTarget)) btn.style.transform = ""; });
    });
  }

  /* ---- Custom cursor ---- */
  function initCursor() {
    if (!fineHover) return;
    var cursor = $("[data-cursor-el]");
    if (!cursor) return;
    var dot = $(".cursor-dot", cursor);
    var ring = $(".cursor-ring", cursor);
    var mx = 0, my = 0, rx = 0, ry = 0, first = false;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      if (!first) {
        first = true; rx = mx; ry = my;
        ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        cursor.classList.add("is-ready");
      }
    });
    function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    $$('[data-cursor="view"]').forEach(function (el) {
      el.addEventListener("mouseover", function (ev) { if (!el.contains(ev.relatedTarget)) cursor.classList.add("is-view"); });
      el.addEventListener("mouseout", function (ev) { if (!el.contains(ev.relatedTarget)) cursor.classList.remove("is-view"); });
    });
  }

  /* ---- Boot ---- */
  function boot() {
    safe(initNav, "initNav");
    safe(initAnchors, "initAnchors");
    safe(initFolder, "initFolder");
    safe(initReveals, "initReveals");
    safe(initCountUp, "initCountUp");
    safe(initTilt, "initTilt");
    safe(initMagnetic, "initMagnetic");
    safe(initCursor, "initCursor");
    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
    }
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
