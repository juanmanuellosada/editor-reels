/* RF Centro Audiológico — "¿Sabías que escuchar bien es fundamental para el
   IOMA + CUD". Same engine as script.js: one paused GSAP
   timeline (`window.tl`), seeded decor, every frame a pure function of time. */

const DURATION = 24.5;
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const stage = $("#stage");
const NS = "http://www.w3.org/2000/svg";
const NAVY = "#1c3d73";

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function buildDecor() {
  const r = rng(57);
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
  const amps = [6, -12, 22, -38, 64, -82, 70, -52, 36, -22, 12, -6];
  let d = "M -20 100 L 560 100";
  amps.forEach((a, i) => { d += ` L ${578 + i * 20} ${100 - a}`; });
  d += ` L ${578 + amps.length * 20} 100 L 1100 100`;
  $("#wave-path").setAttribute("d", d);
}

function build() {
  buildDecor();
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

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
    const rest = $$(`${id} .card, ${id} .tile, ${id} .eyebrow, ${id} .badge, ${id} .rule, ${id} .heart-ic, ${id} .wa-pill, ${id} .logo-card`);
    if (rest.length) tl.to(rest, { y: -40, autoAlpha: 0, duration: 0.38, ease: "power2.in", stagger: 0.02 }, at + 0.04);
    tl.set(id, { visibility: "hidden" }, at + 0.62);
  };
  const wipe = (sel, at, duration = 0.85) => tl.fromTo(sel, { "--m": "0%" }, { "--m": "124%", duration, ease: "power2.inOut" }, at);
  const sweep = (at) => {
    tl.fromTo("#sweep", { y: 1920, opacity: 0 }, { y: -1100, duration: 0.95, ease: "power2.inOut" }, at);
    tl.to("#sweep", { opacity: 1, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 0.17);
  };
  const plate = (id, t) => {
    show(id, t);
    rule(`${id} .rule`, t);
    if ($(`${id} .badge`)) pop(`${id} .badge`, t + 0.1);
    lines(`${id} .title .li`, t + 0.2);
    fills(`${id} .title .hl`, t + 0.6);
  };
  const toWhite = (t) => { tl.to("#mark-color", { opacity: 0, duration: 0.4 }, t); tl.to("#mark-white", { opacity: 1, duration: 0.6 }, t + 0.3); };
  const toColor = (t) => { tl.to("#mark-white", { opacity: 0, duration: 0.4 }, t); tl.to("#mark-color", { opacity: 1, duration: 0.6 }, t + 0.35); };

  /* ambient */
  tl.fromTo("#bg", { scale: 1 }, { scale: 1.12, duration: DURATION, ease: "none" }, 0);
  $$(".blobs i").forEach((el, i) => {
    tl.fromTo(el, { x: 0, y: 0 }, { x: (i % 2 ? 1 : -1) * (40 + (i % 4) * 18), y: -70 - (i % 3) * 40, duration: DURATION, ease: "sine.inOut" }, 0);
  });
  tl.fromTo("#rings", { rotation: 0, scale: 0.96 }, { rotation: 34, scale: 1.04, duration: DURATION, ease: "none" }, 0);
  tl.fromTo("#rings circle:not(.d)", { opacity: 0 }, { opacity: (i) => (0.5 - i * 0.07).toFixed(2), duration: 1.2, stagger: 0.12, ease: "sine.out" }, 0.1);
  tl.to("#wave-path", { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 0.5);
  tl.fromTo("#wave", { x: 0 }, { x: -160, duration: DURATION, ease: "none" }, 0);

  /* 1. HOOK  0.2 – 3.5 */
  tl.to("#mark-color", { opacity: 1, duration: 0.7, ease: "sine.out" }, 0.15);
  show("#s1", 0.2);
  rule("#s1 .rule", 0.2);
  lines("#s1 .title:not(.t2) .li", 0.3);
  lines("#s1 .ioma .li", 0.5, { duration: 0.85 });
  fills("#s1 .ioma .hl", 0.8, 0.22);
  lines("#s1 .t2 .li", 1.05);
  fills("#s1 .t2 .hl", 1.55);
  tl.to("#s1 .ioma .li", { scale: 1.05, transformOrigin: "0% 50%", duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.3);
  exit("#s1", 3.5);

  /* 2. CUD (deep)  3.85 – 7.2 */
  wipe("#bg-deep", 3.55);
  toWhite(3.6);
  plate("#s2", 3.85);
  lines("#s2 .cud-note .li", 5.0);
  exit("#s2", 7.2);

  /* 3. FIRST STEPS  7.6 – 13.3 */
  wipe("#bg-light2", 7.25);
  toColor(7.3);
  plate("#s3", 7.6);
  rise("#s3 .card", 8.4, { y: 0, stagger: 0.6, duration: 0.55 });
  tl.from("#s3 .card", { x: -60, duration: 0.65, stagger: 0.6 }, 8.4);
  tl.fromTo("#s3 .ok", { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.45, stagger: 0.6, ease: "back.out(2.2)" }, 8.85);
  exit("#s3", 13.3);

  /* 4. DOUBTS  13.7 – 16.6 */
  sweep(13.25);
  plate("#s4", 13.7);
  rise("#s4 .card", 14.55, { y: 0 });
  tl.from("#s4 .card", { x: -50, duration: 0.6 }, 14.55);
  tl.to("#s4 .badge svg", { y: -6, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 15.1);
  exit("#s4", 16.6);

  /* 5. WHATSAPP (warm)  17.0 – 21.0 */
  wipe("#bg-warm", 16.6, 0.95);
  plate("#s5", 17.0);
  tl.fromTo("#s5 .wa-pill", { scale: 0.85, autoAlpha: 0, transformOrigin: "0% 50%" }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(1.6)" }, 17.65);
  rise("#s5 .card", 18.05, { y: 0, stagger: 0.35 });
  tl.from("#s5 .card", { x: -50, duration: 0.6, stagger: 0.35 }, 18.05);
  tl.to("#s5 .wa-pill", { scale: 1.05, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }, 19.3);
  exit("#s5", 21.0);
  tl.to("#mark-color", { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" }, 21.0);

  /* 6. CLOSING  21.35 – 24.5 */
  plate("#s6", 21.35);
  pop("#s6 .heart-ic", 21.85);
  lines("#s6 .body .li", 22.0);
  tl.fromTo("#s6 .logo-card", { y: 60, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: "expo.out" }, 22.3);
  tl.to("#s6 .heart-ic", { scale: 1.12, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 23.1);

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
