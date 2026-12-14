/* Hand-drawn sketches for the CCAO-F study map.
   rough.js draws the pencil/marker lines; SVG turbulence filters turn
   plain shapes into watercolour washes. Every sketch is decorative
   (aria-hidden) or carries an aria-label in the HTML. */
(function () {
  "use strict";
  if (!window.rough) return; // page still reads fine without sketches

  const NS = "http://www.w3.org/2000/svg";
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const v = (name) => css.getPropertyValue("--" + name).trim();
  const INK = v("ink");
  const PAINT = (name) => v(name) || v("peach");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HAND = "'Shantell Sans', 'Comic Sans MS', sans-serif";

  /* ---------- helpers ---------- */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }

  // extra watercolour filters sized for small / medium drawings
  const defs = document.querySelector("#wc").parentNode;
  [["wc-md", 0.05, 10], ["wc-sm", 0.09, 4.5]].forEach(([id, freq, scale]) => {
    const f = el("filter", { id, x: "-25%", y: "-25%", width: "150%", height: "150%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: freq, numOctaves: 3, seed: 11, result: "n" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale, xChannelSelector: "R", yChannelSelector: "G", result: "w" }, f);
    el("feGaussianBlur", { in: "w", stdDeviation: scale > 6 ? 0.9 : 0.4 }, f);
  });

  // smooth irregular closed blob around an ellipse (Catmull-Rom → Bézier)
  function blobD(cx, cy, rx, ry, seed, pts = 9, wobble = 0.22) {
    const r = mulberry(seed);
    const p = [];
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2 + r() * 0.3;
      const k = 1 - wobble + r() * wobble * 2;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < pts; i++) {
      const p0 = p[(i - 1 + pts) % pts], p1 = p[i], p2 = p[(i + 1) % pts], p3 = p[(i + 2) % pts];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + "Z";
  }
  function wash(svg, d, color, filter = "wc", opacity = 0.75) {
    return el("path", { d, fill: color, opacity, filter: `url(#${filter})`, style: "mix-blend-mode:multiply" }, svg);
  }
  function blob(svg, cx, cy, rx, ry, color, seed, filter, opacity) {
    return wash(svg, blobD(cx, cy, rx, ry, seed), color, filter, opacity);
  }
  function text(svg, x, y, str, size, attrs = {}) {
    const t = el("text", Object.assign({ x, y, "font-size": size, fill: INK, "text-anchor": "middle", style: `font-family:${HAND};font-weight:650` }, attrs), svg);
    t.textContent = str;
    return t;
  }
  const ink = (o = {}) => Object.assign({ stroke: INK, strokeWidth: 1.8, roughness: 1.3, bowing: 1.2 }, o);

  /* ---------- registry: everything can be redrawn (resize / hover jitter) ---------- */
  const drawings = [];
  function register(svg, draw, opts = {}) {
    const d = { svg, draw, seed: 1 + Math.floor(Math.random() * 1000), fit: !!opts.fit, hover: opts.hover };
    d.render = (jitter = 0) => {
      clear(svg);
      if (d.fit) {
        const w = Math.max(10, svg.clientWidth), h = Math.max(10, svg.clientHeight);
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        d.w = w; d.h = h;
      }
      draw(rough.svg(svg), svg, d.seed + jitter, d);
    };
    drawings.push(d);
    d.render();
    if (!reduceMotion && opts.hover) boilOnHover(opts.hover, d);
    return d;
  }
  // a quick "boil" — redraw with fresh seeds, like a flip-book
  function boilOnHover(target, d) {
    let busy = false;
    target.addEventListener("mouseenter", () => {
      if (busy) return; busy = true;
      [1, 2, 3, 0].forEach((j, i) => setTimeout(() => { d.render(j * 7); if (i === 3) busy = false; }, i * 95));
    });
  }

  /* ---------- small icons (64 × 64 unless noted) ---------- */
  const icons = {
    bubble(rc, s, seed, c) {
      blob(s, 34, 28, 26, 20, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.path("M10 12 Q10 6 16 6 L50 6 Q56 6 56 12 L56 36 Q56 42 50 42 L28 42 L16 54 L18 42 L16 42 Q10 42 10 36 Z", ink({ seed })));
      s.appendChild(rc.path("M27 18 Q28 12 34 12 Q40 13 39 19 Q38 24 33 25 L33 29", ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.circle(33, 35, 3, ink({ seed, fill: INK, fillStyle: "solid" })));
    },
    clock(rc, s, seed, c) {
      blob(s, 32, 32, 26, 26, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.circle(32, 32, 48, ink({ seed })));
      s.appendChild(rc.line(32, 32, 32, 16, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.line(32, 32, 43, 38, ink({ seed, strokeWidth: 2.4 })));
      [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2; s.appendChild(rc.line(32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20, 32 + Math.cos(a) * 23, 32 + Math.sin(a) * 23, ink({ seed }))); });
    },
    gauge(rc, s, seed, c) {
      blob(s, 32, 36, 28, 20, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.arc(32, 44, 50, 50, Math.PI, Math.PI * 2, false, ink({ seed })));
      s.appendChild(rc.arc(32, 44, 50, 50, Math.PI * 1.72, Math.PI * 2, true, ink({ seed, fill: v("good"), fillStyle: "hachure", hachureGap: 3.5, stroke: "none" })));
      s.appendChild(rc.line(32, 44, 48, 26, ink({ seed, strokeWidth: 2.6 })));
      s.appendChild(rc.circle(32, 44, 6, ink({ seed, fill: INK, fillStyle: "solid" })));
    },
    tag(rc, s, seed, c) {
      blob(s, 32, 32, 24, 22, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.polygon([[30, 8], [56, 8], [56, 34], [30, 58], [6, 34]], ink({ seed })));
      s.appendChild(rc.circle(46, 18, 7, ink({ seed })));
      s.appendChild(rc.path("M27 27 Q22 30 27 34 Q33 37 29 41 M28 24 L28 44", ink({ seed, strokeWidth: 2 })));
    },
    calendar(rc, s, seed, c) {
      blob(s, 32, 36, 26, 22, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.rectangle(8, 14, 48, 42, ink({ seed })));
      s.appendChild(rc.rectangle(8, 14, 48, 10, ink({ seed, fill: INK, fillStyle: "hachure", hachureGap: 2.5 })));
      s.appendChild(rc.line(20, 8, 20, 18, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.line(44, 8, 44, 18, ink({ seed, strokeWidth: 2.4 })));
      text(s, 32, 50, "12", 18);
    },
    monitor(rc, s, seed, c) {
      blob(s, 32, 28, 28, 18, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.rectangle(6, 10, 52, 34, ink({ seed })));
      s.appendChild(rc.line(32, 44, 32, 52, ink({ seed })));
      s.appendChild(rc.line(20, 54, 44, 54, ink({ seed, strokeWidth: 2.2 })));
      s.appendChild(rc.circle(32, 26, 10, ink({ seed })));
      s.appendChild(rc.path("M22 40 Q32 30 42 40", ink({ seed })));
    },
    unlock(rc, s, seed, c) {
      blob(s, 32, 40, 24, 18, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.rectangle(12, 28, 40, 28, ink({ seed })));
      s.appendChild(rc.path("M20 28 L20 18 Q20 6 32 6 Q44 6 44 16", ink({ seed, strokeWidth: 2.2 })));
      s.appendChild(rc.circle(32, 40, 6, ink({ seed, fill: INK, fillStyle: "solid" })));
      s.appendChild(rc.line(32, 42, 32, 49, ink({ seed, strokeWidth: 2.2 })));
    },
    petal(rc, s, seed, c) { // 80 × 80
      blob(s, 40, 40, 32, 30, c, seed, "wc-sm", 0.85);
      const g = el("g", { transform: "rotate(-18 40 40)" }, s);
      g.appendChild(rc.path("M40 6 C64 22 64 58 40 74 C16 58 16 22 40 6 Z", ink({ seed, fill: c, fillStyle: "hachure", hachureGap: 4, fillWeight: 1.6 })));
      g.appendChild(rc.line(40, 12, 40, 70, ink({ seed, strokeWidth: 1.2 })));
    },
    dot(rc, s, seed, c) { // 40 × 40
      s.appendChild(rc.circle(20, 20, 30, ink({ seed, fill: c, fillStyle: "solid", strokeWidth: 1.5 })));
    },
    magnifier(rc, s, seed, c) { // 90 × 90
      blob(s, 45, 45, 38, 32, c, seed, "wc-md", 0.85);
      s.appendChild(rc.rectangle(14, 12, 40, 52, ink({ seed, fill: "white", fillStyle: "solid" })));
      [24, 32, 40, 48].forEach((y) => s.appendChild(rc.line(20, y, 46, y, ink({ seed, strokeWidth: 1.2 }))));
      s.appendChild(rc.circle(54, 50, 30, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.line(65, 61, 80, 78, ink({ seed, strokeWidth: 4 })));
    },
    layers(rc, s, seed, c) {
      blob(s, 45, 47, 38, 32, c, seed, "wc-md", 0.85);
      [62, 48, 34].forEach((y, i) => s.appendChild(rc.polygon([[45, y - 14], [78, y], [45, y + 14], [12, y]], ink({ seed: seed + i, fill: i === 2 ? "white" : c, fillStyle: i === 2 ? "solid" : "hachure", hachureGap: 4 }))));
      s.appendChild(rc.path("M38 34 L44 39 L54 28", ink({ seed, strokeWidth: 2.2 })));
    },
    shield(rc, s, seed, c) {
      blob(s, 45, 46, 36, 34, c, seed, "wc-md", 0.85);
      s.appendChild(rc.path("M45 10 L74 20 Q74 60 45 80 Q16 60 16 20 Z", ink({ seed, fill: "white", fillStyle: "solid" })));
      s.appendChild(rc.path("M32 44 L42 54 L60 34", ink({ seed, strokeWidth: 3, stroke: v("good") })));
    },
    doc(rc, s, seed, c) {
      blob(s, 32, 34, 28, 28, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.path("M14 6 L40 6 L52 18 L52 58 L14 58 Z", ink({ seed, fill: "white", fillStyle: "solid" })));
      s.appendChild(rc.path("M40 6 L40 18 L52 18", ink({ seed })));
      [26, 34, 42, 50].forEach((y, i) => s.appendChild(rc.line(20, y, i === 3 ? 36 : 46, y, ink({ seed, strokeWidth: 1.3 }))));
    },
    page(rc, s, seed, c) {
      blob(s, 32, 34, 28, 24, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.rectangle(6, 10, 52, 44, ink({ seed, fill: "white", fillStyle: "solid" })));
      s.appendChild(rc.line(6, 20, 58, 20, ink({ seed })));
      [12, 18, 24].forEach((x) => s.appendChild(rc.circle(x, 15, 3, ink({ seed, strokeWidth: 1 }))));
      s.appendChild(rc.rectangle(14, 28, 16, 18, ink({ seed, fill: c, fillStyle: "hachure", hachureGap: 3 })));
      [30, 38, 46].forEach((y) => s.appendChild(rc.line(36, y, 50, y, ink({ seed, strokeWidth: 1.2 }))));
    },
    play(rc, s, seed, c) {
      blob(s, 32, 32, 26, 26, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.circle(32, 32, 46, ink({ seed })));
      s.appendChild(rc.polygon([[26, 20], [46, 32], [26, 44]], ink({ seed, fill: INK, fillStyle: "hachure", hachureGap: 2.5 })));
    },
    calcheck(rc, s, seed, c) {
      icons.calendar(rc, s, seed, c);
      // replace the "12" with a tick: draw over a white patch
      const t = s.querySelector("text"); if (t) t.remove();
      s.appendChild(rc.path("M22 40 L29 47 L42 33", ink({ seed, strokeWidth: 3, stroke: v("good") })));
    },
    network(rc, s, seed, c) {
      blob(s, 32, 32, 28, 26, c, seed, "wc-sm", 0.9);
      const n = [[32, 14], [12, 48], [52, 48]];
      s.appendChild(rc.linearPath([n[0], n[1], n[2], n[0]], ink({ seed })));
      n.forEach((p) => s.appendChild(rc.circle(p[0], p[1], 15, ink({ seed, fill: "white", fillStyle: "solid" }))));
    },
    news(rc, s, seed, c) {
      blob(s, 32, 34, 28, 24, c, seed, "wc-sm", 0.9);
      s.appendChild(rc.rectangle(8, 10, 48, 44, ink({ seed, fill: "white", fillStyle: "solid" })));
      s.appendChild(rc.rectangle(14, 16, 36, 9, ink({ seed, fill: INK, fillStyle: "hachure", hachureGap: 2.5 })));
      [32, 39, 46].forEach((y) => { s.appendChild(rc.line(14, y, 30, y, ink({ seed, strokeWidth: 1.2 }))); s.appendChild(rc.line(34, y, 50, y, ink({ seed, strokeWidth: 1.2 }))); });
    },
    tick(rc, s, seed, c) { // 60 × 60
      blob(s, 30, 30, 25, 24, c, seed, "wc-sm", 0.95);
      s.appendChild(rc.path("M14 31 L25 43 L47 17", ink({ seed, strokeWidth: 3.6, stroke: v("good") })));
    },
    cross(rc, s, seed, c) {
      blob(s, 30, 30, 25, 24, c, seed, "wc-sm", 0.95);
      s.appendChild(rc.line(17, 17, 43, 43, ink({ seed, strokeWidth: 3.6, stroke: v("warn") })));
      s.appendChild(rc.line(43, 17, 17, 43, ink({ seed, strokeWidth: 3.6, stroke: v("warn") })));
    },
    bang(rc, s, seed) { // 48 × 48
      blob(s, 24, 27, 20, 18, PAINT("butter"), seed, "wc-sm", 1);
      s.appendChild(rc.polygon([[24, 5], [44, 41], [4, 41]], ink({ seed })));
      s.appendChild(rc.line(24, 17, 24, 29, ink({ seed, strokeWidth: 3 })));
      s.appendChild(rc.circle(24, 35, 3.5, ink({ seed, fill: INK, fillStyle: "solid" })));
    },
  };

  function paintOf(node) {
    const holder = node.closest("[data-paint]");
    return PAINT(node.dataset.paint || (holder && holder.dataset.paint) || "peach");
  }

  document.querySelectorAll("svg[data-icon]").forEach((s) => {
    const fn = icons[s.dataset.icon];
    if (!fn) return;
    const host = s.closest("li") || s.parentElement;
    register(s, (rc, svg, seed) => fn(rc, svg, seed, paintOf(s)), { hover: host });
  });

  /* ---------- painted highlight behind headline phrases ---------- */
  // drawn as a background image so the phrase can wrap across lines
  document.querySelectorAll(".wash").forEach((span, i) => {
    const color = PAINT((span.className.match(/wash-(\w+)/) || [])[1]);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60' preserveAspectRatio='none'>` +
      `<filter id='f' x='-10%' y='-30%' width='120%' height='160%'><feTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='${i + 3}'/>` +
      `<feDisplacementMap in='SourceGraphic' scale='7' xChannelSelector='R' yChannelSelector='G'/></filter>` +
      `<path d='${blobD(100, 32, 95, 22, 40 + i, 12, 0.1)}' fill='${color}' opacity='0.85' filter='url(#f)'/></svg>`;
    span.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  });

  /* ---------- sticky-note backgrounds ---------- */
  document.querySelectorAll("svg[data-fit='note']").forEach((s) => {
    const note = s.closest(".note");
    register(s, (rc, svg, seed, d) => {
      const { w, h } = d, c = paintOf(note);
      wash(svg, `M8,10 L${w - 6},6 L${w - 8},${h - 8} L6,${h - 6} Z`, c, "wc-md", 0.95);
      svg.appendChild(rc.rectangle(6, 6, w - 12, h - 12, ink({ seed, strokeWidth: 1.3, roughness: 1.6 })));
      // a strip of tape
      const g = el("g", { transform: `rotate(${(seed % 7) - 3} ${w / 2} 6)` }, svg);
      g.appendChild(rc.rectangle(w / 2 - 34, -4, 68, 20, { seed, fill: "rgba(255,255,255,.7)", fillStyle: "solid", stroke: INK, strokeWidth: 0.8, roughness: 1.4 }));
    }, { fit: true, hover: note });
  });

  /* ---------- the "start here" source card ---------- */
  document.querySelectorAll(".source-star").forEach((card) => {
    const s = el("svg", { class: "star-bg", "aria-hidden": "true" });
    card.prepend(s);
    register(s, (rc, svg, seed, d) => {
      const { w, h } = d;
      wash(svg, `M6,8 L${w - 4},4 L${w - 6},${h - 6} L4,${h - 4} Z`, PAINT("butter"), "wc-md", 0.7);
      svg.appendChild(rc.rectangle(4, 4, w - 8, h - 8, ink({ seed, strokeWidth: 1.6, roughness: 1.8 })));
    }, { fit: true });
  });

  /* ---------- study-trail markers ---------- */
  document.querySelectorAll("svg[data-fit='trail']").forEach((s) => {
    register(s, (rc, svg, seed, d) => {
      const { w, h } = d, cx = w / 2, r = Math.min(28, w / 2 - 3), cy = r + 14;
      blob(svg, cx, cy, r + 4, r + 2, PAINT(s.dataset.paint), seed, "wc-sm", 0.95);
      svg.appendChild(rc.circle(cx, cy, r * 2, ink({ seed, strokeWidth: 2 })));
      text(svg, cx, cy + 9, s.dataset.n, 26, { style: `font-family:${HAND};font-weight:780` });
      if (!s.dataset.last) {
        const pts = [[cx, cy + r + 6]];
        for (let y = cy + r + 26; y < h; y += 24) pts.push([cx + (pts.length % 2 ? 9 : -9), y]);
        pts.push([cx, h + 6]);
        const line = rc.curve(pts, ink({ seed, strokeWidth: 1.6, roughness: 0.9 }));
        line.querySelectorAll("path").forEach((p) => p.setAttribute("stroke-dasharray", "7 8"));
        svg.appendChild(line);
      }
    }, { fit: true });
  });

  /* ---------- big sketches ---------- */
  const big = {
    hero(rc, s, seed) {
      blob(s, 320, 270, 245, 150, PAINT("peach"), seed, "wc", 0.7);
      blob(s, 130, 110, 105, 85, PAINT("butter"), seed + 1, "wc", 0.85);
      blob(s, 490, 340, 110, 80, PAINT("rose"), seed + 2, "wc", 0.7);
      blob(s, 505, 120, 85, 62, PAINT("sage"), seed + 3, "wc", 0.7);
      // sun
      s.appendChild(rc.circle(118, 104, 78, ink({ seed, fill: PAINT("apricot"), fillStyle: "hachure", hachureGap: 5, fillWeight: 2.2 })));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, r1 = 50, r2 = i % 2 ? 66 : 74;
        s.appendChild(rc.line(118 + Math.cos(a) * r1, 104 + Math.sin(a) * r1, 118 + Math.cos(a) * r2, 104 + Math.sin(a) * r2, ink({ seed: seed + i, strokeWidth: 2 })));
      }
      // little hills
      s.appendChild(rc.path("M20 430 Q120 380 220 420 Q320 455 420 410 Q500 380 590 420", ink({ seed, strokeWidth: 1.6 })));
      // winding trail
      const pts = [[78, 392], [170, 372], [228, 316], [318, 330], [380, 268], [446, 238], [508, 172]];
      const trail = el("g", { class: "trail-line" }, s);
      const line = rc.curve(pts, ink({ seed, strokeWidth: 2.6, roughness: 1 }));
      line.querySelectorAll("path").forEach((p) => p.setAttribute("stroke-dasharray", "10 10"));
      trail.appendChild(line);
      const stops = [PAINT("butter"), PAINT("sage"), PAINT("lilac"), PAINT("apricot"), PAINT("rose")];
      const stopEls = [];
      [1, 2, 3, 4, 5].forEach((idx, i) => {
        const g = el("g", { class: "stop" }, s);
        g.appendChild(rc.circle(pts[idx][0], pts[idx][1], 20, ink({ seed: seed + i, fill: stops[i], fillStyle: "solid", strokeWidth: 1.6 })));
        stopEls.push(g);
      });
      // start
      const start = el("g", {}, s);
      start.appendChild(rc.circle(78, 392, 36, ink({ seed, fill: PAINT("sage"), fillStyle: "hachure", hachureGap: 4 })));
      text(start, 82, 440, "start", 22);
      // flag
      const flag = el("g", { class: "flag" }, s);
      flag.appendChild(rc.line(508, 172, 508, 70, ink({ seed, strokeWidth: 2.6 })));
      flag.appendChild(rc.polygon([[508, 72], [572, 90], [508, 110]], ink({ seed, fill: PAINT("rose"), fillStyle: "solid" })));
      flag.appendChild(rc.polygon([[508, 72], [572, 90], [508, 110]], ink({ seed: seed + 3, fill: v("link"), fillStyle: "hachure", hachureGap: 6, stroke: "none" })));
      text(s, 470, 208, "certified!", 24, { transform: "rotate(-8 470 208)" });
      // sparkles
      [[560, 46, 9], [585, 130, 7], [455, 70, 6]].forEach(([x, y, r], i) => {
        s.appendChild(rc.line(x - r, y, x + r, y, ink({ seed: seed + i, strokeWidth: 1.6 })));
        s.appendChild(rc.line(x, y - r, x, y + r, ink({ seed: seed + i, strokeWidth: 1.6 })));
      });
      return { trail, stopEls, flag };
    },
    bulb(rc, s, seed) { // 120
      blob(s, 60, 54, 50, 46, PAINT("butter"), seed, "wc-md", 0.95);
      s.appendChild(rc.path("M60 18 C82 18 92 34 90 50 C88 64 76 70 74 84 L46 84 C44 70 32 64 30 50 C28 34 38 18 60 18 Z", ink({ seed, fill: "white", fillStyle: "solid", strokeWidth: 2 })));
      s.appendChild(rc.rectangle(46, 86, 28, 16, ink({ seed, fill: INK, fillStyle: "hachure", hachureGap: 3 })));
      s.appendChild(rc.path("M50 60 L56 52 L60 62 L66 52 L70 60", ink({ seed, strokeWidth: 1.6 })));
      [[60, 4, 60, 12], [20, 18, 26, 24], [100, 18, 94, 24], [8, 50, 18, 50], [102, 50, 112, 50]].forEach((l, i) => s.appendChild(rc.line(...l, ink({ seed: seed + i, strokeWidth: 2 }))));
    },
    donut(rc, s, seed) { // 400
      const weights = [15, 20, 15, 18, 15, 17];
      const paints = ["peach", "apricot", "butter", "sage", "lilac", "rose"].map(PAINT);
      const angles = [-30, 55, -60, 20, 75, -15];
      let a0 = -Math.PI / 2;
      const slices = [];
      weights.forEach((w, i) => {
        const a1 = a0 + (w / 100) * Math.PI * 2;
        const mid = (a0 + a1) / 2;
        const g = el("g", { class: "slice", "data-i": i }, s);
        g.style.transition = "transform .45s cubic-bezier(.22,1,.36,1)";
        g.dataset.dx = (Math.cos(mid) * 12).toFixed(1);
        g.dataset.dy = (Math.sin(mid) * 12).toFixed(1);
        // watercolour base + hatching on top
        const R = 165, x1 = 200 + Math.cos(a0) * R, y1 = 200 + Math.sin(a0) * R, x2 = 200 + Math.cos(a1) * R, y2 = 200 + Math.sin(a1) * R;
        wash(g, `M200,200 L${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2} Z`, paints[i], "wc", 0.8);
        g.appendChild(rc.arc(200, 200, 330, 330, a0, a1, true, ink({ seed: seed + i, fill: paints[i], fillStyle: "hachure", hachureAngle: angles[i], hachureGap: 7, fillWeight: 2.4, strokeWidth: 1.6 })));
        text(g, 200 + Math.cos(mid) * 128, 200 + Math.sin(mid) * 128 + 8, w + "%", 24, { style: `font-family:${HAND};font-weight:780` });
        slices.push(g);
        a0 = a1;
      });
      s.appendChild(rc.circle(200, 200, 168, ink({ seed, fill: "white", fillStyle: "solid", strokeWidth: 1.6 })));
      return { slices };
    },
    sun(rc, s, seed) { // 520 × 360
      blob(s, 260, 200, 210, 130, PAINT("peach"), seed, "wc", 0.6);
      blob(s, 150, 120, 90, 70, PAINT("butter"), seed + 1, "wc", 0.8);
      blob(s, 390, 260, 100, 70, PAINT("rose"), seed + 2, "wc", 0.6);
      s.appendChild(rc.circle(260, 190, 130, ink({ seed, fill: PAINT("apricot"), fillStyle: "hachure", hachureGap: 5, fillWeight: 2.4, strokeWidth: 2.2 })));
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, r1 = 80, r2 = i % 2 ? 104 : 120;
        s.appendChild(rc.line(260 + Math.cos(a) * r1, 190 + Math.sin(a) * r1, 260 + Math.cos(a) * r2, 190 + Math.sin(a) * r2, ink({ seed: seed + i, strokeWidth: 2.2 })));
      }
      // a friendly face
      s.appendChild(rc.arc(238, 182, 18, 14, Math.PI, Math.PI * 2, false, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.arc(282, 182, 18, 14, Math.PI, Math.PI * 2, false, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.arc(260, 204, 46, 34, 0.15, Math.PI - 0.15, false, ink({ seed, strokeWidth: 2.4 })));
      s.appendChild(rc.circle(226, 206, 14, { seed, fill: PAINT("rose"), fillStyle: "solid", stroke: "none" }));
      s.appendChild(rc.circle(294, 206, 14, { seed, fill: PAINT("rose"), fillStyle: "solid", stroke: "none" }));
      // sparkles + confetti
      [[70, 70, 12], [455, 80, 10], [95, 290, 9], [440, 310, 12], [40, 190, 7], [490, 190, 8]].forEach(([x, y, r], i) => {
        s.appendChild(rc.line(x - r, y, x + r, y, ink({ seed: seed + i, strokeWidth: 2 })));
        s.appendChild(rc.line(x, y - r, x, y + r, ink({ seed: seed + i, strokeWidth: 2 })));
      });
      const conf = ["sage", "lilac", "butter", "peach", "rose", "apricot"].map(PAINT);
      const r = mulberry(seed);
      for (let i = 0; i < 18; i++) {
        const x = 30 + r() * 460, y = 20 + r() * 320;
        if (Math.hypot(x - 260, y - 190) < 135) continue;
        s.appendChild(rc.rectangle(x, y, 9, 5, { seed: seed + i, fill: conf[i % 6], fillStyle: "solid", stroke: INK, strokeWidth: 0.8, roughness: 1.6 }));
      }
    },
  };

  const heroParts = {};
  document.querySelectorAll("svg[data-sketch]").forEach((s) => {
    const fn = big[s.dataset.sketch];
    if (!fn) return;
    const hover = s.dataset.sketch === "bulb" ? s.closest(".insight") : s.dataset.sketch === "sun" ? s : null;
    register(s, (rc, svg, seed) => { heroParts[svg.dataset.sketch] = fn(rc, svg, seed) || {}; }, { hover });
  });

  /* ---------- donut ↔ legend linking ---------- */
  const legendItems = document.querySelectorAll(".legend li");
  function hot(i, on) {
    const part = heroParts.donut;
    if (!part || !part.slices[i]) return;
    const g = part.slices[i];
    g.style.transform = on && !reduceMotion ? `translate(${g.dataset.dx}px, ${g.dataset.dy}px)` : "";
    g.style.filter = on ? "saturate(1.35)" : "";
  }
  legendItems.forEach((li, i) => {
    li.addEventListener("mouseenter", () => hot(i, true));
    li.addEventListener("mouseleave", () => hot(i, false));
  });

  /* ---------- hero entrance: the trail draws itself, stops pop in ---------- */
  if (!reduceMotion && heroParts.hero) {
    const { trail, stopEls, flag } = heroParts.hero;
    trail.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1600, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards", delay: 250 });
    stopEls.forEach((g, i) => {
      g.style.transformBox = "fill-box"; g.style.transformOrigin = "center";
      g.animate([{ transform: "scale(0)" }, { transform: "scale(1.15)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards", delay: 450 + i * 210 });
    });
    flag.style.transformBox = "fill-box"; flag.style.transformOrigin = "bottom left";
    flag.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 600, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards", delay: 1550 });
  }

  /* ---------- gentle staggered entrances (content is visible without JS) ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const groups = ".notes > li, .petals > li, .legend > li, .lesson-list > li, .trail > li, .sources > li, .mocks > li, .heads > li";
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const i = Array.prototype.indexOf.call(e.target.parentNode.children, e.target);
        e.target.animate([{ translate: "0 26px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 750, easing: "cubic-bezier(.22,1,.36,1)", delay: Math.min(i, 6) * 70, fill: "backwards" });
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(groups).forEach((n) => {
      if (n.getBoundingClientRect().top > innerHeight) io.observe(n); // only things not yet seen
    });
  }

  /* ---------- keep fitted sketches crisp on resize ---------- */
  let lastW = innerWidth, t;
  addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (Math.abs(innerWidth - lastW) < 2) return;
      lastW = innerWidth;
      drawings.filter((d) => d.fit).forEach((d) => d.render());
    }, 160);
  });
  // fonts can change heights after first paint
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => drawings.filter((d) => d.fit).forEach((d) => d.render()));
})();
