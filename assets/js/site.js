// Progressive enhancement only: every section is readable without this file.
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme toggle: follows the system until the visitor picks one. */
  var themeBtn = document.querySelector(".theme");
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* Nav: border once scrolled, highlight the section in view. */
  var nav = document.querySelector(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  if ("IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && byId[e.target.id]) {
          links.forEach(function (a) { a.classList.remove("is-active"); });
          byId[e.target.id].classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });

    /* Reveal on scroll. */
    var reveals = document.querySelectorAll(".reveal");
    if (reduce) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Radio-style segmented controls with arrow-key support. */
  function segmented(group, onPick) {
    var btns = Array.prototype.slice.call(group.querySelectorAll("button"));
    function pick(b, focus) {
      btns.forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      if (focus) b.focus();
      onPick(b);
    }
    btns.forEach(function (b, i) {
      b.tabIndex = b.getAttribute("aria-checked") === "true" ? 0 : -1;
      b.addEventListener("click", function () { pick(b, false); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick(btns[(i + d + btns.length) % btns.length], true);
      });
    });
  }

  /* StreamForge rendition switcher. */
  var ladder = document.querySelector("[data-ladder]");
  if (ladder) {
    var img = ladder.querySelector("[data-ladder-img]");
    var tag = ladder.querySelector("[data-ladder-tag]");
    ["360p", "480p", "720p"].forEach(function (r) { var p = new Image(); p.src = "assets/img/ladder-" + r + ".webp"; });
    segmented(ladder.querySelector(".seg"), function (b) {
      var r = b.getAttribute("data-r"), br = b.getAttribute("data-b");
      img.src = "assets/img/ladder-" + r + ".webp";
      img.alt = "Zoomed crop of the " + r + " rendition at " + br;
      tag.textContent = r + " · " + br;
    });
  }

  /* StreamPulse screenshot tabs (WAI-ARIA tabs pattern). */
  document.querySelectorAll("[data-tabs]").forEach(function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ModelGuard chart: drawn from the published results table
     (github.com/RafatMomin/ModelGuard, README "Target model F1"). */
  var chart = document.querySelector("[data-chart]");
  if (chart) {
    var DATA = {
      rf: { name: "Random Forest", clean: 0.880, pois: [0.792, 0.659, 0.513, 0.296, 0.101], rec: [0.862, 0.824, 0.664, 0.277, 0.066] },
      lr: { name: "Logistic Regression", clean: 0.724, pois: [0.686, 0.686, 0.679, 0.663, 0.613], rec: [0.716, 0.660, 0.565, 0.268, 0.070] }
    };
    var RATES = [1, 3, 5, 10, 20];
    var W = 640, H = 300, X0 = 44, X1 = 624, Y0 = 262, Y1 = 18;
    var NS = "http://www.w3.org/2000/svg";
    var xs = RATES.map(function (_, i) { return X0 + i * (X1 - X0) / (RATES.length - 1); });
    function y(v) { return Y0 - v * (Y0 - Y1); }
    function el(name, attrs, parent) {
      var n = document.createElementNS(NS, name);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    }
    function d(vals) { return vals.map(function (v, i) { return (i ? "L" : "M") + xs[i].toFixed(1) + "," + y(v).toFixed(1); }).join(" "); }

    var svg = el("svg", { viewBox: "0 0 " + W + " " + (H + 22), role: "img" });
    var title = el("title", {}, svg);
    var zones = el("g", {}, svg);
    var good = el("rect", { "class": "zone-good", y: Y1, height: Y0 - Y1 }, zones);
    var bad = el("rect", { "class": "zone-bad", y: Y1, height: Y0 - Y1 }, zones);
    var goodL = el("text", { "class": "zone-label", y: Y1 + 16, fill: "var(--accent)" }, zones);
    goodL.textContent = "FILTERING HELPS";
    var badL = el("text", { "class": "zone-label", y: Y1 + 16, "text-anchor": "end", x: X1 - 10, fill: "var(--bad)" }, zones);
    badL.textContent = "FILTERING BACKFIRES";
    var grid = el("g", { "class": "grid" }, svg);
    [0, 0.25, 0.5, 0.75, 1].forEach(function (g) {
      el("line", { x1: X0, x2: X1, y1: y(g), y2: y(g) }, grid);
      el("text", { x: X0 - 10, y: y(g) + 4, "text-anchor": "end" }, grid).textContent = g.toFixed(2);
    });
    var xl = el("g", { "class": "xl" }, svg);
    RATES.forEach(function (r, i) { el("text", { x: xs[i], y: Y0 + 22, "text-anchor": "middle" }, xl).textContent = r + "%"; });
    var clean = el("line", { "class": "clean", x1: X0, x2: X1 }, svg);
    var pPath = el("path", { "class": "s-pois" }, svg);
    var rPath = el("path", { "class": "s-rec" }, svg);
    var pPts = RATES.map(function () { return el("circle", { "class": "pt pois", r: 4.5 }, svg); });
    var rPts = RATES.map(function () { return el("circle", { "class": "pt rec", r: 4.5 }, svg); });
    var guides = [];
    var hits = el("g", {}, svg);
    var readout = chart.querySelector("[data-chart-readout]");
    var model = "rf";

    function describe(i) {
      var m = DATA[model], p = m.pois[i], r = m.rec[i], delta = r - p;
      readout.innerHTML = "<b>" + RATES[i] + "% flipped</b> · poisoned " + p.toFixed(3) + " → retrained " + r.toFixed(3) +
        " (" + (delta >= 0 ? "+" : "") + delta.toFixed(3) + ") · clean " + m.clean.toFixed(3);
    }
    function idle() {
      readout.textContent = "Hover or focus a poisoning rate to compare. " + DATA[model].name + " clean baseline: " + DATA[model].clean.toFixed(3) + ".";
    }

    RATES.forEach(function (r, i) {
      var half = (X1 - X0) / (RATES.length - 1) / 2;
      var hit = el("rect", { "class": "hit", x: xs[i] - half, y: Y1, width: half * 2, height: Y0 - Y1, tabindex: 0, "aria-label": r + " percent flipped" }, hits);
      var g = el("line", { "class": "guide", x1: xs[i], x2: xs[i], y1: Y1, y2: Y0 }, hits);
      guides.push(g);
      function on() { guides.forEach(function (x) { x.classList.remove("on"); }); g.classList.add("on"); describe(i); }
      function off() { g.classList.remove("on"); idle(); }
      hit.addEventListener("mouseenter", on);
      hit.addEventListener("focus", on);
      hit.addEventListener("mouseleave", off);
      hit.addEventListener("blur", off);
    });

    function render() {
      var m = DATA[model];
      title.textContent = m.name + " fraud-class F1 versus poisoning rate. Clean " + m.clean + ". Poisoned " + m.pois.join(", ") + ". Retrained after filtering " + m.rec.join(", ") + ".";
      // Crossover: midpoint after the last rate where filtering still improved F1.
      var last = -1;
      m.rec.forEach(function (v, i) { if (v > m.pois[i]) last = i; });
      var split = last < 0 ? X0 : last >= RATES.length - 1 ? X1 : (xs[last] + xs[last + 1]) / 2;
      good.setAttribute("x", X0); good.setAttribute("width", split - X0);
      bad.setAttribute("x", split); bad.setAttribute("width", X1 - split);
      goodL.setAttribute("x", X0 + 10);
      goodL.style.display = split - X0 > 120 ? "" : "none";
      clean.setAttribute("y1", y(m.clean)); clean.setAttribute("y2", y(m.clean));
      pPath.setAttribute("d", d(m.pois)); rPath.setAttribute("d", d(m.rec));
      m.pois.forEach(function (v, i) { pPts[i].setAttribute("cx", xs[i]); pPts[i].setAttribute("cy", y(v)); });
      m.rec.forEach(function (v, i) { rPts[i].setAttribute("cx", xs[i]); rPts[i].setAttribute("cy", y(v)); });
      idle();
    }

    var plot = chart.querySelector("[data-chart-plot]");
    plot.innerHTML = "";
    plot.appendChild(svg);
    render();
    segmented(chart.querySelector(".seg"), function (b) { model = b.getAttribute("data-m"); render(); });
  }
})();
