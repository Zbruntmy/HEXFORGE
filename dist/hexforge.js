/* =====================================================================
   HEXFORGE v1.1.0  ·  engine (hexforge.js)
   Hex Effects & eXperience Framework Of Radiant Glowing Elements
   Draws the backdrop (grid, lights, live effects) and applies presets.

   Page setup (put this in <head>, after hexforge.css):
     <html lang="en" data-hf-preset="cobalt">
     optional on <html>:
       data-hf-presets="cobalt,light"   presets this page offers (default: all built in)
       data-hf-fx="off"                 static grid only, no live effects
       data-hf-quality="low"            1x drawing, 30 fps (slow laptops)
       data-hf-remember="off"           don't save the chosen preset
       data-hf-watermark                faint logo bottom right (see hexforge.css)
     optional page config, placed BEFORE this script:
       <script type="application/json" id="hf-config">
         {"presets":{"midnight":{"base":"cobalt","name":"Midnight","colors":{"accent":"#5B7CFA"}}},
          "list":["cobalt","midnight"],
          "override":{"fx":{"pulses":{"every":[5000,9000]}}}}
       then close the script tag as usual
   Lights (preset "lights" list): spot (page or screen, or behind elements via "target": a CSS
   selector), band (along an edge), vignette (bright middle and dark edges, or lit edges).
   Effects (preset "fx"): pulses, sweep, cursor, ripple, breathe, trail, click (flare/ripple/burst).
   Preset button: any element with data-hf-switch cycles the page's presets.
   API: HEXFORGE.use(id) .cycle() .current() .list() .preset(id) .register(preset)
        .override(partial) .setWatermark(svg|false) .redraw()
   Event: document "hexforge:change" {detail:{id, preset}}
   ===================================================================== */
