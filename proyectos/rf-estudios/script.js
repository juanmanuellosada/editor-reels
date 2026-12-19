/* RF Centro Audiológico — "¿Necesitás hacerte un estudio auditivo?". One paused
   GSAP master timeline (`window.tl`); decor comes from a seeded PRNG, so every
   frame is a pure function of its time and render.mjs can seek it frame by frame. */

const DURATION = 28.5;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const stage = $("#stage");
const NS = "http://www.w3.org/2000/svg";
const NAVY = "#1c3d73";

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function buildDecor() {
  const r = rng(23);
  const blobs = $("#blobs");
  for (let i = 0; i < 14; i++) {
    const d = 260 + r() * 520;
    const el = document.createElement("i");
    const warm = i % 5 === 0;
    const c = warm ? "rgba(214, 90, 100, 0.10)" : i % 2 ? "rgba(255, 255, 255, 0.45)" : "rgba(150, 185, 225, 0.22)";
    Object.assign(el.style, {
      width: d + "px", height: d + "px", left: r() * 1200 - 100 + "px", top: r() * 2040 - 60 + "px",
      background: `radial-gradient(circle, ${c} 0%, transparent 68%)`,
    });
    blobs.appendChild(el);
  }
  const rings = $("#rings");
  for (let k = 0; k < 5; k++) {
    const rad = 170 + k * 120;
    const c = document.createElementNS(NS, "circle");
    Object.entries({ cx: 650, cy: 650, r: rad }).forEach(([a, v]) => c.setAttribute(a, v));
    rings.appendChild(c);
    const ang = r() * Math.PI * 2;
    const dot = document.createElementNS(NS, "circle");
    Object.entries({ cx: 650 + rad * Math.cos(ang), cy: 650 + rad * Math.sin(ang), r: 7, class: "d", opacity: 0.8 }).forEach(([a, v]) => dot.setAttribute(a, v));
    rings.appendChild(dot);
  }
  // A hearing-test style trace, echoing the wave in the logo.
  const amps = [6, -12, 22, -38, 64, -82, 70, -52, 36, -22, 12, -6];
  let d = "M -20 100 L 560 100";
  amps.forEach((a, i) => { d += ` L ${578 + i * 20} ${100 - a}`; });
  d += ` L ${578 + amps.length * 20} 100 L 1100 100`;
  $("#wave-path").setAttribute("d", d);
}

