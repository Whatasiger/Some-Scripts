// ==UserScript==
// @name         Aspie Quiz · 中文阅读版
// @description  为 RDOS 中文问卷重排阅读版面、测试入口与参考资料。
// @version      1.2.0
// @match        https://www.rdos.net/china/*
// @match        https://rdos.net/china/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  // Inject styles early to avoid a flash of the unstyled page
  const style = document.createElement('style');
  style.textContent = `
/* ---------- Tokens ---------- */
:root {
  --paper: #f2f1eb; --ink: #1f2b2c; --muted: #5d6c69; --faint: #87948f;
  --line: rgba(31,43,44,.12); --pine: #1d5a50; --pine-hover: #256a5e; --on-pine: #fff;
  --pine-soft: rgba(29,90,80,.12); --mint: #bce9cd; --warn: #a0461a; --focus: #b5651d;
  --surface: #fff;
  --glass: rgba(255,255,255,.5); --glass-strong: rgba(255,255,255,.66);
  --glass-lite: rgba(255,255,255,.4); --glass-faint: rgba(255,255,255,.22);
  --glass-edge: rgba(255,255,255,.75);
  --glass-shadow: 0 10px 40px -12px rgba(22,52,46,.18), inset 0 1px 0 rgba(255,255,255,.7);
  --glass-shadow-soft: 0 4px 18px -8px rgba(22,52,46,.12), inset 0 1px 0 rgba(255,255,255,.6);
  --blur: blur(20px) saturate(1.5);
  --blob-a: #b9e3cd; --blob-b: #f0d9bb; --blob-c: #c7dced; --blob-d: #d9ecd8;

  --ease-out: cubic-bezier(.22,1,.36,1);          /* quint out */
  --ease-in-out: cubic-bezier(.65,0,.35,1);       /* cubic in-out */
  --ease-back: cubic-bezier(.34,1.56,.64,1);      /* overshoot fallback */
  --spring: var(--ease-back);
  --spring-soft: var(--ease-out);
  background: var(--paper); color: var(--ink);
}
@supports (transition-timing-function: linear(0, 1)) {
  :root {
    --spring: linear(0, 0.075, 0.258, 0.493, 0.731, 0.937, 1.092, 1.189, 1.23, 1.227, 1.193, 1.141, 1.085, 1.033, 0.992, 0.963, 0.949, 0.946, 0.951, 0.962, 0.975, 0.988, 0.998, 1.006, 1.011, 1.013, 1.012, 1.01, 1.007, 1.004, 1.001, 0.999, 0.998, 0.997, 1);
    --spring-soft: linear(0, 0.075, 0.246, 0.451, 0.647, 0.812, 0.935, 1.017, 1.063, 1.082, 1.082, 1.07, 1.054, 1.037, 1.022, 1.01, 1.001, 0.996, 0.994, 0.993, 0.994, 0.995, 0.996, 0.998, 0.999, 1, 1);
  }
}
/* Dark palette only on pages this script recognises, so unknown pages keep their colours. */
@media (prefers-color-scheme: dark) {
  :root.aq {
    --paper: #111615; --ink: #e1e7e4; --muted: #a0aeaa; --faint: #74827e;
    --line: rgba(255,255,255,.09); --pine: #7fc6ae; --pine-hover: #98d4c0; --on-pine: #0d1f1a;
    --pine-soft: rgba(127,198,174,.16); --warn: #e9a070; --focus: #e2a560; --surface: #1c2422;
    --glass: rgba(28,36,34,.55); --glass-strong: rgba(24,31,29,.72);
    --glass-lite: rgba(34,44,41,.42); --glass-faint: rgba(34,44,41,.22);
    --glass-edge: rgba(255,255,255,.09);
    --glass-shadow: 0 12px 40px -12px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.06);
    --glass-shadow-soft: 0 4px 18px -8px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.05);
    --blob-a: #1d4a3f; --blob-b: #4a3a26; --blob-c: #1e3446; --blob-d: #23402f;
    color-scheme: dark;
  }
}

/* ---------- Ambient background: blurred colour fields drifting slowly ---------- */
:root.aq::before, :root.aq::after {
  content: ""; position: fixed; z-index: -1; pointer-events: none; will-change: transform;
}
:root.aq::before {
  inset: -25vmax;
  background:
    radial-gradient(28vmax 24vmax at 34% 30%, var(--blob-a), transparent 70%),
    radial-gradient(26vmax 22vmax at 68% 42%, var(--blob-b), transparent 70%),
    radial-gradient(30vmax 26vmax at 44% 70%, var(--blob-c), transparent 70%);
  filter: blur(30px); opacity: .85;
  animation: aq-drift-a 46s var(--ease-in-out) infinite alternate;
}
:root.aq::after {
  inset: -30vmax;
  background: radial-gradient(22vmax 20vmax at 58% 56%, var(--blob-d), transparent 70%);
  filter: blur(40px); opacity: .8;
  animation: aq-drift-b 33s var(--ease-in-out) infinite alternate;
}
@keyframes aq-drift-a {
  0%   { transform: translate3d(0,0,0) rotate(0deg) scale(1); }
  50%  { transform: translate3d(4vw,-3vh,0) rotate(8deg) scale(1.08); }
  100% { transform: translate3d(-3vw,4vh,0) rotate(-6deg) scale(1.02); }
}
@keyframes aq-drift-b {
  0%   { transform: translate3d(0,0,0) scale(1); }
  100% { transform: translate3d(-8vw,-6vh,0) scale(1.2); }
}

/* ---------- Base ---------- */
body {
  box-sizing: border-box; max-width: 860px; margin: 0 auto !important;
  padding: clamp(20px,5vw,64px) clamp(16px,4vw,40px) 120px;
  background: var(--paper) !important; color: var(--ink);
  font: 16px/1.8 "Segoe UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif;
  overflow-wrap: anywhere;
}
.aq body { background: transparent !important; }
font { font-family: inherit !important; }
body img { max-width: 100%; height: auto; }
a { color: var(--pine); text-underline-offset: .2em; transition: color .3s var(--ease-out); }
a:hover { text-decoration-thickness: 2px; }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
input,select,textarea,button { font: inherit; accent-color: var(--pine); max-width: 100%; box-sizing: border-box; }
input:is([type=text],[type=number],[type=password],[type=email]),select,textarea {
  border-radius: 10px; padding: .5em .75em; border: 1px solid var(--line);
  background: var(--glass-strong); color: var(--ink);
  transition: border-color .4s var(--ease-out), box-shadow .5s var(--ease-out);
}
select:hover { border-color: var(--faint); }
select:focus { border-color: var(--pine); box-shadow: 0 0 0 4px var(--pine-soft); outline: none; }
input:is([type=submit],[type=button]),button {
  background: var(--pine); color: var(--on-pine); font-weight: 650; padding: .75em 2.4em;
  border: 1px solid var(--pine); border-radius: 12px; cursor: pointer;
  box-shadow: 0 6px 20px -8px color-mix(in srgb, var(--pine) 70%, transparent);
  transition: translate .5s var(--spring-soft), scale .45s var(--spring), box-shadow .5s var(--ease-out), background .3s var(--ease-out);
}
input:is([type=submit],[type=button]):hover,button:hover {
  background: var(--pine-hover); translate: 0 -2px;
  box-shadow: 0 12px 28px -10px color-mix(in srgb, var(--pine) 80%, transparent);
}
input:is([type=submit],[type=button]):active,button:active { scale: .96; translate: 0; transition-duration: .12s; }
table { max-width: 100%; border-spacing: 2px; }
td,th { padding: .35em; }
h1,h2,h3 { line-height: 1.3; }
h2 { font-size: 1.35rem; letter-spacing: .02em; margin: 1.6em 0 .7em; }

.aq-glass, .aq-card {
  background: var(--glass); border: 1px solid var(--glass-edge); border-radius: 18px;
  -webkit-backdrop-filter: var(--blur); backdrop-filter: var(--blur);
  box-shadow: var(--glass-shadow);
}
.aq-card { padding: clamp(20px,4vw,36px); margin: 0; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .aq-card, .aq-progress { background: var(--surface); }
}
/* Neutralise the original inline colours and sizes inside rebuilt areas. */
.aq-card :is(b,span,font) { font: inherit !important; color: inherit !important; }

/* Entrance for page sections: staggered rise with a soft spring. */
.aq-enter { animation: aq-rise .9s var(--spring-soft) both; animation-delay: var(--d, 0s); }
@keyframes aq-rise {
  from { opacity: 0; translate: 0 22px; scale: .985; }
  to   { opacity: 1; translate: 0 0; scale: 1; }
}

/* ---------- Header: big on the home page, compact elsewhere ---------- */
.aq-hero {
  position: relative; isolation: isolate; overflow: hidden; padding: clamp(30px,6vw,64px);
  margin: 0; color: white; border-radius: 22px;
  background: linear-gradient(135deg, rgba(20,62,55,.94), rgba(26,76,66,.82));
  border: 1px solid rgba(255,255,255,.14);
  -webkit-backdrop-filter: var(--blur); backdrop-filter: var(--blur);
  box-shadow: 0 24px 60px -24px rgba(16,48,42,.55), inset 0 1px 0 rgba(255,255,255,.15);
}
.aq-hero::after {
  content: ""; position: absolute; z-index: -1; inset: -10% -10% -10% 35%;
  background: repeating-radial-gradient(ellipse at 108% 125%, transparent 0 13px, #85b9a947 14px 15px, transparent 16px 24px);
  transform-origin: 100% 100%;
  animation: aq-ripple 18s var(--ease-in-out) infinite alternate;
}
.aq-hero::before {
  content: ""; position: absolute; z-index: -1; width: 46%; aspect-ratio: 1; left: -12%; top: -40%;
  background: radial-gradient(circle, rgba(188,233,205,.22), transparent 65%);
  animation: aq-glow 14s var(--ease-in-out) infinite alternate;
}
@keyframes aq-ripple { from { transform: scale(1) rotate(0deg); } to { transform: scale(1.12) rotate(-4deg); } }
@keyframes aq-glow { from { transform: translate(0,0) scale(1); } to { transform: translate(30%,40%) scale(1.3); } }
.aq-hero h1 { font: 500 clamp(48px,8vw,84px)/1.1 Georgia,serif; letter-spacing: -.055em; margin: .32em 0 .12em; }
.aq-hero .aq-version { color: var(--mint) !important; font: 600 14px/1.5 system-ui !important; }
.aq-version br { display: none; }
.aq-language {
  position: absolute; right: 18px; top: 14px; color: white; font-size: 14px;
  padding: 2px 12px; border-radius: 999px; text-decoration: none;
  background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2);
  transition: background .4s var(--ease-out), translate .5s var(--spring);
}
.aq-language:hover { background: rgba(255,255,255,.2); translate: 0 -1px; }
.aq-bar { display: flex; align-items: baseline; gap: 12px; margin: 0 0 24px; padding: 0 4px; }
.aq-brand { font: 500 28px/1.2 Georgia,serif; letter-spacing: -.03em; color: var(--ink); }
.aq-bar .aq-version {
  color: var(--muted); font-size: 13px; padding: 0 10px; border-radius: 999px;
  background: var(--glass-lite); border: 1px solid var(--glass-edge);
}

/* ---------- Home ---------- */
.aq-intro b, .aq-intro span { font: inherit !important; color: var(--ink) !important; }
.aq-intro + br, form:has(.aq-hero) font > br:has(+ span) { display: none; }
.aq-references {
  font: 16px/1.7 "Segoe UI","Microsoft YaHei",sans-serif; color: var(--ink);
  padding: 4px 24px 8px; margin-top: 1.4em;
}
.aq-references h2 { margin: .9em 0 .4em; }
.aq-references details + details { border-top: 1px solid var(--line); }
.aq-references summary {
  cursor: pointer; padding: .9em .2em; font-weight: 650; list-style: none;
  display: flex; align-items: center; gap: .8em; border-radius: 8px;
  transition: color .3s var(--ease-out);
}
.aq-references summary::-webkit-details-marker { display: none; }
.aq-references summary::before {
  content: ""; width: .45em; height: .45em; flex: none; margin-left: .2em;
  border-right: 2px solid var(--pine); border-bottom: 2px solid var(--pine);
  rotate: -45deg; transition: rotate .6s var(--spring);
}
.aq-references details[open] summary::before { rotate: 45deg; }
.aq-references summary:hover { color: var(--pine); }
/* Animated expand where the browser supports it. */
:root { interpolate-size: allow-keywords; }
.aq-references details::details-content {
  block-size: 0; overflow: hidden; opacity: 0;
  transition: block-size .6s var(--ease-out), opacity .5s var(--ease-out), content-visibility .6s allow-discrete;
}
.aq-references details[open]::details-content { block-size: auto; opacity: 1; }
.aq-entries { margin: 0 0 16px; }
.aq-entries > div {
  padding: 12px 16px; border-left: 2px solid color-mix(in srgb, var(--pine) 35%, transparent);
  border-radius: 0 10px 10px 0; font-size: .95rem;
}
.aq-entries > div + div { margin-top: 4px; }
.aq-entries > div:nth-child(odd) { background: var(--glass-lite); }

/* ---------- Info page ---------- */
.aq-info { max-width: 620px; }
.aq-info h2 { margin-top: 0; }
.aq-lead { color: var(--muted); margin: -.3em 0 1.6em; }
.aq-group { border: 0; padding: 0; margin: 0 0 28px; min-width: 0; }
.aq-group legend { font-weight: 650; padding: 0; margin-bottom: .2em; }
.aq-group .aq-hint { color: var(--muted); font-size: .92rem; margin: 0 0 .6em; }
.aq-field { display: grid; gap: 6px; padding: 12px 0; border-top: 1px solid var(--line); }
.aq-field label { line-height: 1.5; }
.aq-field select { width: min(100%, 320px); min-height: 44px; cursor: pointer; }
.aq-req { color: var(--warn); margin-left: 3px; }
.aq-error { color: var(--warn); font-size: .9rem; margin: 0; }
.aq-error:not([hidden]) { animation: aq-fade-down .5s var(--spring-soft) both; }
.aq-field.is-invalid select { border-color: var(--warn); box-shadow: 0 0 0 4px color-mix(in srgb, var(--warn) 18%, transparent); }
.aq-field.is-shake select { animation: aq-shake .6s var(--ease-out); }
@keyframes aq-shake {
  0%,100% { translate: 0; } 15% { translate: -7px; } 30% { translate: 6px; }
  45% { translate: -4px; } 60% { translate: 3px; } 75% { translate: -1px; }
}
@keyframes aq-fade-down { from { opacity: 0; translate: 0 -6px; } to { opacity: 1; translate: 0 0; } }
.aq-actions { padding-top: 8px; }

/* ---------- Quiz page ---------- */
.aq-page-quiz body { max-width: 760px; }
.aq-progress {
  position: sticky; top: 12px; z-index: 5; display: flex; align-items: center; gap: 14px;
  margin: 0 0 24px; padding: 12px 18px; border-radius: 16px;
  background: var(--glass-strong); border: 1px solid var(--glass-edge);
  -webkit-backdrop-filter: var(--blur); backdrop-filter: var(--blur);
  box-shadow: var(--glass-shadow); font-size: 14px; color: var(--muted);
}
.aq-track { position: relative; flex: 1; height: 6px; border-radius: 6px; background: var(--line); overflow: hidden; }
.aq-track > i {
  position: relative; display: block; height: 100%; width: 0; border-radius: inherit; overflow: hidden;
  background: linear-gradient(90deg, color-mix(in srgb, var(--pine) 70%, var(--mint)), var(--pine));
  transition: width 1s var(--spring-soft);
}
.aq-track > i::after {
  content: ""; position: absolute; inset: 0; translate: -100% 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
  animation: aq-sheen 3.6s var(--ease-in-out) infinite;
}
@keyframes aq-sheen { 0%, 35% { translate: -100% 0; } 100% { translate: 100% 0; } }
.aq-count { display: inline-block; font-variant-numeric: tabular-nums; white-space: nowrap; }
.aq-link {
  background: none !important; border: 0 !important; box-shadow: none !important; padding: 2px 4px !important;
  color: var(--pine) !important; font-weight: 600; font-size: 14px; white-space: nowrap;
  text-decoration: underline; text-underline-offset: .2em;
}
.aq-link:hover { translate: 0 1px !important; }
.aq-link[hidden] { display: none; }
.aq-notice { margin-bottom: 8px; }
.aq-notice p { margin: 0; }
.aq-notice p + p { margin-top: .6em; color: var(--muted); }
.aq-notice strong { font-weight: 650; }
.aq-sep {
  display: flex; align-items: center; gap: 12px; margin: 34px 4px 14px;
  color: var(--faint); font-size: 13px; letter-spacing: .1em; font-variant-numeric: tabular-nums;
}
.aq-sep::before, .aq-sep::after { content: ""; flex: 1; border-top: 1px solid var(--line); }
.aq-sep::before { flex: 0 0 18px; }
.aq-list { margin-top: 20px; }
.aq-q {
  scroll-margin: 96px 0 30vh; padding: 18px 22px 20px; margin: 0 0 12px; border-radius: 18px;
  background: var(--glass-lite); border: 1px solid var(--glass-edge); box-shadow: var(--glass-shadow-soft);
  transition: background .6s var(--ease-out), box-shadow .6s var(--ease-out);
}
.aq-q.is-done { background: var(--glass-faint); box-shadow: none; }
/* Questions rise in as they scroll into view (only when the script enabled it). */
.aq-anim .aq-q:not(.is-in) { opacity: 0; translate: 0 26px; scale: .97; }
.aq-anim .aq-q {
  transition: opacity .8s var(--ease-out), translate 1s var(--spring-soft), scale 1s var(--spring-soft),
    background .6s var(--ease-out), box-shadow .6s var(--ease-out);
  transition-delay: var(--d, 0s), var(--d, 0s), var(--d, 0s), 0s, 0s;
}
.aq-q.is-landed { animation: aq-landed 1.4s var(--ease-out); }
@keyframes aq-landed {
  0%   { box-shadow: 0 0 0 0 color-mix(in srgb, var(--pine) 45%, transparent); }
  100% { box-shadow: 0 0 0 14px transparent; }
}
.aq-qtext { display: flex; gap: 12px; margin: 0 0 12px; font-size: 17px; line-height: 1.7; transition: color .6s var(--ease-out); }
.aq-num {
  flex: none; min-width: 2.2em; color: var(--faint); font-size: 14px; line-height: 1.7rem;
  font-variant-numeric: tabular-nums; text-align: right;
}
.aq-q.is-done .aq-qtext { color: var(--muted); }
.aq-opts {
  position: relative; isolation: isolate; display: grid; grid-template-columns: repeat(3, 1fr) .8fr; gap: 8px;
  padding-left: calc(2.2em * 14 / 17 + 12px); max-width: 600px;
}
/* The glider is one shared highlight per question that springs to the chosen option. */
.aq-glider {
  position: absolute; left: 0; top: 0; z-index: -1; pointer-events: none;
  width: var(--w, 0); height: var(--h, 0); translate: var(--x, 0) var(--y, 0);
  border-radius: 12px; background: var(--pine-soft); border: 1.5px solid var(--pine);
  box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--pine) 60%, transparent);
  opacity: 0; scale: .8;
  transition: translate .7s var(--spring), width .6s var(--spring), height .6s var(--spring),
    scale .6s var(--spring), opacity .3s var(--ease-out);
}
.aq-glider.is-on { opacity: 1; scale: 1; }
.aq-opt { position: relative; cursor: pointer; }
.aq-opt input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.aq-opt span {
  display: flex; align-items: center; justify-content: center; min-height: 44px; padding: 4px 8px;
  border: 1px solid var(--line); border-radius: 12px; background: var(--glass);
  font-size: 15px; line-height: 1.3; text-align: center; color: var(--ink);
  transition: background .4s var(--ease-out), border-color .4s var(--ease-out), color .4s var(--ease-out),
    scale .55s var(--spring), translate .55s var(--spring-soft);
}
.aq-opt:hover span { border-color: var(--faint); translate: 0 -1px; }
.aq-opt:active span { scale: .93; translate: 0; transition-duration: .12s; }
.aq-q.is-done .aq-opt input:checked + span { background: transparent; border-color: transparent; color: var(--pine); font-weight: 650; }
.aq-opt input:focus-visible + span { outline: 3px solid var(--focus); outline-offset: 2px; }
.aq-opt-unsure { margin-left: 6px; }
.aq-opt-unsure span { border-style: dashed; color: var(--muted); font-size: 14px; }
.aq-submit {
  margin-top: 40px; padding: 24px 26px; border-radius: 18px;
  background: var(--glass); border: 1px solid var(--glass-edge);
  -webkit-backdrop-filter: var(--blur); backdrop-filter: var(--blur); box-shadow: var(--glass-shadow);
}
.aq-submit p { margin: 0 0 14px; color: var(--muted); }
.aq-submit.is-ready input[type=submit i] { animation: aq-breathe 2.8s var(--ease-in-out) infinite; }
@keyframes aq-breathe {
  0%, 100% { box-shadow: 0 6px 20px -8px color-mix(in srgb, var(--pine) 70%, transparent), 0 0 0 0 color-mix(in srgb, var(--pine) 35%, transparent); }
  50%      { box-shadow: 0 10px 28px -8px color-mix(in srgb, var(--pine) 80%, transparent), 0 0 0 10px transparent; }
}
.aq-page-quiz form > font > font > :is(p.MsoBodyText, br) { display: none; }

@media (max-width: 560px) {
  body { padding-inline: 14px; }
  td,th { padding: .18em; }
  .aq-hero { border-radius: 16px; }
  .aq-q { padding: 16px 12px; }
  .aq-opts { padding-left: 0; grid-template-columns: repeat(3, 1fr); }
  .aq-opt-unsure { margin: 0; grid-column: 1 / -1; }
  .aq-opt-unsure span { min-height: 38px; }
  .aq-qtext { font-size: 16px; }
  .aq-progress { top: 8px; padding: 10px 14px; gap: 10px; }
  .aq-references { padding-inline: 16px; }
}

/* Respect the system "reduce motion" setting: keep the glass, drop the movement. */
@media (prefers-reduced-motion: reduce) {
  .aq *, .aq *::before, .aq *::after, :root.aq::before, :root.aq::after {
    animation: none !important; transition-duration: .01ms !important; transition-delay: 0s !important;
  }
}

`;
  (document.head || document.documentElement).append(style);

  const run = () => {
// Rebuild the layout of the RDOS Chinese quiz. Original form controls are moved, never cloned,
// so everything the server expects is still submitted with the same names and values.
(() => {
  const form = document.querySelector('form');
  if (!form) return;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const clean = (text) => text.replace(/\s+/g, ' ').trim();

  const page = form.querySelector('input[name="accept"]') ? 'home'
    : form.querySelector('input[type="radio" i][name^="F"]') ? 'quiz'
    : form.querySelector('select[name="birthyear"]') ? 'info'
    : null;
  if (!page) return;
  document.documentElement.classList.add('aq', `aq-page-${page}`);

  // ---------- Header ----------
  const logo = form.querySelector('img[src$="Aspie-quiz.gif" i]');
  const head = logo?.closest('p');
  let header = head;
  if (head && page === 'home') {
    head.classList.add('aq-hero', 'aq-enter');
    logo.replaceWith(el('h1', null, 'Aspie Quiz'));
    head.querySelector('span')?.classList.add('aq-version');
  } else if (head) {
    // Compact header; the original paragraph only keeps its hidden inputs, which still submit.
    header = el('header', 'aq-bar aq-enter');
    header.append(el('span', 'aq-brand', 'Aspie Quiz'));
    const version = clean(head.querySelector('span')?.textContent ?? '');
    if (version) header.append(el('span', 'aq-version', version));
    head.before(header);
    head.hidden = true;
  }

  if (page === 'home') buildHome();
  if (page === 'info') buildInfo();
  if (page === 'quiz') buildQuiz();
  // Stagger the entrance of the top-level sections.
  document.querySelectorAll('.aq-enter').forEach((node, i) => node.style.setProperty('--d', `${i * 80}ms`));

  // ---------- Home ----------
  function buildHome() {
    const consent = form.querySelector('input[type="submit" i][name="accept"]');
    const intro = consent?.closest('p');
    if (!head || !intro || head === intro) return;

    const language = intro.querySelector('a:has(img[src$="uk.gif" i])');
    if (language) {
      language.textContent = 'English ↗';
      language.lang = 'en';
      language.classList.add('aq-language');
      head.append(language);
    }
    intro.classList.add('aq-intro', 'aq-card', 'aq-enter');
    intro.before(el('h2', 'aq-enter', '问卷说明'));
    // The original introduction uses pairs of line breaks instead of paragraphs.
    const copy = consent.parentElement;
    while (copy.firstChild && (copy.firstChild.nodeName === 'BR' ||
      (copy.firstChild.nodeType === Node.TEXT_NODE && !copy.firstChild.textContent.trim()))) {
      copy.firstChild.remove();
    }

    const headings = [...document.querySelectorAll('h3')];
    if (!headings.length) return;
    const references = el('section', 'aq-references aq-glass aq-enter');
    references.append(el('h2', null, '参考资料'));
    headings[0].before(references);
    for (const original of headings) {
      const details = el('details');
      details.append(el('summary', null, clean(original.textContent)));
      const entries = el('div', 'aq-entries');
      let entry = el('div');
      const flush = () => {
        if (entry.textContent.trim() || entry.children.length) entries.append(entry);
        entry = el('div');
      };
      while (original.nextSibling && original.nextSibling.nodeName !== 'H3') {
        const node = original.nextSibling;
        if (node.nodeName === 'BR') { node.remove(); flush(); } else entry.append(node);
      }
      flush();
      details.append(entries);
      references.append(details);
      original.remove();
    }
  }

  // ---------- Basic information ----------
  function buildInfo() {
    const first = form.querySelector('select');
    const host = first.parentElement;
    const box = first.closest('p');
    const fields = [];
    let label = '';
    let submit = null;
    for (const node of [...host.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE) label += node.textContent;
      else if (node.nodeType !== Node.ELEMENT_NODE) continue;
      else if (node.matches('select')) { fields.push({ label: clean(label), select: node, required: false }); label = ''; }
      else if (node.matches('span') && node.textContent.trim() === '*') { if (fields.length) fields.at(-1).required = true; }
      else if (node.matches('input[type="submit" i]')) submit = node;
    }
    if (!fields.length || !submit || !box) return;

    const card = el('section', 'aq-card aq-info aq-enter');
    card.append(el('h2', null, '开始之前'), el('p', 'aq-lead', '以下信息仅用于统计分析，带 * 的为必填项。'));
    const groups = [
      { legend: '基本信息', items: fields.filter((f) => f.required) },
      { legend: '是否有以下情况', hint: '没有的话保持「否」即可。', items: fields.filter((f) => !f.required) },
    ];
    for (const group of groups) {
      if (!group.items.length) continue;
      const set = el('fieldset', 'aq-group');
      set.append(el('legend', null, group.legend));
      if (group.hint) set.append(el('p', 'aq-hint', group.hint));
      for (const field of group.items) {
        const id = `aq-${field.select.name}`;
        field.select.id = id;
        const wrap = el('div', 'aq-field');
        const lab = el('label', null, field.label);
        lab.htmlFor = id;
        if (field.required) {
          lab.append(el('span', 'aq-req', '*'));
          field.select.setAttribute('aria-required', 'true');
          if (field.select.options[0]?.value === '0') field.select.options[0].textContent = '请选择';
          const error = el('p', 'aq-error', '请选择此项');
          error.id = `${id}-error`;
          error.hidden = true;
          field.error = error;
          field.wrap = wrap;
          wrap.append(lab, field.select, error);
        } else {
          wrap.append(lab, field.select);
        }
        set.append(wrap);
      }
      card.append(set);
    }
    const actions = el('div', 'aq-actions');
    actions.append(submit);
    card.append(actions);
    box.replaceWith(card);

    const required = fields.filter((f) => f.required);
    const mark = (field, invalid) => {
      field.wrap.classList.toggle('is-invalid', invalid);
      field.error.hidden = !invalid;
      if (invalid) field.select.setAttribute('aria-describedby', field.error.id);
      else field.select.removeAttribute('aria-describedby');
    };
    for (const field of required) field.select.addEventListener('change', () => mark(field, field.select.value === '0'));
    form.addEventListener('submit', (event) => {
      const missing = required.filter((f) => f.select.value === '0');
      required.forEach((f) => mark(f, missing.includes(f)));
      if (missing.length) {
        event.preventDefault();
        missing[0].select.focus();
        for (const f of missing) {
          f.wrap.classList.remove('is-shake');
          void f.wrap.offsetWidth; // restart the animation on repeated attempts
          f.wrap.classList.add('is-shake');
        }
      }
    });
  }

  // ---------- 119 questions ----------
  function buildQuiz() {
    const firstRadio = form.querySelector('input[type="radio" i][name^="F"]');
    const table = firstRadio.closest('table')?.parentElement?.closest('table');
    if (!table) return;
    const LABELS = { 1: '否 / 从不', 2: '偶尔', 3: '是 / 经常', 0: '不知道' };

    const list = el('div', 'aq-list');
    const questions = [];
    for (const row of table.rows) {
      const inputs = [...row.querySelectorAll('input[type="radio" i]')];
      if (inputs.length < 2 || row.cells.length < 3) continue;
      const number = clean(row.cells[0].textContent);
      const index = questions.length;
      if (index && index % 10 === 0) list.append(el('div', 'aq-sep', `${index + 1} – ${index + 10}`));

      const q = el('div', 'aq-q');
      q.id = `aq-q-${number}`;
      q.setAttribute('role', 'radiogroup');
      const text = el('p', 'aq-qtext');
      text.id = `${q.id}-text`;
      text.append(el('span', 'aq-num', number), el('span', null, clean(row.cells[1].textContent)));
      q.setAttribute('aria-labelledby', text.id);
      const opts = el('div', 'aq-opts');
      const glider = el('i', 'aq-glider');
      glider.setAttribute('aria-hidden', 'true');
      opts.append(glider);
      // Show the scale first and "don't know" last; values are unchanged.
      const ordered = [...inputs].sort((a, b) => (a.value === '0') - (b.value === '0') || a.value - b.value);
      for (const input of ordered) {
        const label = el('label', input.value === '0' ? 'aq-opt aq-opt-unsure' : 'aq-opt');
        label.append(input, el('span', null, LABELS[input.value] ?? input.value));
        opts.append(label);
      }
      q.append(text, opts);
      list.append(q);
      questions.push({ q, name: inputs[0].name, inputs, first: ordered[0], glider });
    }
    if (!questions.length) return;
    table.replaceWith(list);

    // Notice above the list.
    const notice = form.querySelector('input[name="started"]')?.previousElementSibling;
    if (notice?.matches('p')) {
      const parts = notice.innerText.split(/\n\s*\n/).map(clean).filter(Boolean);
      const card = el('section', 'aq-card aq-notice aq-enter');
      for (const part of parts) {
        const p = el('p');
        const m = part.match(/^(声明[:：])(.*)$/);
        if (m) p.append(el('strong', null, m[1]), m[2]); else p.textContent = part;
        card.append(p);
      }
      notice.replaceWith(card);
      card.before(el('h2', 'aq-enter', `共 ${questions.length} 题`));
    }

    // Sticky progress.
    const progress = el('div', 'aq-progress aq-enter');
    const track = el('div', 'aq-track');
    const bar = el('i');
    track.append(bar);
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(questions.length));
    track.setAttribute('aria-label', '答题进度');
    const count = el('span', 'aq-count');
    const next = el('button', 'aq-link', '下一道未答 ↓');
    next.type = 'button';
    progress.append(track, count, next);
    (header ?? form.firstElementChild).after(progress);

    // Submit area.
    const submit = form.querySelector('input[type="submit" i]');
    const submitArea = el('div', 'aq-submit');
    const remaining = el('p');
    remaining.setAttribute('aria-live', 'polite');
    submit.closest('p')?.replaceWith(submitArea);
    submitArea.append(remaining, submit);

    // "?" is pre-checked by the server, so a question counts as answered once it is touched
    // or once it holds any other value (e.g. restored by the browser after going back).
    const touched = new Set();
    const isDone = (item) => touched.has(item.name) || item.inputs.some((i) => i.checked && i.value !== '0');
    const firstOpen = () => questions.find((item) => !isDone(item));
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Move the question's shared highlight onto its checked option.
    const glide = (item, instant = false) => {
      const g = item.glider;
      const checked = item.inputs.find((i) => i.checked);
      if (!checked || !isDone(item)) { g.classList.remove('is-on'); return; }
      const label = checked.parentElement;
      const appear = instant || !g.classList.contains('is-on');
      if (appear) g.style.transition = 'none'; // jump into place, then only scale/fade in
      g.style.setProperty('--x', `${label.offsetLeft}px`);
      g.style.setProperty('--y', `${label.offsetTop}px`);
      g.style.setProperty('--w', `${label.offsetWidth}px`);
      g.style.setProperty('--h', `${label.offsetHeight}px`);
      if (appear) {
        if (instant) g.classList.add('is-on');
        void g.offsetWidth;
        g.style.transition = '';
        g.classList.add('is-on');
      }
    };

    let lastDone = -1;
    const update = () => {
      let done = 0;
      for (const item of questions) {
        const d = isDone(item);
        item.q.classList.toggle('is-done', d);
        done += d;
      }
      const left = questions.length - done;
      bar.style.width = `${(done / questions.length) * 100}%`;
      track.setAttribute('aria-valuenow', String(done));
      count.textContent = `已答 ${done} / ${questions.length}`;
      if (lastDone >= 0 && done !== lastDone && !calm()) {
        count.animate([{ scale: 1 }, { scale: 1.16 }, { scale: 1 }],
          { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      }
      lastDone = done;
      next.hidden = !left;
      submitArea.classList.toggle('is-ready', !left);
      remaining.textContent = left
        ? `还有 ${left} 题未作答，提交时会按「不知道」计入。`
        : `全部 ${questions.length} 题已作答，可以提交了。`;
    };

    // Eased scroll (quart in-out) instead of the browser's fixed smooth scroll.
    const scrollToY = (target, duration) => new Promise((resolve) => {
      const start = scrollY;
      const distance = target - start;
      if (calm() || Math.abs(distance) < 2) { scrollTo(0, target); resolve(); return; }
      const t0 = performance.now();
      const ease = (t) => (t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
      const step = (now) => {
        const t = Math.min(1, (now - t0) / duration);
        scrollTo(0, start + distance * ease(t));
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    const reveal = async (item) => {
      const box = item.q.getBoundingClientRect();
      const target = scrollY + box.top - Math.max(80, (innerHeight - box.height) / 2);
      const distance = Math.abs(target - scrollY);
      item.q.classList.add('is-in');
      await scrollToY(Math.max(0, target), Math.min(1400, 500 + distance * .35));
      item.first.focus({ preventScroll: true });
      item.q.classList.remove('is-landed');
      void item.q.offsetWidth;
      item.q.classList.add('is-landed');
    };

    const byName = new Map(questions.map((item) => [item.name, item]));
    const mark = (event) => {
      const input = event.target;
      if (!input.matches?.('input[type="radio" i][name^="F"]')) return;
      touched.add(input.name);
      update();
      const item = byName.get(input.name);
      if (item) glide(item);
    };
    form.addEventListener('click', mark);
    form.addEventListener('change', mark);
    next.addEventListener('click', () => { const item = firstOpen(); if (item) reveal(item); });
    window.addEventListener('pageshow', () => { update(); questions.forEach((item) => glide(item, true)); });
    let resizeFrame = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => questions.forEach((item) => glide(item, true)));
    });

    // Questions rise in as they enter the viewport; a batch arriving together is staggered.
    if (!calm() && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('aq-anim');
      const observer = new IntersectionObserver((entries) => {
        let n = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.style.setProperty('--d', `${Math.min(n++, 6) * 70}ms`);
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }, { rootMargin: '0px 0px -6% 0px' });
      questions.forEach((item) => observer.observe(item.q));
      // Drop the stagger delay once a question is in, so later colour changes are immediate.
      list.addEventListener('transitionend', (event) => {
        if (event.target.classList?.contains('aq-q') && event.propertyName === 'opacity') event.target.style.removeProperty('--d');
      });
    }

    // Guard against losing 119 answers to an accidental close or back navigation.
    let submitting = false;
    form.addEventListener('submit', () => { submitting = true; });
    window.addEventListener('beforeunload', (event) => {
      if (!submitting && touched.size) event.preventDefault();
    });
    update();
  }
})();

  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();