(function () {
  'use strict';
  if (window.HEXFORGE && window.HEXFORGE.engineVersion) return;   // loaded twice: keep the first

  const VERSION = '1.1.0';
  const BUILTIN = {"cobalt":{"id":"cobalt","name":"Cobalt","icon":"⬢","scheme":"dark","colors":{"bg":"#0B1220","surface":"#111827","surface2":"#1E293B","ink":"#E2E8F0","muted":"#94A3B8","line":"#334155","accent":"#1E6FD9","accentInk":"#FFFFFF","safe":"#5FD39A","miss":"#FF7B6E","warn":"#F2B544","glowRing":"rgba(30,111,217,.35)","glowSoft":"rgba(0,71,171,.35)","glowMark":"rgba(30,111,217,.30)"},"soft":{"accent":0.16,"safe":0.12,"miss":0.12,"warn":0.13},"fonts":{"display":"\"Barlow Semi Condensed\",\"Arial Narrow\",system-ui,sans-serif","body":"\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif","mono":"\"JetBrains Mono\",ui-monospace,SFMono-Regular,Consolas,monospace"},"boost":1,"strength":1,"grid":{"shape":"hex","orient":"flat","size":18,"gap":0,"dot":1.6,"dotBoost":2.5,"lineWidth":0.8,"style":"outline","fillAlpha":0.3,"cover":"strip","strip":560,"fadeStart":0,"fxFadeStart":0.55,"opacity":0.14,"fullOpacity":0.075,"color":"accent"},"lights":[{"type":"spot","anchor":"page","x":0.5,"y":-40,"color":"#0047AB","glow":{"rx":590,"ry":317,"alpha":0.21},"lift":{"rx":430,"ry":400,"amount":0.16}}],"fx":{"enabled":true,"pulses":{"on":true,"every":[2600,6000],"duration":[2600,3800],"double":0.35,"peak":0.42,"fill":0.28},"sweep":{"on":true,"gap":[9000,14000],"band":90,"speed":5.5,"peak":0.3,"fill":0.18},"cursor":{"on":true,"radius":130,"peak":0.34,"fill":0.22,"ease":0.12},"ripple":{"on":false,"every":[7000,14000],"speed":220,"width":36,"reach":420,"peak":0.32,"fill":0.16},"breathe":{"on":false,"period":7000,"depth":0.35},"trail":{"on":false,"length":700,"radius":46,"peak":0.3,"fill":0.2},"click":{"mode":"off","peak":0.6,"fill":0.35,"duration":900,"radius":70,"speed":320,"width":34,"reach":260}}},"forest":{"id":"forest","name":"Forest","icon":"⬢","scheme":"dark","colors":{"bg":"#0A0F0C","surface":"#121A15","surface2":"#1C2B21","ink":"#E2E8F0","muted":"#94A3B8","line":"#2E4234","accent":"#43A047","accentInk":"#FFFFFF","safe":"#5FD39A","miss":"#FF7B6E","warn":"#F2B544","glowRing":"rgba(67,160,71,.35)","glowSoft":"rgba(46,125,50,.35)","glowMark":"rgba(67,160,71,.30)"},"soft":{"accent":0.16,"safe":0.12,"miss":0.12,"warn":0.13},"fonts":{"display":"\"Barlow Semi Condensed\",\"Arial Narrow\",system-ui,sans-serif","body":"\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif","mono":"\"JetBrains Mono\",ui-monospace,SFMono-Regular,Consolas,monospace"},"boost":1,"strength":1,"grid":{"shape":"hex","orient":"flat","size":18,"gap":0,"dot":1.6,"dotBoost":2.5,"lineWidth":0.8,"style":"outline","fillAlpha":0.3,"cover":"strip","strip":560,"fadeStart":0,"fxFadeStart":0.55,"opacity":0.14,"fullOpacity":0.075,"color":"accent"},"lights":[{"type":"spot","anchor":"page","x":0.5,"y":-40,"color":"#2E7D32","glow":{"rx":590,"ry":317,"alpha":0.21},"lift":{"rx":430,"ry":400,"amount":0.16}}],"fx":{"enabled":true,"pulses":{"on":true,"every":[2600,6000],"duration":[2600,3800],"double":0.35,"peak":0.42,"fill":0.28},"sweep":{"on":true,"gap":[9000,14000],"band":90,"speed":5.5,"peak":0.3,"fill":0.18},"cursor":{"on":true,"radius":130,"peak":0.34,"fill":0.22,"ease":0.12},"ripple":{"on":false,"every":[7000,14000],"speed":220,"width":36,"reach":420,"peak":0.32,"fill":0.16},"breathe":{"on":false,"period":7000,"depth":0.35},"trail":{"on":false,"length":700,"radius":46,"peak":0.3,"fill":0.2},"click":{"mode":"off","peak":0.6,"fill":0.35,"duration":900,"radius":70,"speed":320,"width":34,"reach":260}}},"ruby":{"id":"ruby","name":"Ruby","icon":"⬢","scheme":"dark","colors":{"bg":"#120B0E","surface":"#1A1215","surface2":"#2B1C21","ink":"#E2E8F0","muted":"#94A3B8","line":"#422E35","accent":"#C22E42","accentInk":"#FFFFFF","safe":"#5FD39A","miss":"#FF9E7A","warn":"#F2B544","glowRing":"rgba(194,46,66,.22)","glowSoft":"rgba(122,18,32,.25)","glowMark":"rgba(194,46,66,.22)"},"soft":{"accent":0.16,"safe":0.12,"miss":0.12,"warn":0.13},"fonts":{"display":"\"Barlow Semi Condensed\",\"Arial Narrow\",system-ui,sans-serif","body":"\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif","mono":"\"JetBrains Mono\",ui-monospace,SFMono-Regular,Consolas,monospace"},"boost":1.25,"strength":1,"grid":{"shape":"hex","orient":"flat","size":18,"gap":0,"dot":1.6,"dotBoost":2.5,"lineWidth":0.8,"style":"outline","fillAlpha":0.3,"cover":"strip","strip":560,"fadeStart":0,"fxFadeStart":0.55,"opacity":0.14,"fullOpacity":0.075,"color":"accent"},"lights":[{"type":"spot","anchor":"page","x":0.5,"y":-40,"color":"#7A1220","glow":{"rx":590,"ry":317,"alpha":0.2},"lift":{"rx":430,"ry":400,"amount":0.16}}],"fx":{"enabled":true,"pulses":{"on":true,"every":[2600,6000],"duration":[2600,3800],"double":0.35,"peak":0.42,"fill":0.28},"sweep":{"on":true,"gap":[9000,14000],"band":90,"speed":5.5,"peak":0.3,"fill":0.18},"cursor":{"on":true,"radius":130,"peak":0.34,"fill":0.22,"ease":0.12},"ripple":{"on":false,"every":[7000,14000],"speed":220,"width":36,"reach":420,"peak":0.32,"fill":0.16},"breathe":{"on":false,"period":7000,"depth":0.35},"trail":{"on":false,"length":700,"radius":46,"peak":0.3,"fill":0.2},"click":{"mode":"off","peak":0.6,"fill":0.35,"duration":900,"radius":70,"speed":320,"width":34,"reach":260}}},"light":{"id":"light","name":"Light","icon":"☀","scheme":"light","colors":{"bg":"#F1F5F9","surface":"#FFFFFF","surface2":"#E2E8F0","ink":"#0D1526","muted":"#475569","line":"#CBD5E1","accent":"#0047AB","accentInk":"#FFFFFF","safe":"#1A7A4F","miss":"#C0352B","warn":"#9A5C00","glowRing":"rgba(0,71,171,.35)","glowSoft":"rgba(0,71,171,.35)","glowMark":"rgba(0,71,171,.30)"},"soft":{"accent":0.09,"safe":0.1,"miss":0.09,"warn":0.11},"fonts":{"display":"\"Barlow Semi Condensed\",\"Arial Narrow\",system-ui,sans-serif","body":"\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif","mono":"\"JetBrains Mono\",ui-monospace,SFMono-Regular,Consolas,monospace"},"boost":0.8,"strength":1,"grid":{"shape":"hex","orient":"flat","size":18,"gap":0,"dot":1.6,"dotBoost":2.5,"lineWidth":0.8,"style":"outline","fillAlpha":0.3,"cover":"strip","strip":560,"fadeStart":0,"fxFadeStart":0.55,"opacity":0.14,"fullOpacity":0.075,"color":"accent"},"lights":[{"type":"spot","anchor":"page","x":0.5,"y":-40,"color":"#0047AB","glow":{"rx":590,"ry":317,"alpha":0.12},"lift":{"rx":430,"ry":400,"amount":0.16}}],"fx":{"enabled":true,"pulses":{"on":true,"every":[2600,6000],"duration":[2600,3800],"double":0.35,"peak":0.42,"fill":0.28},"sweep":{"on":true,"gap":[9000,14000],"band":90,"speed":5.5,"peak":0.3,"fill":0.18},"cursor":{"on":true,"radius":130,"peak":0.34,"fill":0.22,"ease":0.12},"ripple":{"on":false,"every":[7000,14000],"speed":220,"width":36,"reach":420,"peak":0.32,"fill":0.16},"breathe":{"on":false,"period":7000,"depth":0.35},"trail":{"on":false,"length":700,"radius":46,"peak":0.3,"fill":0.2},"click":{"mode":"off","peak":0.6,"fill":0.35,"duration":900,"radius":70,"speed":320,"width":34,"reach":260}}}};
  const ORDER = ["cobalt", "forest", "ruby", "light"];
  const LEGACY = { dark: 'cobalt', cobalt: 'cobalt', forest: 'forest', ruby: 'ruby', light: 'light' };
  const KEY = 'hexforge.preset';
  const root = document.documentElement;
  root.classList.add('hf-js');

  // ---------- small helpers ----------
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function merge(a, b) {
    const out = Array.isArray(a) ? a.slice() : Object.assign({}, a);
    if (!isObj(b)) return out;
    for (const key in b) out[key] = isObj(b[key]) && isObj(a && a[key]) ? merge(a[key], b[key]) : (isObj(b[key]) ? merge({}, b[key]) : b[key]);
    return out;
  }
  const copy = v => JSON.parse(JSON.stringify(v));
  const kebab = s => s.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
  function rgbOf(c) {
    c = String(c || '').trim();
    if (c[0] === '#') {
      let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&');
      const n = parseInt(h.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [30, 111, 217];
  }
  const rgba = (c, a) => 'rgba(' + rgbOf(c).join(',') + ',' + (+a).toFixed(3) + ')';

  // ---------- presets: built in + page config + runtime ----------
  const custom = {};
  let pageOverride = {}, runtimeOverride = {}, pageList = null, configRead = false;

  function readConfig() {
    if (configRead) return;
    const el = document.getElementById('hf-config');
    if (!el) return;
    configRead = true;
    try {
      const cfg = JSON.parse(el.textContent || '{}');
      if (isObj(cfg.presets)) for (const id in cfg.presets) custom[id] = Object.assign({ id }, cfg.presets[id]);
      if (Array.isArray(cfg.list)) pageList = cfg.list.slice();
      if (isObj(cfg.override)) pageOverride = cfg.override;
    } catch (e) { console.warn('HEXFORGE: hf-config is not valid JSON', e); }
  }
  function raw(id) { return custom[id] || BUILTIN[id] || null; }
  function resolve(id, depth) {
    const p = raw(id); if (!p) return null;
    if (p.base && (depth || 0) < 8) { const b = resolve(p.base, (depth || 0) + 1); if (b) return merge(b, p); }
    return p.base ? merge(BUILTIN.cobalt, p) : copy(p);
  }
  function list() {
    const attr = root.getAttribute('data-hf-presets');
    let ids = attr ? attr.split(',').map(s => s.trim()) : pageList || ORDER.concat(Object.keys(custom).filter(k => ORDER.indexOf(k) < 0));
    ids = ids.filter(id => raw(id));
    return ids.length ? ids : ORDER.slice();
  }
  function full(id) {   // preset + page override + runtime override: what is drawn
    const p = resolve(id) || resolve(ORDER[0]);
    return merge(merge(p, pageOverride), runtimeOverride);
  }

  // ---------- tokens: preset -> CSS custom properties ----------
  function tokens(p) {
    const v = {};
    for (const k in p.colors) v['--hf-' + kebab(k)] = p.colors[k];
    for (const k in p.soft || {}) if (p.colors[k]) v['--hf-' + kebab(k) + '-soft'] = rgba(p.colors[k], p.soft[k]);
    for (const k in p.fonts || {}) v['--hf-f-' + k] = p.fonts[k];
    v['--hf-boost'] = String(p.boost == null ? 1 : p.boost);
    v['--hf-grid-color'] = gridColor(p);
    v['--hf-grid-opacity'] = String(p.grid.opacity);
    v['--hf-strip'] = p.grid.strip + 'px';
    return v;
  }
  function gridColor(p) { const c = p.grid.color || 'accent'; return p.colors[c] || c; }
  let applied = [];
  function applyTokens(id, p) {
    applied.forEach(n => root.style.removeProperty(n));
    const v = tokens(p); applied = Object.keys(v);
    for (const n in v) root.style.setProperty(n, v[n]);
    root.setAttribute('data-hf-preset', id);
    root.setAttribute('data-hf-scheme', p.scheme === 'light' ? 'light' : 'dark');
    root.style.setProperty('color-scheme', p.scheme === 'light' ? 'only light' : 'dark');
  }

  // ---------- current preset ----------
  const remember = () => root.getAttribute('data-hf-remember') !== 'off';
  let current = null, engine = null;
  function pickStart() {
    const ids = list();
    let id = root.getAttribute('data-hf-preset') || LEGACY[root.getAttribute('data-theme')] || ids[0];
    if (remember()) { try { const s = localStorage.getItem(KEY); if (s && ids.indexOf(s) >= 0) id = s; } catch (e) {} }
    return raw(id) ? id : ids[0];
  }
  function use(id, opts) {
    if (!raw(id)) return current;
    current = id;
    const p = full(id);
    applyTokens(id, p);
    if (remember() && !(opts && opts.silent)) { try { localStorage.setItem(KEY, id); } catch (e) {} }
    labelSwitches();
    if (engine) engine.apply(p);
    try { document.dispatchEvent(new CustomEvent('hexforge:change', { detail: { id, preset: p } })); } catch (e) {}
    return id;
  }
  function cycle() { const ids = list(); return use(ids[(ids.indexOf(current) + 1) % ids.length]); }
  function labelSwitches() {
    const p = raw(current) ? full(current) : null; if (!p) return;
    document.querySelectorAll('[data-hf-switch]').forEach(el => {
      el.textContent = (p.icon || '⬢') + ' ' + (p.name || current);
      el.setAttribute('aria-label', 'Style: ' + (p.name || current) + '. Click to change.');
    });
  }

  // ---------- watermark (kept from the COBALT kit) ----------
  function setWatermark(svg) {
    if (svg === false) { root.removeAttribute('data-hf-watermark'); return; }
    root.setAttribute('data-hf-watermark', '');
    if (!svg) return;
    let txt = (typeof svg === 'string' ? svg : new XMLSerializer().serializeToString(svg)).trim();
    if (!/^<svg[\s>]/i.test(txt)) return;
    if (!/xmlns=/.test(txt)) txt = txt.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    txt = txt.replace(/\sdata-hf-logo(="[^"]*")?/i, '');
    root.style.setProperty('--hf-watermark', 'url("data:image/svg+xml,' + encodeURIComponent(txt) + '")');
  }

  // ---------- geometry: one lattice per shape ----------
  const R3 = Math.sqrt(3);
  function lattice(g) {
    const s = g.size;
    if (g.shape === 'square') { const p = s * 1.5; return { px: p, py: p, period: p, rx: p / 2, ry: p / 2, center: (k, j) => [k * p, j * p] }; }
    if (g.shape === 'hex' && g.orient === 'pointy') {
      const px = R3 * s, py = 1.5 * s;
      return { px, py, period: 2 * py, rx: px / 2, ry: s, center: (k, j) => [k * px + (j & 1 ? px / 2 : 0), j * py] };
    }
    const h = s * R3 / 2;   // flat-top hex grid (also used by dots)
    return { px: 1.5 * s, py: 2 * h, period: 2 * h, rx: s, ry: h, center: (k, j) => [k * 1.5 * s, j * 2 * h + (k & 1 ? h : 0)] };
  }
  function shapePath(g) {
    if (g.shape === 'dots') { const d = Math.max(0.5, g.dot || 1.6); return (c, x, y) => { c.moveTo(x + d, y); c.arc(x, y, d, 0, 6.2832); }; }
    if (g.shape === 'square') { const h = Math.max(1, g.size * 0.75 - (g.gap || 0) / 2); return (c, x, y) => { c.rect(x - h, y - h, 2 * h, 2 * h); }; }
    const r = Math.max(1, g.size - (g.gap || 0) / 2), a = r * R3 / 2;
    if (g.orient === 'pointy') return (c, x, y) => { c.moveTo(x, y - r); c.lineTo(x + a, y - r / 2); c.lineTo(x + a, y + r / 2); c.lineTo(x, y + r); c.lineTo(x - a, y + r / 2); c.lineTo(x - a, y - r / 2); c.closePath(); };
    return (c, x, y) => { c.moveTo(x + r, y); c.lineTo(x + r / 2, y + a); c.lineTo(x - r / 2, y + a); c.lineTo(x - r, y); c.lineTo(x - r / 2, y - a); c.lineTo(x + r / 2, y - a); c.closePath(); };
  }
  function eachCell(L, x0, y0, x1, y1, fn) {
    const k0 = Math.floor(x0 / L.px) - 1, k1 = Math.ceil(x1 / L.px) + 1, j0 = Math.floor(y0 / L.py) - 1, j1 = Math.ceil(y1 / L.py) + 1;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) fn(L.center(k, j), k, j);
  }

  // ---------- defaults: fill in anything an older preset doesn't have ----------
  const FX_DEFAULTS = {
    enabled: true,
    pulses: { on: true, every: [2600, 6000], duration: [2600, 3800], double: 0.35, peak: 0.42, fill: 0.28 },
    sweep: { on: true, gap: [9000, 14000], band: 90, speed: 5.5, peak: 0.3, fill: 0.18 },
    cursor: { on: true, radius: 130, peak: 0.34, fill: 0.22, ease: 0.12 },
    ripple: { on: false, every: [7000, 14000], speed: 220, width: 36, reach: 420, peak: 0.32, fill: 0.16 },
    breathe: { on: false, period: 7000, depth: 0.35 },
    trail: { on: false, length: 700, radius: 46, peak: 0.3, fill: 0.2 },
    click: { mode: 'off', peak: 0.6, fill: 0.35, duration: 900, radius: 70, speed: 320, width: 34, reach: 260 },
  };
  const LIGHT_DEFAULTS = {
    spot: { anchor: 'page', x: 0.5, y: -40, color: 'glow', glow: { rx: 590, ry: 317, alpha: 0.21 }, lift: { rx: 430, ry: 400, amount: 0.16 } },
    band: { edge: 'left', anchor: 'screen', color: 'accent', glow: { size: 220, alpha: 0.16 }, lift: { size: 180, amount: 0.14 } },
    vignette: { mode: 'center', color: 'glow', glow: { size: 0.7, alpha: 0.18 }, lift: { amount: 0.1 }, shade: { alpha: 0.35, color: '#000000' } },
  };
  function fullLight(l) { const d = LIGHT_DEFAULTS[l && l.type]; return d ? merge(merge({ type: l.type }, d), l) : null; }

  // ---------- the backdrop engine ----------
  function createEngine() {
    const mqMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
    const ac = new AbortController(), on = { signal: ac.signal, passive: true };
    const cv = document.createElement('canvas');
    cv.className = 'hf-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    const ctx = cv.getContext('2d');

    let P, G, F, L, path, rgb, k, base, Q, dots, W = 0, VH = 0, dpr = 1, pageLayer = null, pageH = 0, tileLayer = null;
    let baked = [], live = [];      // lights drawn once into the page layer / lights drawn on every repaint
    let pulses = [], rings = [], trail = [], sweep = null, mouse = null, mi = 0;
    let raf = 0, timer = 0, nextPulse = 0, nextSweep = 0, nextRing = 0;
    let lastFrame = 0, needFull = true, prevRects = [];

    const full = () => G.cover === 'full';
    const fxOn = () => root.getAttribute('data-hf-fx') !== 'off' && F.enabled !== false;
    const animate = () => fxOn() && !mqMotion.matches && !document.hidden;
    const fadeAt = (y, f0) => { if (full()) return 1; const s = G.strip; return y <= s * f0 ? 1 : Math.max(0, 1 - (y - s * f0) / (s * (1 - f0))); };
    const fade = y => fadeAt(y, G.fxFadeStart);
    const staticFade = y => { const s = G.strip, f0 = G.fadeStart || 0; return y <= s * f0 ? 1 : Math.max(0, 1 - (y - s * f0) / (s * (1 - f0))); };
    const colorOf = c => c === 'glow' || !c ? P.colors.glowSoft : (P.colors[c] || c);

    // ----- lights -----
    /* Each light knows two things: its glow (painted colour) and its lift (how much it
       brightens the grid lines under it). Page spots without a target are baked into the
       page layer once; bands, vignettes, screen-anchored spots and spots behind elements
       are drawn on every repaint, clipped to the parts of the screen being repainted. */
    function resolveLights() {
      baked = []; live = [];
      for (const raw of P.lights || []) {
        const l = fullLight(raw); if (!l) continue;
        if (l.type === 'spot' && l.target) {
          let els = []; try { els = Array.from(document.querySelectorAll(l.target)).slice(0, 24); } catch (e) {}
          const sy = scrollY;
          els.forEach(el => {
            const r = el.getBoundingClientRect(); if (!r.width && !r.height) return;
            live.push(Object.assign({}, l, { anchor: 'page', cx: r.left + r.width / 2, cy: r.top + sy + r.height / 2 }));
          });
        } else if (l.type === 'spot') {
          const s = Object.assign({}, l, { cx: l.x <= 1 ? l.x * W : l.x, cy: l.y });
          (l.anchor === 'screen' || s.cy + Math.max(l.glow.ry, l.lift.ry) > 2400 ? live : baked).push(s);
        } else live.push(l);
      }
    }
    // how much a light brightens the cell at screen point (x, ys), scroll sy
    function liftOf(l, x, ys, sy) {
      if (!l.lift || !l.lift.amount) return 0;
      let f = 0;
      if (l.type === 'spot') {
        const cy = l.anchor === 'screen' ? l.cy : l.cy - sy;
        const dx = (x - l.cx) / l.lift.rx, dy = (ys - cy) / l.lift.ry; f = 1 - dx * dx - dy * dy;
      } else if (l.type === 'band') {
        const y = l.anchor === 'page' ? ys + sy : ys;
        const d = l.edge === 'top' ? y : l.edge === 'bottom' ? (l.anchor === 'page' ? Infinity : VH - ys) : l.edge === 'left' ? x : W - x;
        f = 1 - d / Math.max(1, l.lift.size);
      } else if (l.type === 'vignette') {
        const dx = (x - W / 2) / (W / 2), dy = (ys - VH / 2) / (VH / 2), r = Math.sqrt(dx * dx + dy * dy) / Math.SQRT2, s = Math.max(0.05, l.glow.size);
        f = l.mode === 'edges' ? (r - (1 - s)) / s : 1 - r / s;
      }
      return f > 0 ? l.lift.amount * f * f : 0;
    }
    function paintGlow(c, l, sy) {
      const col = colorOf(l.color);
      c.save();
      if (l.type === 'spot' && l.glow && l.glow.alpha) {
        const cy = l.anchor === 'screen' || sy == null ? l.cy : l.cy - sy, r = l.glow.rx;
        c.translate(l.cx, cy); c.scale(1, l.glow.ry / r);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, rgba(col, l.glow.alpha)); g.addColorStop(1, rgba(col, 0));
        c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
      } else if (l.type === 'band' && l.glow && l.glow.alpha) {
        const s = l.glow.size, top = l.anchor === 'page' ? -sy : 0;
        const pts = { top: [0, top, 0, top + s], bottom: [0, VH, 0, VH - s], left: [0, 0, s, 0], right: [W, 0, W - s, 0] }[l.edge] || [0, 0, 0, s];
        if (!(l.anchor === 'page' && l.edge === 'bottom')) {
          const g = c.createLinearGradient(pts[0], pts[1], pts[2], pts[3]);
          g.addColorStop(0, rgba(col, l.glow.alpha)); g.addColorStop(1, rgba(col, 0));
          c.fillStyle = g; c.fillRect(0, Math.min(0, top), W, VH + Math.abs(top));
        }
      } else if (l.type === 'vignette') {
        const R = Math.hypot(W, VH) / 2, s = Math.max(0.05, l.glow.size);
        c.translate(W / 2, VH / 2); c.scale(W / (2 * R) * Math.SQRT2, VH / (2 * R) * Math.SQRT2);
        if (l.glow.alpha) {
          const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
          if (l.mode === 'edges') { g.addColorStop(Math.max(0, 1 - s), rgba(col, 0)); g.addColorStop(1, rgba(col, l.glow.alpha)); }
          else { g.addColorStop(0, rgba(col, l.glow.alpha)); g.addColorStop(Math.min(1, s), rgba(col, 0)); }
          c.fillStyle = g; c.fillRect(-R * 2, -R * 2, R * 4, R * 4);
        }
        if (l.shade && l.shade.alpha && l.mode !== 'edges') {
          const g = c.createRadialGradient(0, 0, R * Math.min(0.9, s * 0.6), 0, 0, R);
          g.addColorStop(0, rgba(l.shade.color || '#000', 0)); g.addColorStop(1, rgba(l.shade.color || '#000', l.shade.alpha));
          c.fillStyle = g; c.fillRect(-R * 2, -R * 2, R * 4, R * 4);
        }
      }
      c.restore();
    }

    function layer(w, h, fn) {
      const el = document.createElement('canvas');
      el.width = Math.ceil(w * dpr); el.height = Math.ceil(h * dpr);
      const c = el.getContext('2d'); c.scale(dpr, dpr); fn(c);
      return el;
    }
    function paintCell(c, x, y, a) {
      c.beginPath(); path(c, x, y);
      if (dots) { c.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; c.fill(); return; }
      if (G.style !== 'outline') { c.fillStyle = 'rgba(' + rgb + ',' + (a * G.fillAlpha).toFixed(3) + ')'; c.fill(); }
      if (G.style !== 'fill') { c.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; c.stroke(); }
    }

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, Q.maxDpr); W = innerWidth; VH = innerHeight;
      cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(VH * dpr);
      resolveLights();
      let lightsBottom = 0;
      for (const l of baked) lightsBottom = Math.max(lightsBottom, l.cy + Math.max(l.glow ? l.glow.ry : 0, l.lift ? l.lift.ry : 0));
      pageH = Math.min(2400, Math.max(full() ? 0 : G.strip, lightsBottom));
      // page-anchored layer: baked light glows + the strip honeycomb (in whole-page mode, just the lit cells)
      pageLayer = pageH > 0 ? layer(W, pageH, c => {
        for (const l of baked) paintGlow(c, l, null);
        c.lineWidth = G.lineWidth;
        eachCell(L, 0, 0, W, pageH, p => {
          let a = full() ? 0 : base * staticFade(p[1]);
          for (const l of baked) a += liftOf(l, p[0], p[1], 0) * k;
          if (a > 0.004) paintCell(c, p[0], p[1], Math.min(1, a));
        });
      }) : null;
      tileLayer = full() ? layer(W, VH + 2 * L.period, c => {
        c.lineWidth = G.lineWidth;
        const a = G.fullOpacity * k;
        c.beginPath(); eachCell(L, 0, 0, W, VH + 2 * L.period, p => path(c, p[0], p[1]));
        if (dots) { c.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; c.fill(); }
        else {
          if (G.style !== 'outline') { c.fillStyle = 'rgba(' + rgb + ',' + (a * G.fillAlpha).toFixed(3) + ')'; c.fill(); }
          if (G.style !== 'fill') { c.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; c.stroke(); }
        }
      }) : null;
      // breathing: the whole backdrop slowly brightens and dims (a CSS animation, no drawing)
      const br = F.breathe;
      if (br.on && animate()) {
        cv.style.setProperty('--hf-breathe-min', String(Math.max(0, 1 - br.depth)));
        cv.style.animation = 'hf-breathe ' + Math.max(1000, br.period) + 'ms ease-in-out infinite';
      } else cv.style.animation = '';
      needFull = true;
    }

    /* Live cells are grouped by brightness (steps of 0.01, too small to see) and each
       group is drawn with one fill + one stroke, instead of two calls per cell. */
    const batch = new Map();
    function lightCell(x, y, a, fill) {
      const key = Math.round(Math.min(a, 0.99) * 100) * 100 + Math.round(Math.min(fill, 0.99) * 100);
      let pts = batch.get(key); if (!pts) batch.set(key, pts = []);
      pts.push(x, y);
    }
    function flush() {
      for (const [key, pts] of batch) {
        const a = Math.floor(key / 100) / 100, fill = (key % 100) / 100;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) path(ctx, pts[i], pts[i + 1]);
        if (dots) { ctx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(2) + ')'; ctx.fill(); continue; }
        if (fill) { ctx.fillStyle = 'rgba(' + rgb + ',' + (a * fill).toFixed(3) + ')'; ctx.fill(); }
        ctx.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(2) + ')'; ctx.stroke();
      }
      batch.clear();
    }

    /* Only the parts of the screen that change get repainted: the boxes around live
       effects this frame plus last frame's boxes (to wipe what moved away). */
    function effectRects(now, sy) {
      const r = [], bx = L.rx + 3, by = L.ry + 3;
      for (const q of pulses) if (now >= q.t0) r.push([q.x - bx, q.y - sy - by, 2 * bx, 2 * by]);
      for (const g of rings) {
        const rad = (now - g.t0) / 1000 * g.speed + g.width + bx;
        if (now >= g.t0) r.push([g.x - rad, g.y - sy - rad, 2 * rad, 2 * rad]);
      }
      if (trail.length) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const R = F.trail.radius + bx;
        for (const t of trail) { x0 = Math.min(x0, t.x); x1 = Math.max(x1, t.x); y0 = Math.min(y0, t.y); y1 = Math.max(y1, t.y); }
        r.push([x0 - R, y0 - sy - R, x1 - x0 + 2 * R, y1 - y0 + 2 * R]);
      }
      if (sweep) {
        const t = (now - sweep.t0) / sweep.dur, B = F.sweep.band;
        if (t > 0 && t < 1) { const py = -B + t * (VH + 2 * B); r.push([0, py - B - by, W, 2 * (B + by)]); }
      }
      if (mouse && mi > 0.01) { const R = F.cursor.radius; r.push([mouse.x - R - bx, mouse.y - R - by, 2 * (R + bx), 2 * (R + by)]); }
      return r;
    }
    function blit(img, oy, x0, y0, x1, y1) {
      const sy0 = Math.max(0, y0 - oy), sy1 = Math.min(img.height, y1 - oy), sx1 = Math.min(img.width, x1);
      if (sy1 <= sy0 || sx1 <= x0) return;
      ctx.drawImage(img, x0, sy0, sx1 - x0, sy1 - sy0, x0, sy0 + oy, sx1 - x0, sy1 - sy0);
    }

    function draw(now) {
      now = now || performance.now();
      const sy = scrollY;
      pulses = pulses.filter(q => now - q.t0 < q.dur);
      rings = rings.filter(g => (now - g.t0) / 1000 * g.speed < g.reach);
      trail = trail.filter(t => now - t.t < F.trail.length);
      if (sweep && now - sweep.t0 >= sweep.dur) sweep = null;
      const cur = effectRects(now, sy);
      const rects = needFull ? [[0, 0, W, VH]] : prevRects.concat(cur);
      prevRects = cur; needFull = false;
      if (!rects.length) return;

      // 1. put the still layers back in each box (whole device pixels)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const tileY = -Math.round((sy % L.period) * dpr), pageY = -Math.round(sy * dpr);
      const boxes = [];
      for (const r of rects) {
        const x0 = Math.max(0, Math.floor(r[0] * dpr)), y0 = Math.max(0, Math.floor(r[1] * dpr));
        const x1 = Math.min(cv.width, Math.ceil((r[0] + r[2]) * dpr)), y1 = Math.min(cv.height, Math.ceil((r[1] + r[3]) * dpr));
        if (x1 <= x0 || y1 <= y0) continue;
        ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
        if (tileLayer) blit(tileLayer, tileY, x0, y0, x1, y1);
        if (pageLayer && sy < pageH) blit(pageLayer, pageY, x0, y0, x1, y1);
        boxes.push([x0 / dpr, y0 / dpr, (x1 - x0) / dpr, (y1 - y0) / dpr]);
      }
      if (!boxes.length) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = G.lineWidth + 0.1;

      // 2. live lights and live effects, clipped to the boxes so nothing is drawn twice
      ctx.save();
      ctx.beginPath(); for (const b of boxes) ctx.rect(b[0], b[1], b[2], b[3]); ctx.clip();
      if (live.length) {
        for (const l of live) paintGlow(ctx, l, sy);
        const seen = new Set();   // boxes can overlap: light each cell once
        for (const b of boxes) eachCell(L, b[0], b[1] + sy, b[0] + b[2], b[1] + b[3] + sy, (p, i, j) => {
          const key = i * 100003 + j; if (seen.has(key)) return; seen.add(key);
          let a = 0; const ys = p[1] - sy;
          for (const l of live) a += liftOf(l, p[0], ys, sy);
          a *= k; if (a > 0.004) lightCell(p[0], ys, Math.min(0.99, a), 0);
        });
        flush();
      }

      const pu = F.pulses, sw = F.sweep, cu = F.cursor;
      for (const q of pulses) {
        if (now < q.t0) continue;
        const t = (now - q.t0) / q.dur, a = Math.pow(Math.sin(Math.PI * t), 2) * (q.peak != null ? q.peak : pu.peak) * k * (q.click ? 1 : fade(q.y));
        if (a > 0.004) lightCell(q.x, q.y - sy, a, q.fill != null ? q.fill : pu.fill);
      }
      for (const g of rings) {
        if (now < g.t0) continue;
        const rad = (now - g.t0) / 1000 * g.speed, life = 1 - rad / g.reach;
        eachCell(L, g.x - rad - g.width, g.y - rad - g.width, g.x + rad + g.width, g.y + rad + g.width, p => {
          const d = Math.abs(Math.hypot(p[0] - g.x, p[1] - g.y) - rad); if (d >= g.width) return;
          const f = 1 - d / g.width, a = f * f * g.peak * k * life * (g.click ? 1 : fade(p[1]));
          if (a > 0.004) lightCell(p[0], p[1] - sy, a, g.fill);
        });
      }
      if (trail.length) {
        const tr = F.trail, R = tr.radius, lit = new Map();
        for (const t of trail) {
          const age = 1 - (now - t.t) / tr.length;
          eachCell(L, t.x - R, t.y - R, t.x + R, t.y + R, (p, i, j) => {
            const d = Math.hypot(p[0] - t.x, p[1] - t.y); if (d >= R) return;
            const f = 1 - d / R, a = f * f * tr.peak * k * age, key = i * 100003 + j, o = lit.get(key);
            if (!o || o[2] < a) lit.set(key, [p[0], p[1], a]);
          });
        }
        lit.forEach(v => { if (v[2] > 0.004) lightCell(v[0], v[1] - sy, v[2], tr.fill); });
      }
      if (sweep) {
        const t = (now - sweep.t0) / sweep.dur;
        if (t > 0) {
          const B = sw.band, py = -B + t * (VH + 2 * B) + sy, edge = Math.pow(Math.sin(Math.PI * t), 0.5);
          eachCell(L, 0, py - B, W, py + B, (p, i, j) => {
            const d = Math.abs(p[1] - py); if (d >= B) return;
            const n = ((i * 73856093) ^ (j * 19349663)) >>> 0, jitter = 0.55 + 0.45 * ((n % 997) / 997);
            const f = 1 - d / B, a = f * f * sw.peak * k * edge * jitter;
            if (a > 0.004) lightCell(p[0], p[1] - sy, a, sw.fill);
          });
        }
      }
      if (mouse && mi > 0.01) {
        const R = cu.radius, mx = mouse.x, my = mouse.y + sy;
        eachCell(L, mx - R, my - R, mx + R, my + R, p => {
          const d = Math.hypot(p[0] - mx, p[1] - my); if (d >= R) return;
          const f = 1 - d / R, a = f * f * cu.peak * k * mi * (0.55 + 0.45 * fade(p[1]));
          if (a > 0.004) lightCell(p[0], p[1] - sy, a, cu.fill);
        });
      }
      flush();
      ctx.restore();
    }

    const rand = r => r[0] + Math.random() * (r[1] - r[0]);
    function spawnArea() { const topY = scrollY; return [topY, full() ? scrollY + VH : Math.min(G.strip * 0.75, scrollY + VH)]; }
    function tick(now) {
      raf = 0;
      if (!needFull && now - lastFrame < 1000 / Q.fps - 2) { raf = requestAnimationFrame(tick); return; }
      lastFrame = now;
      if (mouse) { mi += ((mouse.on ? 1 : 0) - mi) * (Q.fps < 60 ? Math.min(1, F.cursor.ease * 1.8) : F.cursor.ease); if (!mouse.on && mi < 0.01) { mi = 0; mouse = null; } }
      if (animate() && F.pulses.on && now >= nextPulse) {
        nextPulse = now + rand(F.pulses.every);
        const [a, b] = spawnArea();
        if (b > a) for (let i = 0, n = Math.random() < F.pulses.double ? 2 : 1; i < n; i++) {
          const p = L.center(Math.floor(Math.random() * (W / L.px)), Math.floor((a + Math.random() * (b - a)) / L.py));
          pulses.push({ x: p[0], y: p[1], t0: now + i * 450, dur: rand(F.pulses.duration) });
        }
      }
      if (animate() && F.ripple.on && now >= nextRing) {
        nextRing = now + rand(F.ripple.every);
        const [a, b] = spawnArea(), rp = F.ripple;
        if (b > a) rings.push({ x: Math.random() * W, y: a + Math.random() * (b - a), t0: now, speed: rp.speed, width: rp.width, reach: rp.reach, peak: rp.peak, fill: rp.fill });
      }
      if (animate() && F.sweep.on && !sweep && now >= nextSweep) {
        sweep = { t0: now, dur: Math.max(3200, VH * F.sweep.speed) };
        nextSweep = now + sweep.dur + rand(F.sweep.gap);
      }
      draw(now);
      schedule();
    }
    function schedule() {
      if (raf) return;
      if (pulses.length || rings.length || trail.length || mouse || sweep || prevRects.length) {
        if (timer) { clearTimeout(timer); timer = 0; }   // something is live now: don't wait for the idle timer
        raf = requestAnimationFrame(tick); return;
      }
      if (timer) return;
      if (!animate()) return;
      const next = Math.min(F.pulses.on ? nextPulse : Infinity, F.sweep.on ? nextSweep : Infinity, F.ripple.on ? nextRing : Infinity, performance.now() + 60000);
      timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(tick); }, Math.max(16, next - performance.now()));
    }

    // click effects: flare (the clicked cell), ripple (a ring from the click), burst (the cell and its neighbours)
    function onClick(e) {
      const c = F.click; if (!c || c.mode === 'off' || !animate() || e.button > 0) return;
      const sy = scrollY, x = e.clientX, y = e.clientY + sy, now = performance.now();
      if (c.mode === 'ripple') rings.push({ x, y, t0: now, speed: c.speed, width: c.width, reach: c.reach, peak: c.peak, fill: c.fill, click: true });
      else {
        let best = null, bd = Infinity;
        eachCell(L, x - L.px, y - L.py, x + L.px, y + L.py, p => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = p; } });
        if (!best) return;
        if (c.mode === 'flare') pulses.push({ x: best[0], y: best[1], t0: now, dur: c.duration, peak: c.peak, fill: c.fill, click: true });
        else eachCell(L, best[0] - c.radius, best[1] - c.radius, best[0] + c.radius, best[1] + c.radius, p => {
          const d = Math.hypot(p[0] - best[0], p[1] - best[1]); if (d > c.radius) return;
          pulses.push({ x: p[0], y: p[1], t0: now + d * 2.2, dur: c.duration, peak: c.peak * (1 - 0.6 * d / c.radius), fill: c.fill, click: true });
        });
      }
      schedule();
    }

    function apply(preset) {
      P = preset; G = P.grid; F = merge(FX_DEFAULTS, P.fx || {});
      Q = root.getAttribute('data-hf-quality') === 'low' ? { maxDpr: 1, fps: 30 } : { maxDpr: 2, fps: 60 };
      L = lattice(G); path = shapePath(G); dots = G.shape === 'dots';
      rgb = rgbOf(gridColor(P)).join(',');
      k = (P.strength == null ? 1 : P.strength) * (P.boost == null ? 1 : P.boost) * (dots ? (G.dotBoost || 2.5) : 1);   // dots carry less ink than lines
      base = G.opacity * k;
      pulses = []; rings = []; trail = []; sweep = null; prevRects = [];
      if (timer) { clearTimeout(timer); timer = 0; }
      const now = performance.now();
      nextPulse = now + 1200; nextSweep = now + 3000; nextRing = now + 2000;
      build(); draw(); schedule();
    }

    addEventListener('pointermove', e => {
      if (!fxOn() || e.pointerType !== 'mouse' || !mqFine.matches || mqMotion.matches) return;
      if (F.cursor.on) mouse = { x: e.clientX, y: e.clientY, on: true };
      if (F.trail.on) {
        const t = performance.now(), last = trail[trail.length - 1], y = e.clientY + scrollY;
        if (!last || t - last.t > 24) { trail.push({ x: e.clientX, y, t }); if (trail.length > 40) trail.shift(); }
      }
      schedule();
    }, on);
    document.addEventListener('pointerdown', onClick, on);
    root.addEventListener('mouseleave', () => { if (mouse) { mouse.on = false; schedule(); } }, on);
    addEventListener('blur', () => { if (mouse) { mouse.on = false; schedule(); } }, on);
    addEventListener('scroll', () => { needFull = true; if (!raf) raf = requestAnimationFrame(tick); }, on);
    addEventListener('resize', () => { build(); draw(); }, on);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { needFull = true; schedule(); } }, on);
    mqMotion.addEventListener && mqMotion.addEventListener('change', () => { if (P) apply(P); }, { signal: ac.signal });
    new MutationObserver(() => { if (P) apply(P); }).observe(root, { attributes: true, attributeFilter: ['data-hf-fx', 'data-hf-quality'] });
    // lights behind elements follow the layout as the page changes
    let relayout = 0;
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      if (!P || !(P.lights || []).some(l => l && l.target)) return;
      clearTimeout(relayout); relayout = setTimeout(() => { resolveLights(); needFull = true; draw(); }, 120);
    }).observe(document.body);

    return {
      apply,
      redraw() { if (P) apply(P); },
      destroy() { ac.abort(); cancelAnimationFrame(raf); clearTimeout(timer); cv.remove(); },
    };
  }

  // ---------- boot ----------
  readConfig();
  use(pickStart(), { silent: true });   // tokens before first paint when the script sits in <head>

  function onReady(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  onReady(() => {
    if (!configRead) { readConfig(); if (configRead) use(pickStart(), { silent: true }); }
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-hf-switch]');
      if (b) { e.preventDefault(); cycle(); }
    });
    labelSwitches();
    const logo = document.querySelector('svg[data-hf-logo]');
    if (logo && root.hasAttribute('data-hf-watermark')) setWatermark(logo);
    setTimeout(() => root.classList.add('hf-booted'), 1800);
    // reveal on scroll
    const rv = document.querySelectorAll('.reveal');
    if (rv.length) {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
        rv.forEach(el => io.observe(el));
      } else rv.forEach(el => el.classList.add('in'));
    }
    addEventListener('beforeprint', () => document.querySelectorAll('.reveal').forEach(el => el.classList.add('in')));
    if (document.body && document.createElement('canvas').getContext) {
      engine = createEngine();
      engine.apply(full(current));
    }
  });

  window.HEXFORGE = {
    engineVersion: VERSION, version: VERSION,
    use, cycle,
    current: () => current,
    list,
    preset: id => (raw(id || current) ? full(id || current) : null),
    builtIn: () => copy(BUILTIN),
    register(p) { if (!p || !p.id) return null; custom[p.id] = copy(p); if (p.id === current) use(current, { silent: true }); return p.id; },
    unregister(id) { delete custom[id]; },
    override(partial, opts) {
      runtimeOverride = opts && opts.merge ? merge(runtimeOverride, partial || {}) : copy(partial || {});
      return use(current, { silent: true });
    },
    tokens: id => tokens(full(id || current)),
    setWatermark,
    redraw() { if (engine) engine.redraw(); },
  };
})();