function build() {
  buildDecor();
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

  /* ---------- helpers ---------- */
  const show = (id, at) => tl.set(id, { visibility: "visible" }, at);
  const lines = (sel, at, { stagger = 0.11, duration = 0.75 } = {}) =>
    tl.fromTo(sel, { yPercent: 112 }, { yPercent: 0, duration, stagger, ease: "power4.out" }, at);
  const fills = (sel, at, stagger = 0.16) =>
    $$(sel).forEach((el, i) => {
      const to = el.classList.contains("inv") ? NAVY : "#ffffff";
      tl.to(el, { backgroundSize: "100% 100%", color: to, duration: 0.55, ease: "power3.inOut" }, at + i * stagger);
    });
  const rule = (sel, at) => tl.fromTo(sel, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.inOut" }, at);
  const rise = (sel, at, { y = 34, stagger = 0.12, duration = 0.6 } = {}) =>
    tl.fromTo(sel, { y, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration, stagger }, at);
  const pop = (sel, at) => tl.fromTo(sel, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "back.out(1.7)" }, at);
  const exit = (id, at) => {
    tl.to(`${id} .li`, { yPercent: -115, duration: 0.42, ease: "power3.in", stagger: 0.025 }, at);
    const rest = $$(`${id} .card, ${id} .badge, ${id} .rule, ${id} .heart-ic, ${id} .wa-pill, ${id} .logo-card`);
    if (rest.length) tl.to(rest, { y: -40, autoAlpha: 0, duration: 0.38, ease: "power2.in", stagger: 0.02 }, at + 0.04);
    tl.set(id, { visibility: "hidden" }, at + 0.62);
  };
  const wipe = (sel, at, duration = 0.85) => tl.fromTo(sel, { "--m": "0%" }, { "--m": "124%", duration, ease: "power2.inOut" }, at);
  const sweep = (at) => {
    tl.fromTo("#sweep", { y: 1920, opacity: 0 }, { y: -1100, duration: 0.95, ease: "power2.inOut" }, at);
    tl.to("#sweep", { opacity: 1, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 0.17);
  };
  // Standard plate entrance: rule, badge, title lines, highlight fills.
  const plate = (id, t) => {
    show(id, t);
    rule(`${id} .rule`, t);
    if ($(`${id} .badge`)) pop(`${id} .badge`, t + 0.1);
    lines(`${id} .title .li`, t + 0.2);
    fills(`${id} .title .hl`, t + 0.6);
  };

  /* ---------- ambient (whole piece) ---------- */
  tl.fromTo("#bg", { scale: 1 }, { scale: 1.12, duration: DURATION, ease: "none" }, 0);
  $$(".blobs i").forEach((el, i) => {
    tl.fromTo(el, { x: 0, y: 0 }, { x: (i % 2 ? 1 : -1) * (40 + (i % 4) * 18), y: -70 - (i % 3) * 40, duration: DURATION, ease: "sine.inOut" }, 0);
  });
  tl.fromTo("#rings", { rotation: 0, scale: 0.96 }, { rotation: 30, scale: 1.04, duration: DURATION, ease: "none" }, 0);
  tl.fromTo("#rings circle:not(.d)", { opacity: 0 }, { opacity: (i) => (0.5 - i * 0.07).toFixed(2), duration: 1.2, stagger: 0.12, ease: "sine.out" }, 0.1);
  tl.to("#wave-path", { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 0.5);
  tl.fromTo("#wave", { x: 0 }, { x: -150, duration: DURATION, ease: "none" }, 0);

  /* 1. HOOK  0 – 3.0 */
  tl.to("#mark-color", { opacity: 1, duration: 0.7, ease: "sine.out" }, 0.15);
  plate("#s1", 0.2);
  exit("#s1", 2.75);

  /* 2. WE'RE WITH YOU  3.1 – 5.5 (deep blue) */
  wipe("#bg-deep", 2.85);
  tl.to("#mark-color", { opacity: 0, duration: 0.4 }, 2.9);
  tl.to("#mark-white", { opacity: 1, duration: 0.6 }, 3.2);
  plate("#s2", 3.15);
  exit("#s2", 5.5);

  /* 3. IOMA + CUD  5.9 – 8.55 */
  wipe("#bg-light2", 5.55);
  tl.to("#mark-white", { opacity: 0, duration: 0.4 }, 5.6);
  tl.to("#mark-color", { opacity: 1, duration: 0.6 }, 5.95);
  plate("#s3", 5.9);
  lines("#s3 .ioma .li", 6.55, { duration: 0.85 });
  fills("#s3 .ioma .hl", 6.85, 0.25);
  pop("#s3 .heart-ic", 7.35);
  tl.to("#s3 .heart-ic", { scale: 1.1, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 7.95);
  exit("#s3", 8.55);

  /* 4. PRIVATE  8.9 – 10.8 */
  sweep(8.45);
  plate("#s4", 8.9);
  exit("#s4", 10.8);

  /* 5. OTHER INSURANCE  11.15 – 13.9 */
  sweep(10.7);
  plate("#s5", 11.15);
  rise("#s5 .card", 11.9, { y: 0 });
  tl.from("#s5 .card", { x: -50, duration: 0.6 }, 11.9);
  tl.to("#s5 .c-ic", { rotation: -12, duration: 0.12, yoyo: true, repeat: 5, ease: "sine.inOut" }, 12.6);
  exit("#s5", 13.9);

  /* 6. STUDIES  14.25 – 18.6 */
  sweep(13.8);
  show("#s6", 14.25);
  rule("#s6 .rule", 14.25);
  rise("#s6 .card", 14.35, { y: 0, stagger: 0.32, duration: 0.55 });
  tl.from("#s6 .card", { x: -60, duration: 0.65, stagger: 0.32 }, 14.35);
  lines("#s6 .more .li", 16.2);
  exit("#s6", 18.6);

  /* 7. LOCATION  18.95 – 22.0 */
  sweep(18.5);
  plate("#s7", 18.95);
  rise("#s7 .card", 19.75, { y: 0 });
  tl.from("#s7 .card", { x: -50, duration: 0.6 }, 19.75);
  rise("#s7 .addr > *", 19.95, { y: 16, stagger: 0.14, duration: 0.5 });
  tl.to("#s7 .badge svg", { y: -8, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 20.4);
  exit("#s7", 22.0);

  /* 8. WHATSAPP  22.35 – 25.15 (warm) */
  wipe("#bg-warm", 21.95, 0.95);
  plate("#s8", 22.35);
  tl.fromTo("#s8 .wa-pill", { scale: 0.85, autoAlpha: 0, transformOrigin: "0% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(1.6)" }, 23.1);
  tl.to("#s8 .wa-pill", { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }, 24.1);
  exit("#s8", 25.15);
  tl.to("#mark-color", { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }, 25.15);

  /* 9. CLOSING  25.5 – 28.5 */
  plate("#s9", 25.5);
  pop("#s9 .heart-ic", 26.0);
  lines("#s9 .body .li", 26.15);
  tl.fromTo("#s9 .logo-card", { y: 60, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: "expo.out" }, 26.45);
  tl.to("#s9 .heart-ic", { scale: 1.12, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 27.3);

  tl.set({}, {}, DURATION);
  return tl;
}

function fitStage() {
  const s = Math.min(window.innerWidth / 1080, window.innerHeight / 1920, 1);
  stage.style.transform = s < 1 ? `scale(${s})` : "";
}

window.addEventListener("load", () => {
  document.fonts.ready.then(() => {
    const tl = build();
    window.tl = tl;
    fitStage();
    window.addEventListener("resize", fitStage);
    const params = new URLSearchParams(location.search);
    if (params.has("render")) tl.seek(0, false);
    else if (params.has("t")) tl.seek(parseFloat(params.get("t")) || 0, false);
    else tl.repeat(-1).play(0);
  });
});
