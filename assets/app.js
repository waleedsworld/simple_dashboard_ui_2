/* ============================================================
   Simple Dashboard UI 2 — app logic
   Vanilla JS. No frameworks, no chart libraries. Just canvas + DOM.
   Data is deterministic mock data seeded per range (demo dashboard).
   ============================================================ */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmtMoney = n => "$" + Math.round(n).toLocaleString("en-US");
  const fmtK = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(Math.round(n));
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---- deterministic PRNG so a range always looks the same ---- */
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* ---------------- Data model ---------------- */
  function buildSeries(days) {
    const rand = rng(days * 97 + 7);
    const cur = [], prev = [];
    let base = 1400 + days * 6;
    for (let i = 0; i < days; i++) {
      const wave = Math.sin(i / (days / 6)) * 260;
      const noise = (rand() - 0.5) * 340;
      const trend = i * (days > 40 ? 5 : 14);
      cur.push(Math.max(200, base + wave + noise + trend));
      prev.push(Math.max(200, base * 0.82 + Math.sin(i / (days / 5)) * 210 + (rand() - 0.5) * 300 + i * 3));
    }
    return { cur, prev };
  }

  function kpis(days) {
    const { cur, prev } = state.series;
    const rev = cur.reduce((a, b) => a + b, 0);
    const revPrev = prev.reduce((a, b) => a + b, 0);
    const rand = rng(days * 31 + 3);
    const mk = (v, p) => ({ v, delta: ((v - p) / p) * 100 });
    return [
      { label: "Revenue", icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", value: fmtMoney(rev), ...mk(rev, revPrev), spark: cur },
      { label: "Active users", icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
        value: fmtK(2600 + days * 34 + rand() * 400), ...mk(2600 + days * 34, 2600 + days * 26), spark: cur.map(x => x * .7 + 400 * rand()) },
      { label: "Conversion", icon: "M23 6l-9.5 9.5-5-5L1 18", value: (2.4 + days * 0.012).toFixed(2) + "%",
        ...mk(2.4 + days * 0.012, 2.4 + days * 0.014), spark: cur.map((x, i) => 40 + Math.sin(i) * 10 + i) },
      { label: "Avg. order", icon: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0",
        value: fmtMoney(58 + rand() * 22), ...mk(72, 68), spark: cur.map(x => x * .3 + 200 * rand()) },
    ];
  }

  const CHANNELS = [
    { name: "Organic search", key: "c1" },
    { name: "Direct", key: "c2" },
    { name: "Referral", key: "c3" },
    { name: "Social", key: "c4" },
  ];
  function channelData(days) {
    const rand = rng(days * 13 + 5);
    const raw = CHANNELS.map(() => 0.5 + rand());
    const sum = raw.reduce((a, b) => a + b, 0);
    const total = 8000 + days * 260;
    return CHANNELS.map((c, i) => ({ ...c, value: Math.round(total * raw[i] / sum) }));
  }

  const FIRST = ["Aisha", "Noah", "Mira", "Leo", "Sana", "Ivan", "Priya", "Jonas", "Zara", "Omar", "Elle", "Kai"];
  const LAST = ["Khan", "Bauer", "Osei", "Rossi", "Meyer", "Silva", "Dubois", "Novak", "Reed", "Haddad"];
  const AVCOL = ["#6ea8ff", "#f5a35b", "#b98bff", "#4ade80", "#fb7185", "#c6f24e"];
  function orders(days) {
    const rand = rng(days * 17 + 9);
    const statuses = [["paid", "Paid"], ["pending", "Pending"], ["paid", "Paid"], ["refunded", "Refunded"], ["paid", "Paid"]];
    return Array.from({ length: 6 }, (_, i) => {
      const f = FIRST[Math.floor(rand() * FIRST.length)], l = LAST[Math.floor(rand() * LAST.length)];
      const s = statuses[Math.floor(rand() * statuses.length)];
      return {
        id: "#" + (48210 - i * 37 - Math.floor(rand() * 9)),
        name: f + " " + l,
        initials: f[0] + l[0],
        color: AVCOL[Math.floor(rand() * AVCOL.length)],
        status: s[0], statusLabel: s[1],
        amount: Math.round(40 + rand() * 480),
      };
    });
  }

  const FEED = [
    { who: "Aisha K.", what: "closed a <b>$2,400</b> deal", t: "2m ago", c: "#6ea8ff" },
    { who: "System", what: "nightly backup completed", t: "26m ago", c: "#4ade80" },
    { who: "Leo R.", what: "left a note on <b>order #48173</b>", t: "1h ago", c: "#f5a35b" },
    { who: "Priya S.", what: "invited <b>3 teammates</b>", t: "3h ago", c: "#b98bff" },
    { who: "System", what: "traffic spike detected (+18%)", t: "5h ago", c: "#c6f24e" },
  ];

  /* ---------------- State ---------------- */
  const state = { range: 30, series: null };

  /* ---------------- Canvas helpers ---------------- */
  function fitCanvas(cv, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth || cv.parentElement.clientWidth;
    cv.width = w * dpr; cv.height = cssH * dpr;
    cv.style.height = cssH + "px";
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: cssH };
  }

  /* ---- Area chart with animated draw + hover tooltip ---- */
  let areaGeo = null;
  function drawArea(progress) {
    const cv = $("#areaChart");
    const { ctx, w, h } = fitCanvas(cv, 260);
    ctx.clearRect(0, 0, w, h);
    const { cur, prev } = state.series;
    const pad = { l: 8, r: 8, t: 16, b: 26 };
    const max = Math.max(...cur, ...prev) * 1.12;
    const min = Math.min(...cur, ...prev) * 0.85;
    const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
    const X = i => pad.l + (i / (cur.length - 1)) * plotW;
    const Y = v => pad.t + plotH - ((v - min) / (max - min)) * plotH;

    // gridlines
    const isDark = document.documentElement.getAttribute("data-theme") !== "light";
    ctx.strokeStyle = isDark ? "rgba(255,255,255,.06)" : "rgba(20,30,10,.07)"; ctx.lineWidth = 1;
    ctx.fillStyle = cssVar("--ink-3"); ctx.font = "11px 'IBM Plex Mono', monospace";
    for (let g = 0; g <= 3; g++) {
      const y = pad.t + (plotH / 3) * g;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    }

    const accent = cssVar("--accent");
    const line = (arr, color, fill, dashed) => {
      const n = Math.max(2, Math.floor(arr.length * progress));
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const x = X(i), y = Y(arr[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      if (fill) {
        const grad = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
        grad.addColorStop(0, color + "55"); grad.addColorStop(1, color + "05");
        ctx.save(); ctx.lineTo(X(n - 1), h - pad.b); ctx.lineTo(X(0), h - pad.b); ctx.closePath();
        ctx.fillStyle = grad; ctx.fill(); ctx.restore();
      }
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const x = X(i), y = Y(arr[i]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.setLineDash(dashed ? [4, 5] : []);
      ctx.strokeStyle = color; ctx.lineWidth = dashed ? 1.4 : 2.4; ctx.lineJoin = "round"; ctx.stroke();
      ctx.setLineDash([]);
    };
    line(prev, cssVar("--ink-3"), false, true);
    line(cur, accent, true, false);

    // end dot
    if (progress >= 1) {
      const lx = X(cur.length - 1), ly = Y(cur[cur.length - 1]);
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, 7); ctx.fillStyle = accent; ctx.fill();
      ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 7); ctx.strokeStyle = accent + "55"; ctx.lineWidth = 2; ctx.stroke();
    }
    areaGeo = { X, Y, cur, pad, w, h, plotW };
  }

  function areaHover(e) {
    if (!areaGeo) return;
    const cv = $("#areaChart"), tip = $("#areaTip");
    const rect = cv.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const i = Math.round(((x - areaGeo.pad.l) / areaGeo.plotW) * (areaGeo.cur.length - 1));
    if (i < 0 || i >= areaGeo.cur.length) return;
    const px = areaGeo.X(i), py = areaGeo.Y(areaGeo.cur[i]);
    tip.hidden = false;
    tip.style.left = px + "px"; tip.style.top = py + "px";
    tip.innerHTML = `Day ${i + 1} · <b>${fmtMoney(areaGeo.cur[i])}</b>`;
    // redraw marker
    drawArea(1);
    const cx = cv.getContext("2d");
    cx.beginPath(); cx.moveTo(px, areaGeo.pad.t); cx.lineTo(px, areaGeo.h - areaGeo.pad.b);
    cx.strokeStyle = cssVar("--ink-3"); cx.setLineDash([3, 4]); cx.lineWidth = 1; cx.stroke(); cx.setLineDash([]);
    cx.beginPath(); cx.arc(px, py, 5, 0, 7); cx.fillStyle = cssVar("--accent"); cx.fill();
    cx.beginPath(); cx.arc(px, py, 3, 0, 7); cx.fillStyle = cssVar("--bg"); cx.fill();
  }

  /* ---- Donut ---- */
  function drawDonut(progress) {
    const cv = $("#donut");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 180 * dpr; cv.height = 180 * dpr;
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const data = state.channels;
    const total = data.reduce((a, b) => a + b.value, 0);
    const cx = 90, cy = 90, r = 74, thick = 20;
    let start = -Math.PI / 2;
    ctx.clearRect(0, 0, 180, 180);
    data.forEach(d => {
      const frac = (d.value / total) * progress;
      const end = start + frac * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, start, end);
      ctx.strokeStyle = cssVar("--" + d.key); ctx.lineWidth = thick; ctx.lineCap = "round"; ctx.stroke();
      start = end + 0.06;
    });
    $("#donutTotal").textContent = fmtK(total);
  }

  /* ---- Sparkline in KPI card ---- */
  function sparkSVG(data, up) {
    const w = 130, h = 42, max = Math.max(...data), min = Math.min(...data);
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 6) - 3}`);
    const col = up ? "var(--up)" : "var(--down)";
    return `<svg class="stat__spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="sg${Math.random().toString(36).slice(2, 7)}" x1="0" x2="0" y1="0" y2="1">
      </linearGradient></defs>
      <polyline points="${pts.join(" ")}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
    </svg>`;
  }

  /* ---------------- Render ---------------- */
  function renderStats() {
    const items = kpis(state.range);
    $("#stats").innerHTML = items.map(k => {
      const up = k.delta >= 0;
      return `<div class="stat">
        <div class="stat__top">
          <span class="stat__label">${k.label}</span>
          <span class="stat__ic"><svg viewBox="0 0 24 24"><path d="${k.icon}"/></svg></span>
        </div>
        <div class="stat__value">${k.value}</div>
        <div class="stat__foot">
          <span class="delta ${up ? "up" : "down"}">${up ? "▲" : "▼"} ${Math.abs(k.delta).toFixed(1)}%</span>
          <span class="stat__since">vs. last period</span>
        </div>
        ${sparkSVG(k.spark, up)}
      </div>`;
    }).join("");
  }

  function renderRevenueMeta() {
    const { cur, prev } = state.series;
    const rev = cur.reduce((a, b) => a + b, 0), rp = prev.reduce((a, b) => a + b, 0);
    const d = ((rev - rp) / rp) * 100, up = d >= 0;
    $("#revTotal").textContent = fmtMoney(rev);
    const el = $("#revDelta");
    el.textContent = (up ? "+" : "") + d.toFixed(1) + "%";
    el.className = "delta " + (up ? "up" : "down");
  }

  function renderDonutLegend() {
    const total = state.channels.reduce((a, b) => a + b.value, 0);
    $("#donutLegend").innerHTML = state.channels.map(d => `
      <li><span class="swatch" style="background:var(--${d.key})"></span>
        <span class="lg-name">${d.name}</span>
        <span class="lg-val">${Math.round(d.value / total * 100)}%</span></li>`).join("");
  }

  function renderOrders() {
    $("#ordersBody").innerHTML = orders(state.range).map(o => `
      <tr>
        <td class="mono">${o.id}</td>
        <td><span class="cust"><span class="cust__av" style="background:${o.color}">${o.initials}</span>${o.name}</span></td>
        <td><span class="badge badge--${o.status}">${o.statusLabel}</span></td>
        <td class="amt">$${o.amount}</td>
      </tr>`).join("");
  }

  function renderFeed() {
    $("#feed").innerHTML = FEED.map(f => `
      <li>
        <span class="feed__av" style="background:${f.c}">${f.who === "System" ? "◆" : f.who.split(" ").map(x => x[0]).join("").slice(0, 2)}</span>
        <div><div class="feed__body"><b>${f.who}</b> ${f.what}</div><div class="feed__time">${f.t}</div></div>
      </li>`).join("");
  }

  /* ---- animate a numeric progress 0->1 ---- */
  function animate(fn, dur = 700) {
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      fn(ease(p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function rebuild(animateCharts = true) {
    state.series = buildSeries(state.range);
    state.channels = channelData(state.range);
    renderStats();
    renderRevenueMeta();
    renderDonutLegend();
    renderOrders();
    renderFeed();
    if (animateCharts) { animate(drawArea, 750); animate(drawDonut, 800); }
    else { drawArea(1); drawDonut(1); }
  }

  /* ---------------- Interactions ---------------- */
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function initTheme() {
    const saved = localStorage.getItem("sd2-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    else if (window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches)
      document.documentElement.setAttribute("data-theme", "light");
    $("#themeBtn").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("sd2-theme", next);
      $("meta[name=theme-color]").setAttribute("content", next === "dark" ? "#0e0f13" : "#f4f5f2");
      drawArea(1); drawDonut(1);
    });
  }

  function initNav() {
    const app = $("#app"), scrim = $("#scrim");
    const close = () => { app.classList.remove("nav-open"); scrim.hidden = true; };
    $("#menuBtn").addEventListener("click", () => { app.classList.add("nav-open"); scrim.hidden = false; });
    scrim.addEventListener("click", close);
    $$(".nav__item").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      $$(".nav__item").forEach(n => n.classList.remove("is-active"));
      a.classList.add("is-active");
      const view = a.dataset.view;
      $("#pageTitle").innerHTML = view === "Dashboard"
        ? `Good <span>${greet()}</span>, Waleed`
        : `${view}`;
      $("#pageSub").textContent = view === "Dashboard"
        ? "Here's what's moving across your workspace today."
        : `The ${view} area is a demo surface — the charts stay live so you can play.`;
      close();
    }));
  }

  function initRange() {
    $$(".range__btn").forEach(b => b.addEventListener("click", () => {
      $$(".range__btn").forEach(x => { x.classList.remove("is-active"); x.removeAttribute("aria-selected"); });
      b.classList.add("is-active"); b.setAttribute("aria-selected", "true");
      state.range = +b.dataset.range;
      rebuild(true);
    }));
  }

  function initMisc() {
    $$("[data-toast]").forEach(el => el.addEventListener("click", () => toast(el.dataset.toast)));
    // "/" focuses search
    document.addEventListener("keydown", e => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); $("#searchInput").focus(); }
      if (e.key === "Escape") $("#searchInput").blur();
    });
    // area chart hover
    const cv = $("#areaChart"), tip = $("#areaTip");
    cv.addEventListener("mousemove", areaHover);
    cv.addEventListener("touchmove", areaHover, { passive: true });
    cv.addEventListener("mouseleave", () => { tip.hidden = true; drawArea(1); });
    // resize
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { drawArea(1); drawDonut(1); }, 120); });
  }

  function greet() {
    const h = new Date().getHours();
    return h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    $("#greetTime").textContent = greet();
    initTheme();
    initNav();
    initRange();
    initMisc();
    rebuild(true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
