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

