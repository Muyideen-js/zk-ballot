// Deterministic timeline: every visual is a pure function of time t (seconds),
// so the renderer can step frame by frame and the film is perfectly smooth.
(() => {
  const D = window.DATA;
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // ---------------------------------------------------------------- easings
  const EASE = {
    // damped spring: overshoots ~25% then settles
    spring: (p) => 1 - Math.exp(-6.5 * p) * Math.cos(15 * p),
    // bigger, slower wobble for stamps and pops
    pop: (p) => 1 - Math.exp(-5 * p) * Math.cos(19 * p),
    // gentle spring with a small overshoot
    soft: (p) => 1 - Math.exp(-8 * p) * Math.cos(9 * p),
    out: (p) => 1 - Math.pow(1 - p, 3),
    inout: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    lin: (p) => p,
  };

  // ----------------------------------------------------------------- tracks
  const DEF = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1, wdth: null, blur: 0 };
  const byEl = new Map();
  function T(target, start, dur, from, to, ease = "spring") {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) throw new Error(`no element ${target}`);
    if (!byEl.has(el)) byEl.set(el, []);
    byEl.get(el).push({ start, dur, from, to, ease: EASE[ease] });
    byEl.get(el).sort((a, b) => a.start - b.start);
  }
  const hooks = [];
  const onFrame = (fn) => hooks.push(fn);

  function applyEl(el, tracks, t) {
    const st = { ...DEF, ...tracks[0].from };
    for (const tr of tracks) {
      if (t < tr.start) break;
      const p = tr.dur <= 0 ? 1 : clamp((t - tr.start) / tr.dur);
      const e = p >= 1 ? 1 : tr.ease(p);
      for (const k of Object.keys(tr.to)) {
        const a = k in tr.from ? tr.from[k] : st[k];
        st[k] = lerp(a, tr.to[k], e);
      }
    }
    el.style.transform = `translate(${st.x}px, ${st.y}px) rotate(${st.r}deg) scale(${st.s * st.sx}, ${st.s * st.sy})`;
    el.style.opacity = clamp(st.o);
    if (st.wdth !== null) el.style.fontVariationSettings = `"wdth" ${clamp(st.wdth, 50, 100)}`;
    el.style.filter = st.blur > 0.05 ? `blur(${st.blur}px)` : "none";
  }

  // shared entrances
  const popIn = (sel, at, d = 0.9) => T(sel, at, d, { o: 0, s: 0.4 }, { o: 1, s: 1 }, "pop");
  const riseIn = (sel, at, d = 1.0, dy = 70) => T(sel, at, d, { o: 0, y: dy }, { o: 1, y: 0 }, "spring");
  const slideIn = (sel, at, d = 1.0, dx = -120) => T(sel, at, d, { o: 0, x: dx }, { o: 1, x: 0 }, "spring");
  const squash = (sel, at) => {
    // headline lands: width squashes wide then springs back
    T(sel, at, 1.3, { o: 0, y: 60, wdth: 55, sy: 1.25 }, { o: 1, y: 0, wdth: 100, sy: 1 }, "spring");
  };

