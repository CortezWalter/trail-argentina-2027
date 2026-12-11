/* =====================================================================
   Apacheta · Trail running en Argentina — Temporada 2027
   Datos: assets/data.js (se genera desde carreras-2027.json)
   ===================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const DATA = window.TRAIL;
  if (!DATA || !Array.isArray(DATA.carreras)) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="fatal">No se encontraron los datos (assets/data.js).</p>');
    return;
  }
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Constantes y formato
     ------------------------------------------------------------------ */
  const REGIONS = {
    'NOA':           { c: '#D29B32', t: '#191613' },
    'Litoral y NEA': { c: '#2F7D66', t: '#FFFFFF' },
    'Cuyo':          { c: '#B4472B', t: '#FFFFFF' },
    'Centro':        { c: '#6C8A3A', t: '#FFFFFF' },
    'Pampeana':      { c: '#9C8565', t: '#191613' },
    'Patagonia':     { c: '#3D6F8E', t: '#FFFFFF' },
  };
  const REGION_ORDER = Object.keys(REGIONS);
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MES3 = MES.map(m => m.slice(0, 3));
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const STATUS = { confirmada: ['Confirmada', 'ok'], a_confirmar: ['A confirmar', 'tbc'], suspendida: ['Suspendida', 'off'] };
  const LINK = { oficial: 'Sitio oficial', inscripcion: 'Inscripción', calendario: 'Ficha de la carrera', prensa: 'Nota de prensa' };
  const FEATURED = new Map([
    ['Cruce Tandilia', 'Cruce Tandilia'],
    ['La Misión Race', 'La Misión'],
    ['El Paso Austral', 'El Paso Austral'],
    ['4 Refugios (Merrell)', '4 Refugios'],
    ['Bariloche100 Ultra Trail', 'Bariloche100'],
    ['Ushuaia by UTMB', 'Ushuaia by UTMB'],
    ['Jujuy Fuerza Sagrada by UTMB', 'Jujuy by UTMB'],
    ['Patagonia Run', 'Patagonia Run'],
    ['Fiambalá Desert Trail', 'Fiambalá Desert'],
    ['Champa Ultra Race', 'Champa Ultra'],
    ['Merlo Ultra Trail (UTM)', 'Ultra Trail Merlo'],
    ['UTACCH – Ultra Trail Amanecer Comechingón', 'UTACCH'],
    ['Ultra Fitz Roy', 'Ultra Fitz Roy'],
    ['K42 Adventure Marathon', 'K42 Angostura'],
    ['Patagonia Bariloche by UTMB', 'Bariloche by UTMB'],
    ['El Cruce', 'El Cruce'],
  ]);
  const DAY = 864e5;
  const ACONCAGUA = 6961;
  const Y0 = new Date(2027, 0, 1);

  const pad2 = n => String(n).padStart(2, '0');
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diffDays = (a, b) => Math.round((b - a) / DAY);
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const nf = n => n.toLocaleString('es-AR');
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  const catOf = km => !km ? 'nd' : km <= 21 ? 'corta' : km <= 42 ? 'media' : 'ultra';
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

  const RACES = DATA.carreras.map(r => {
    const d0 = parseD(r.desde), d1 = parseD(r.hasta);
    const region = (r.region === 'Litoral' || r.region === 'NEA') ? 'Litoral y NEA' : r.region;
    const distancias = [...new Set(r.distancias)].sort((a, b) => a - b);
    const max = distancias.length ? distancias[distancias.length - 1] : 0;
    return {
      ...r, distancias, region, d0, d1, max,
      s0: diffDays(Y0, d0), cat: catOf(max),
      hay: norm([r.nombre, r.localidad, r.provincia, region].join(' ')),
    };
  }).sort((a, b) => a.d0 - b.d0 || b.max - a.max || a.nombre.localeCompare(b.nombre, 'es'));
  RACES.forEach((r, i) => { r.id = i; });

  function fmtShort(r) {
    const a = r.d0, b = r.d1;
    if (+a === +b) return `${pad2(a.getDate())} ${MES3[a.getMonth()]}`;
    if (a.getMonth() === b.getMonth()) return `${pad2(a.getDate())}–${pad2(b.getDate())} ${MES3[a.getMonth()]}`;
    return `${pad2(a.getDate())} ${MES3[a.getMonth()]} – ${pad2(b.getDate())} ${MES3[b.getMonth()]}`;
  }
  function fmtLong(r) {
    const a = r.d0, b = r.d1;
    if (+a === +b) return `${cap(DIA[a.getDay()])} ${a.getDate()} de ${MES[a.getMonth()]} de 2027`;
    if (a.getMonth() === b.getMonth()) return `Del ${DIA[a.getDay()]} ${a.getDate()} al ${DIA[b.getDay()]} ${b.getDate()} de ${MES[a.getMonth()]} de 2027`;
    return `Del ${DIA[a.getDay()]} ${a.getDate()} de ${MES[a.getMonth()]} al ${DIA[b.getDay()]} ${b.getDate()} de ${MES[b.getMonth()]} de 2027`;
  }
  function dms(v, pos, neg) {
    const a = Math.abs(v); let d = Math.floor(a); let m = Math.round((a - d) * 60);
    if (m === 60) { d += 1; m = 0; }
    return `${d}°${pad2(m)}′${v < 0 ? neg : pos}`;
  }

  /* ------------------------------------------------------------------
     Filtros compartidos (mapa, calendario, índice)
     ------------------------------------------------------------------ */
  const state = { regions: new Set(), cat: 'all', conf: false, q: '' };
  let visible = RACES.slice();
  let visibleSet = new Set(RACES.map(r => r.id));
  const subs = [];

  function match(r, skipRegion) {
    if (!skipRegion && state.regions.size && !state.regions.has(r.region)) return false;
    if (state.cat !== 'all' && r.cat !== state.cat) return false;
    if (state.conf && r.estado !== 'confirmada') return false;
    const q = norm(state.q).trim();
    if (q && !q.split(/\s+/).every(t => r.hay.includes(t))) return false;
    return true;
  }
  function applyFilters(opts = {}) {
    visible = RACES.filter(r => match(r));
    visibleSet = new Set(visible.map(r => r.id));
    subs.forEach(fn => fn(opts));
  }
  function clearFilters() {
    state.regions.clear(); state.cat = 'all'; state.conf = false; state.q = '';
    const q = $('#q'); if (q) q.value = '';
    applyFilters({ fit: true });
  }

  /* ------------------------------------------------------------------
     Revelado al hacer scroll
     ------------------------------------------------------------------ */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });

  function splitWords(el) {
    let i = 0;
    const wrap = text => text.split(/(\s+)/).map(part => (!part || /^\s+$/.test(part))
      ? part
      : `<span class="w"><span style="--i:${i++}">${esc(part)}</span></span>`).join('');
    el.innerHTML = [...el.childNodes].map(n => {
      if (n.nodeType === 3) return wrap(n.textContent);
      const tag = n.tagName.toLowerCase();
      return `<${tag}>${wrap(n.textContent)}</${tag}>`;
    }).join('');
  }
  function initReveal() {
    $$('[data-reveal-words]').forEach(el => { splitWords(el); revealIO.observe(el); });
    $$('[data-reveal]').forEach(el => revealIO.observe(el));
  }

  /* ------------------------------------------------------------------
     Hero: título, datos, cuenta regresiva
     ------------------------------------------------------------------ */
  function initHero() {
    $$('[data-split]').forEach(el => {
      const txt = el.textContent.trim();
      el.textContent = '';
      [...txt].forEach((ch, i) => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', i);
        s.textContent = ch === ' ' ? '\u00A0' : ch;
        el.appendChild(s);
      });
    });

    const provs = new Set(RACES.flatMap(r => r.provincia.split(' / ')));
    const longest = RACES.reduce((a, b) => (b.max > a.max ? b : a));
    const ultras = RACES.filter(r => r.cat === 'ultra').length;
    const stats = [
      [RACES.length, 'carreras de trail, montaña y ultra'],
      [provs.size, 'provincias, de Jujuy a Tierra del Fuego'],
      [ultras, 'ultras de más de 42 km'],
      [longest.max, `km, la más larga: ${longest.nombre}`],
    ];
    $('#stats').innerHTML = stats.map(([n, l], i) =>
      `<div style="--i:${i}"><dt>${esc(l)}</dt><dd data-count="${n}">0</dd></div>`).join('');

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const next = RACES.find(r => r.d1 >= today && r.estado !== 'suspendida');
    const cd = $('#countdown');
    if (!next) {
      cd.innerHTML = '<i></i><span>La temporada 2027 terminó. Nos vemos en 2028.</span>';
      cd.disabled = true;
    } else {
      const days = diffDays(today, next.d0);
      const lead = today < Y0 ? 'Primera largada' : 'Próxima largada';
      const when = days > 1 ? `en ${days} días` : days === 1 ? 'mañana' : 'hoy';
      cd.innerHTML = `<i></i><span>${lead} ${when}:</span><b>${esc(next.nombre)}</b><span>· ${esc(next.localidad)}</span>`;
      cd.dataset.open = next.id;
    }
  }

  function countUp() {
    $$('[data-count]').forEach((el, k) => {
      const to = +el.dataset.count;
      if (REDUCE) { el.textContent = nf(to); return; }
      const dur = 1700, delay = 1050 + k * 90;
      let t0 = null;
      const tick = ts => {
        if (t0 === null) t0 = ts + delay;
        const p = Math.max(0, Math.min(1, (ts - t0) / dur));
        const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = nf(Math.round(to * e));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------
     Curvas de nivel animadas (hero)
     ------------------------------------------------------------------ */
  function initTopo() {
    const cv = $('#topo');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const hero = $('#inicio');

    const P = new Uint8Array(512);
    {
      const p = [...Array(256).keys()];
      let s = 20270105;
      const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
      for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      for (let i = 0; i < 512; i++) P[i] = p[i & 255];
    }
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + (b - a) * t;
    const h = (x, y, z) => P[P[P[x & 255] + (y & 255)] + (z & 255)] / 255;
    function vn(x, y, z) {
      const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
      const u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
      return lerp(
        lerp(lerp(h(X, Y, Z), h(X + 1, Y, Z), u), lerp(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
        lerp(lerp(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), lerp(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
    }

    // casos de marching squares: pares de bordes (0 arriba, 1 derecha, 2 abajo, 3 izquierda)
    const SEG = [[], [3, 2], [2, 1], [3, 1], [0, 1], [0, 1, 3, 2], [0, 2], [0, 3], [0, 3], [0, 2], [0, 3, 2, 1], [0, 1], [3, 1], [2, 1], [3, 2], []];
    const L0 = 0.2, STEP = 0.03, NL = 32, ACC = 22, SC = 1 / 270;
    let W = 0, H = 0, cell = 14, cols = 0, rows = 0, F = null;
    let t = Math.random() * 10, last = 0, running = false, inView = true;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0 };

    function resize() {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 700 ? 12 : 14;
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
      F = new Float32Array(cols * rows);
    }
    function field() {
      const ma = mouse.a, mx = mouse.x, my = mouse.y, sig2 = 2 * 150 * 150;
      for (let j = 0; j < rows; j++) {
        const y = j * cell;
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
          let v = 0.62 * vn(x * SC, y * SC, t)
                + 0.28 * vn(x * SC * 2.1 + 9.1, y * SC * 2.1 + 3.7, t * 1.4)
                + 0.10 * vn(x * SC * 4.3 + 2.2, y * SC * 4.3 + 7.5, t * 2);
          if (ma > 0.002) { const dx = x - mx, dy = y - my; v += ma * 0.34 * Math.exp(-(dx * dx + dy * dy) / sig2); }
          F[j * cols + i] = v;
        }
      }
    }
    let ex = 0, ey = 0;
    function edge(e, a, b, c, d, lv, x0, y0) {
      switch (e) {
        case 0: ex = x0 + cell * (lv - a) / (b - a); ey = y0; break;
        case 1: ex = x0 + cell; ey = y0 + cell * (lv - b) / (c - b); break;
        case 2: ex = x0 + cell * (lv - d) / (c - d); ey = y0 + cell; break;
        default: ex = x0; ey = y0 + cell * (lv - a) / (d - a);
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const pN = new Path2D(), pI = new Path2D(), pA = new Path2D();
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = F[j * cols + i], b = F[j * cols + i + 1], c = F[(j + 1) * cols + i + 1], d = F[(j + 1) * cols + i];
          const mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
          let k0 = Math.ceil((mn - L0) / STEP), k1 = Math.floor((mx - L0) / STEP);
          if (k0 < 0) k0 = 0;
          if (k1 > NL - 1) k1 = NL - 1;
          if (k1 < k0) continue;
          const x0 = i * cell, y0 = j * cell;
          for (let k = k0; k <= k1; k++) {
            const lv = L0 + k * STEP;
            const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
            if (idx === 0 || idx === 15) continue;
            const path = k === ACC ? pA : (k % 5 === 0 ? pI : pN);
            const s = SEG[idx];
            for (let q = 0; q < s.length; q += 2) {
              edge(s[q], a, b, c, d, lv, x0, y0); path.moveTo(ex, ey);
              edge(s[q + 1], a, b, c, d, lv, x0, y0); path.lineTo(ex, ey);
            }
          }
        }
      }
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(25,22,19,.11)'; ctx.lineWidth = 0.8; ctx.stroke(pN);
      ctx.strokeStyle = 'rgba(25,22,19,.24)'; ctx.lineWidth = 1.2; ctx.stroke(pI);
      ctx.strokeStyle = 'rgba(228,83,30,.6)'; ctx.lineWidth = 1.4; ctx.stroke(pA);
    }
    function frame(ts) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (ts - last < 33) return;
      last = ts;
      t += 0.0035;
      if (mouse.a < 0.01) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      mouse.a += (mouse.ta - mouse.a) * 0.045;
      field(); draw();
    }
    function setRunning() {
      const should = inView && !document.hidden && !REDUCE;
      if (should && !running) { running = true; requestAnimationFrame(frame); }
      if (!should) running = false;
    }

    resize(); field(); draw();
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); field(); draw(); }, 150); });
    hero.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; mouse.ta = 1;
    });
    hero.addEventListener('pointerleave', () => { mouse.ta = 0; });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; setRunning(); }).observe(hero);
    document.addEventListener('visibilitychange', setRunning);
    setRunning();
  }

  /* ------------------------------------------------------------------
     Perfil de la temporada (carreras por mes)
     ------------------------------------------------------------------ */
  let profileDrawn = false;
  function smoothPath(p, floor) {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = Math.min(floor, p1[1] + (p2[1] - p0[1]) / 6);
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = Math.min(floor, p2[1] - (p3[1] - p1[1]) / 6);
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function renderProfile() {
    const box = $('#profileChart');
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const counts = Array(12).fill(0);
    RACES.forEach(r => { counts[r.d0.getMonth()]++; });
    const maxC = Math.max(...counts), peak = counts.indexOf(maxC);
    const top = 46, base = H - 24;
    const X = m => (m + 0.5) * W / 12;
    const Y = c => base - (c / maxC) * (base - top);
    const pts = [[0, base], ...counts.map((c, m) => [X(m), Y(c)]), [W, base]];
    const d = smoothPath(pts, base);
    const cw = W / 12;
    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" class="${profileDrawn ? 'is-drawn no-anim' : ''}" role="img"
        aria-label="Carreras que largan por mes: ${counts.map((c, m) => `${MES[m]} ${c}`).join(', ')}">
        <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="6"/></pattern></defs>
        ${counts.map((c, m) => `<rect class="pf-col" data-m="${m}" x="${m * cw}" y="0" width="${cw}" height="${base}"/>`).join('')}
        <path class="pf-area" d="${d} L${W},${base} L0,${base} Z"/>
        ${counts.map((c, m) => `<line class="pf-drop" x1="${X(m)}" x2="${X(m)}" y1="${Y(c) + 6}" y2="${base}"/>`).join('')}
        <line class="pf-base" x1="0" x2="${W}" y1="${base}" y2="${base}"/>
        <path class="pf-line" d="${d}"/>
        ${counts.map((c, m) => `<g class="pf-pt" data-m="${m}" style="--i:${m}"><circle cx="${X(m)}" cy="${Y(c)}" r="4"/><text x="${X(m)}" y="${Y(c) - 11}">${c}</text></g>`).join('')}
        <text class="pf-peak" x="${X(peak) < 90 ? Math.max(2, X(peak) - 14) : X(peak)}" y="${Y(maxC) - 28}" style="text-anchor:${X(peak) < 90 ? 'start' : 'middle'}">PICO DE TEMPORADA</text>
        ${counts.map((c, m) => `<text class="pf-m" x="${X(m)}" y="${H - 5}">${MES3[m].toUpperCase()}</text>`).join('')}
        ${counts.map((c, m) => `<rect class="pf-hit" data-m="${m}" x="${m * cw}" y="0" width="${cw}" height="${H}"><title>${cap(MES[m])}: ${plural(c, 'carrera', 'carreras')}. Ver en el calendario.</title></rect>`).join('')}
      </svg>`;
    if (!profileDrawn) {
      const path = $('.pf-line', box);
      const len = path.getTotalLength();
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
    }
  }
  function drawProfile() {
    if (profileDrawn) return;
    const svg = $('#profileChart svg'); if (!svg) return;
    const path = $('.pf-line', svg);
    svg.getBoundingClientRect();
    requestAnimationFrame(() => {
      path.style.strokeDashoffset = '0';
      svg.classList.add('is-drawn');
      profileDrawn = true;
    });
  }
  function initProfile() {
    const box = $('#profileChart');
    renderProfile();
    let w = box.clientWidth;
    new ResizeObserver(() => { if (Math.abs(box.clientWidth - w) > 2) { w = box.clientWidth; renderProfile(); } }).observe(box);
    const hot = m => $$('[data-m]', box).forEach(el => {
      if (el.classList.contains('pf-col') || el.classList.contains('pf-pt')) el.classList.toggle('is-hot', el.dataset.m === String(m));
    });
    box.addEventListener('pointerover', e => { const t = e.target.closest('.pf-hit'); if (t) hot(t.dataset.m); });
    box.addEventListener('pointerleave', () => hot(-1));
    box.addEventListener('click', e => {
      const t = e.target.closest('.pf-hit');
      if (t) goToMonth(+t.dataset.m);
    });
  }

  /* ------------------------------------------------------------------
     Cinta de nombres
     ------------------------------------------------------------------ */
  function initTicker() {
    const names = [...new Set(RACES.filter(r => r.cat === 'ultra' || FEATURED.has(r.nombre)).map(r => FEATURED.get(r.nombre) || r.nombre))];
    const tri = '<svg viewBox="0 0 10 9" aria-hidden="true"><path d="M5 0l5 9H0z"/></svg>';
    const group = names.map(n => `<span class="tk">${esc(n)}</span>${tri}`).join('');
    $('#ticker').innerHTML = `<div class="ticker__group">${group}</div><div class="ticker__group">${group}</div>`;
  }

  /* ------------------------------------------------------------------
     Dorsales de las clásicas
     ------------------------------------------------------------------ */
  function barcode(seed) {
    let h = 0;
    for (const ch of seed) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
    let x = 0, out = '';
    while (x < 86) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      const w = 1 + (h % 3);
      if ((h >>> 7) & 1) out += `<rect x="${x}" y="0" width="${w}" height="22"/>`;
      x += w + 1;
    }
    return `<svg class="bib__code" viewBox="0 0 88 22" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
  }
  function initBibs() {
    const track = $('#bibs');
    const list = RACES.filter(r => FEATURED.has(r.nombre));
    track.innerHTML = list.map((r, k) => {
      const R = REGIONS[r.region];
      const rot = (((k * 37) % 7) - 3) * 0.7;
      const stamp = r.estado === 'a_confirmar' ? '<span class="stamp">Fecha a confirmar</span>' : '';
      return `<article class="bib" data-open="${r.id}" tabindex="0" aria-label="${esc(r.nombre)}, ${fmtShort(r)}, ${esc(r.localidad)}"
          style="--c:${R.c};--ct:${R.t};--r:${rot.toFixed(2)}deg;--i:${k}">
        <header class="bib__top"><span>Trail · 2027</span><span>${esc(r.provincia)}</span></header>
        <div class="bib__num"><span>${r.max}</span><small>km</small></div>
        ${stamp}
        <h3 class="bib__name">${esc(FEATURED.get(r.nombre))}</h3>
        <p class="bib__meta"><span>${fmtShort(r)}</span><span>·</span><span>${esc(r.localidad)}</span></p>
        <footer class="bib__foot">
          <a class="bib__link" href="${esc(r.url)}" target="_blank" rel="noopener">${LINK[r.urlTipo]} <span aria-hidden="true">↗</span></a>
          ${barcode(r.nombre)}
        </footer>
        <i class="pin pin--tl"></i><i class="pin pin--tr"></i><i class="pin pin--bl"></i><i class="pin pin--br"></i>
      </article>`;
    }).join('');
    revealIO.observe(track);

    // arrastrar con el mouse
    let down = false, sx = 0, sl = 0, dragged = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; dragged = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { dragged = true; track.classList.add('is-drag'); }
      if (dragged) track.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('is-drag'); });
    track.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());

    $$('[data-track]').forEach(b => b.addEventListener('click', () => {
      const card = $('.bib', track);
      const step = card ? card.getBoundingClientRect().width + 30 : 360;
      track.scrollBy({ left: +b.dataset.track * step * 2, behavior: REDUCE ? 'auto' : 'smooth' });
    }));
    const bar = $('#bibsBar');
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth;
      const vis = track.clientWidth / track.scrollWidth;
      const p = max > 0 ? track.scrollLeft / max : 1;
      bar.style.transform = `scaleX(${Math.min(1, vis + (1 - vis) * p).toFixed(4)})`;
    };
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ------------------------------------------------------------------
     Mapa + reproductor de la temporada
     ------------------------------------------------------------------ */
  let map = null;
  const markers = new Map();
  let seasonDay = 365, seasonPlaying = false, seasonRaf = 0, seasonPlayed = false, selId = null;
  const arBounds = () => L.latLngBounds([-55.1, -73.6], [-21.8, -53.6]);

  function initRegions() {
    const ul = $('#regions');
    ul.innerHTML = REGION_ORDER.map(name => {
      const list = RACES.filter(r => r.region === name);
      const provs = [...new Set(list.flatMap(r => r.provincia.split(' / ')))];
      return `<li><button type="button" data-region="${esc(name)}" aria-pressed="false" style="--c:${REGIONS[name].c}">
        <i class="rg__dot"></i>
        <span class="rg__name">${esc(name)}<small>${esc(provs.join(' · '))}</small></span>
        <span class="rg__n" data-rn="${esc(name)}">${list.length}</span>
        <span class="rg__bar"><i></i></span>
      </button></li>`;
    }).join('');
    ul.addEventListener('click', e => {
      const b = e.target.closest('[data-region]'); if (!b) return;
      const n = b.dataset.region;
      if (state.regions.has(n) && state.regions.size === 1) state.regions.clear();
      else { state.regions.clear(); state.regions.add(n); }
      seasonPlayed = true; stopSeason(); setSeason(365, false);
      applyFilters({ fit: true });
    });
  }

  function initMap() {
    const el = $('#map');
    if (!window.L) {
      el.innerHTML = '<p class="map__err">No se pudo cargar el mapa. Revisá la conexión a internet y recargá la página.</p>';
      $('#mapHint').classList.add('is-off');
      return;
    }
    map = L.map(el, { zoomControl: false, scrollWheelZoom: false, minZoom: 3, maxZoom: 13, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90 });
    map.fitBounds(arBounds(), { padding: [14, 14] });
    map.setMaxBounds(arBounds().pad(0.8));

    const relief = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', {
      maxNativeZoom: 13, maxZoom: 13, className: 'tl-relief', attribution: 'Relieve © Esri',
    }).addTo(map);
    const ref = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxNativeZoom: 16, maxZoom: 13, className: 'tl-ref', attribution: 'Referencias © Esri, HERE, Garmin, OpenStreetMap',
    }).addTo(map);
    let errs = 0, fell = false;
    relief.on('tileerror', () => {
      if (++errs > 6 && !fell) {
        fell = true; map.removeLayer(relief); map.removeLayer(ref);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          subdomains: 'abcd', maxZoom: 13, attribution: '© OpenStreetMap · © CARTO',
        }).addTo(map);
      }
    });

    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 110 }).addTo(map);
    const Reset = L.Control.extend({
      options: { position: 'topleft' },
      onAdd() {
        const b = L.DomUtil.create('button', 'map__reset');
        b.type = 'button'; b.textContent = 'Ver todo el país';
        L.DomEvent.disableClickPropagation(b);
        L.DomEvent.on(b, 'click', () => map.flyToBounds(arBounds(), { padding: [14, 14], duration: 1 }));
        return b;
      },
    });
    new Reset().addTo(map);

    // separa un poco las carreras que comparten casi el mismo punto
    const spots = new Map();
    RACES.forEach(r => {
      const key = `${Math.round(r.lat * 20)}|${Math.round(r.lng * 20)}`;
      const n = spots.get(key) || 0;
      spots.set(key, n + 1);
      r.mlat = r.lat; r.mlng = r.lng;
      if (n > 0) {
        const ang = n * 2.4, rad = 0.035 * Math.sqrt(n);
        r.mlat = r.lat + rad * Math.sin(ang);
        r.mlng = r.lng + rad * Math.cos(ang) / Math.cos(r.lat * Math.PI / 180);
      }
    });

    RACES.forEach(r => {
      const R = REGIONS[r.region];
      const s = r.cat === 'ultra' ? 18 : r.cat === 'media' ? 14 : 11;
      const icon = L.divIcon({
        className: 'mk-wrap',
        html: `<span class="mk mk--${STATUS[r.estado][1]}" style="--c:${R.c}"></span>`,
        iconSize: [s, s], iconAnchor: [s / 2, s / 2],
      });
      const m = L.marker([r.mlat, r.mlng], { icon, riseOnHover: true, keyboard: true, zIndexOffset: r.cat === 'ultra' ? 0 : r.cat === 'media' ? 200 : 400 });
      m.bindTooltip(`<small>${fmtShort(r)} · ${esc(r.localidad)}</small>${esc(r.nombre)}`, { className: 'tt', direction: 'top', offset: [0, -s / 2 - 4], opacity: 1 });
      m.on('click', () => { selectMarker(r.id); openDrawer(r.id); });
      m.addTo(map);
      m.getElement().setAttribute('aria-label', `${r.nombre}, ${fmtShort(r)}, ${r.localidad}`);
      markers.set(r.id, m);
    });

    const hint = $('#mapHint');
    map.on('click', () => { map.scrollWheelZoom.enable(); hint.classList.add('is-off'); });
    el.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
    el.addEventListener('touchstart', () => hint.classList.add('is-off'), { passive: true });

    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => map.invalidateSize(), 200); });
    window.addEventListener('load', () => map.invalidateSize());

    subs.push(onMapFilter);
    initSeason();
  }

  function onMapFilter(opts) {
    if (!map) return;
    markers.forEach((m, id) => { const e = m.getElement(); if (e) e.classList.toggle('is-hidden', !visibleSet.has(id)); });
    if (selId !== null && !visibleSet.has(selId)) { markers.get(selId)?.getElement()?.classList.remove('is-sel'); selId = null; }
    if (opts.fit) fitVisible();
    updateSeasonMeta();
  }
  function fitVisible() {
    if (!map || !visible.length) return;
    if (!state.regions.size && !norm(state.q).trim()) { map.flyToBounds(arBounds(), { padding: [14, 14], duration: 1.1 }); return; }
    const b = L.latLngBounds(visible.map(r => [r.mlat, r.mlng]));
    map.flyToBounds(b.pad(0.25), { maxZoom: 8, duration: 1.2, padding: [30, 30] });
  }
  function selectMarker(id) {
    if (!map) return;
    if (selId !== null) markers.get(selId)?.getElement()?.classList.remove('is-sel');
    selId = id;
    const el = markers.get(id)?.getElement();
    if (el) { el.classList.add('is-sel'); el.classList.remove('is-hidden', 'is-future'); }
  }

  function initSeason() {
    const range = $('#seasonRange'), btn = $('#play');
    range.addEventListener('input', () => { seasonPlayed = true; stopSeason(); setSeason(+range.value, true); });
    btn.addEventListener('click', () => { seasonPlayed = true; if (seasonPlaying) stopSeason(); else playSeason(); });
    if (REDUCE) { setSeason(365, false); return; }
    setSeason(0, false);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        if (!seasonPlayed) { seasonPlayed = true; setTimeout(playSeason, 350); }
      }
    }, { threshold: 0.45 });
    io.observe($('#map'));
  }
  function setSeason(day, pop) {
    seasonDay = day;
    const range = $('#seasonRange');
    range.value = day;
    range.style.setProperty('--p', `${(day / 365) * 100}%`);
    markers.forEach((m, id) => {
      const el = m.getElement(); if (!el) return;
      const fut = RACES[id].s0 > day && id !== selId;
      if (fut !== el.classList.contains('is-future')) {
        el.classList.toggle('is-future', fut);
        if (!fut && pop && visibleSet.has(id)) {
          const mk = el.firstElementChild;
          mk.classList.remove('is-pop'); void mk.offsetWidth; mk.classList.add('is-pop');
        }
      }
    });
    updateSeasonMeta();
  }
  function updateSeasonMeta() {
    const mEl = $('#seasonMonth'), meta = $('#seasonMeta');
    let label;
    if (seasonDay >= 365) {
      label = 'Todo 2027';
      meta.textContent = `${plural(visible.length, 'carrera', 'carreras')} en el mapa`;
    } else {
      const d = addDays(Y0, seasonDay);
      const n = visible.filter(r => r.s0 <= seasonDay).length;
      label = cap(MES[d.getMonth()]);
      meta.textContent = `${plural(n, 'carrera', 'carreras')} al ${d.getDate()} de ${MES[d.getMonth()]}`;
    }
    if (mEl.textContent !== label) {
      mEl.textContent = label;
      if (!REDUCE) mEl.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,.84,.24,1)' });
    }
  }
  function playSeason() {
    stopSeason();
    seasonPlaying = true;
    const btn = $('#play');
    btn.classList.add('is-playing'); btn.setAttribute('aria-label', 'Pausar la temporada');
    const from = seasonDay >= 365 ? 0 : seasonDay;
    if (from === 0) setSeason(0, false);
    const dur = 12500 * (365 - from) / 365;
    let t0 = null;
    const step = ts => {
      if (!seasonPlaying) return;
      if (t0 === null) t0 = ts;
      const p = Math.min(1, (ts - t0) / dur);
      setSeason(Math.round(from + (365 - from) * p), true);
      if (p < 1) seasonRaf = requestAnimationFrame(step); else stopSeason();
    };
    seasonRaf = requestAnimationFrame(step);
  }
  function stopSeason() {
    seasonPlaying = false;
    cancelAnimationFrame(seasonRaf);
    const btn = $('#play');
    btn.classList.remove('is-playing'); btn.setAttribute('aria-label', 'Reproducir la temporada');
  }
  function locate(id) {
    const r = RACES[id];
    closeDrawer(true);
    seasonPlayed = true; stopSeason(); setSeason(365, false);
    const wide = window.innerWidth > 960;
    (wide ? $('#mapa') : $('.explore__map')).scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: wide ? 'start' : 'center' });
    setTimeout(() => {
      if (!map) return;
      map.invalidateSize();
      selectMarker(id);
      map.flyTo([r.mlat, r.mlng], 9, { duration: REDUCE ? 0 : 1.6 });
      map.once('moveend', () => markers.get(id)?.openTooltip());
    }, REDUCE ? 0 : 750);
  }

  /* ------------------------------------------------------------------
     Calendario
     ------------------------------------------------------------------ */
  let calM = 0;
  function goToMonth(m) {
    const dir = m === calM ? 0 : (m > calM ? 1 : -1);
    calM = m; renderCal(dir);
    $('#calendario').scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' });
  }
  function initCal() {
    const now = new Date();
    calM = now.getFullYear() === 2027 ? now.getMonth() : 0;
    $('#calStrip').innerHTML = MES.map((m, i) => `<button type="button" data-month="${i}" aria-pressed="false"><span class="b"><i></i></span><span class="m"><span>${MES3[i]}</span><span></span></span></button>`).join('');
    $('#calStrip').addEventListener('click', e => {
      const b = e.target.closest('[data-month]'); if (!b) return;
      const m = +b.dataset.month; if (m === calM) return;
      const dir = m > calM ? 1 : -1; calM = m; renderCal(dir);
    });
    $('#calPrev').addEventListener('click', () => { calM = (calM + 11) % 12; renderCal(-1); });
    $('#calNext').addEventListener('click', () => { calM = (calM + 1) % 12; renderCal(1); });
    $('#icsMonth').addEventListener('click', () => {
      const list = visible.filter(r => r.d0.getMonth() === calM);
      downloadICS(list, `trail-argentina-${MES[calM]}-2027.ics`);
    });
    // deslizar en el celular
    let tx = null;
    const body = $('.cal__body');
    body.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    body.addEventListener('touchend', e => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 60) { calM = (calM + (dx < 0 ? 1 : 11)) % 12; renderCal(dx < 0 ? 1 : -1); }
    }, { passive: true });
    subs.push(() => renderCal(0));
  }
  function renderCal(dir = 0) {
    const m = calM;
    $('#calMonthName').textContent = cap(MES[m]);
    const starting = visible.filter(r => r.d0.getMonth() === m);
    $('#calCount').textContent = `${plural(starting.length, 'carrera larga', 'carreras largan')} este mes`;

    const counts = Array(12).fill(0);
    visible.forEach(r => { counts[r.d0.getMonth()]++; });
    const maxC = Math.max(1, ...counts);
    $$('#calStrip button').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === m));
      b.setAttribute('aria-label', `${cap(MES[i])}: ${plural(counts[i], 'carrera', 'carreras')}`);
      $('.b i', b).style.setProperty('--h', (counts[i] / maxC) * 100);
      $('.m span:last-child', b).textContent = counts[i];
    });

    const first = new Date(2027, m, 1), last = new Date(2027, m + 1, 0);
    const start = addDays(first, -((first.getDay() + 6) % 7));
    const end = addDays(last, 6 - ((last.getDay() + 6) % 7));
    const evs = visible.filter(r => r.d1 >= start && r.d0 <= end);
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    let html = '', k = 0;
    for (let ws = start; ws <= end; ws = addDays(ws, 7)) {
      const we = addDays(ws, 6);
      const items = evs.filter(r => r.d1 >= ws && r.d0 <= we)
        .sort((a, b) => a.d0 - b.d0 || (b.d1 - b.d0) - (a.d1 - a.d0) || b.max - a.max);
      const lanes = [];
      const placed = items.map(r => {
        const s = Math.max(0, diffDays(ws, r.d0)), e = Math.min(6, diffDays(ws, r.d1));
        let lane = lanes.findIndex(endCol => endCol < s);
        if (lane === -1) { lane = lanes.length; lanes.push(e); } else lanes[lane] = e;
        return { r, s, e, lane, cl: r.d0 < ws, cr: r.d1 > we };
      });
      const L = Math.max(3, lanes.length);
      html += `<div class="week" style="grid-template-rows:36px repeat(${L},27px) 12px">`;
      for (let c = 0; c < 7; c++) {
        const d = addDays(ws, c);
        const cls = `day${d.getMonth() !== m ? ' is-out' : ''}${c > 4 ? ' is-we' : ''}${`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === todayKey ? ' is-today' : ''}`;
        html += `<div class="${cls}" style="grid-column:${c + 1}"><span>${d.getDate()}</span></div>`;
      }
      placed.forEach(p => {
        const R = REGIONS[p.r.region];
        const st = STATUS[p.r.estado][1];
        const outside = p.r.d1 < first || p.r.d0 > last;
        const cls = `ev ev--${st}${p.cl ? ' l' : ''}${p.cr ? ' r' : ''}${outside ? ' is-out' : ''}`;
        html += `<button type="button" class="${cls}" data-open="${p.r.id}"
          style="grid-column:${p.s + 1}/${p.e + 2};grid-row:${p.lane + 2};--c:${R.c};--ct:${R.t};--k:${k++}"
          title="${esc(p.r.nombre)} · ${fmtShort(p.r)} · ${esc(p.r.localidad)}"><b>${esc(p.r.nombre)}</b>${p.e > p.s ? `<small>${esc(p.r.localidad)}</small>` : ''}</button>`;
      });
      html += '</div>';
    }
    const inMonth = evs.filter(r => r.d1 >= first && r.d0 <= last);
    if (!inMonth.length) html += '<p class="cal__empty">Sin carreras este mes con los filtros actuales.</p>';
    const grid = $('#calGrid');
    grid.innerHTML = html;

    $('#calAgenda').innerHTML = inMonth.length
      ? inMonth.map(r => `<li><button type="button" class="ag" data-open="${r.id}" style="--c:${REGIONS[r.region].c}">
          <span class="ag__d">${fmtShort(r)}</span>
          <span class="ag__n">${esc(r.nombre)}<small>${esc(r.localidad)}, ${esc(r.provincia)}${r.estado !== 'confirmada' ? ` · ${STATUS[r.estado][0].toLowerCase()}` : ''}</small></span>
        </button></li>`).join('')
      : '<li class="ag__empty">Sin carreras este mes con los filtros actuales.</li>';

    if (dir && !REDUCE) {
      const kf = [{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }];
      const opt = { duration: 520, easing: 'cubic-bezier(.16,.84,.24,1)' };
      grid.animate(kf, opt);
      $('#calAgenda').animate(kf, opt);
      $('.cal__month').animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], opt);
    }
  }

  /* ------------------------------------------------------------------
     Índice
     ------------------------------------------------------------------ */
  const kmPos = km => Math.sqrt(Math.min(km, 200) / 200) * 100;
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function rowHTML(r) {
    const R = REGIONS[r.region];
    const [stl, st] = STATUS[r.estado];
    const a = r.d0, b = r.d1;
    const big = +a === +b ? pad2(a.getDate()) : `${pad2(a.getDate())}–${pad2(b.getDate())}`;
    const nd = diffDays(a, b) + 1;
    const small = +a === +b
      ? `${MES3[a.getMonth()]} · ${DIA[a.getDay()]}`
      : a.getMonth() === b.getMonth()
        ? `${MES3[a.getMonth()]} · ${nd} días`
        : `${MES3[a.getMonth()]} → ${MES3[b.getMonth()]} · ${nd} días`;
    const ds = r.distancias;
    const ruler = ds.length
      ? `<span class="seg" style="left:${kmPos(ds[0]).toFixed(2)}%;width:${(kmPos(r.max) - kmPos(ds[0])).toFixed(2)}%"></span>` +
        ds.map(km => `<i class="${km === r.max ? 'is-max' : ''}" style="left:${kmPos(km).toFixed(2)}%"></i>`).join('') +
        `<b style="left:${kmPos(r.max).toFixed(2)}%">${r.max}K</b>`
      : '<em class="ruler__nd">Distancias sin dato</em>';
    return `<div class="row" data-open="${r.id}" tabindex="0" role="button" aria-label="${esc(r.nombre)}, ${fmtShort(r)}, ${esc(r.localidad)}. Ver ficha" style="--c:${R.c}">
      <div class="row__date"><span>${big}</span><small>${small}</small></div>
      <div class="row__main">
        <p class="row__name"><i class="row__dot"></i>${esc(r.nombre)}</p>
        <p class="row__place">${esc(r.localidad)}, ${esc(r.provincia)}<span class="row__mtag tag tag--${st}">${stl}</span></p>
      </div>
      <div class="ruler" title="${ds.length ? ds.map(d => `${d} km`).join(' · ') : 'Distancias sin dato'}">${ruler}</div>
      <span class="tag tag--${st}">${stl}</span>
      <a class="row__go" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${LINK[r.urlTipo]} de ${esc(r.nombre)} (se abre en otra pestaña)" title="${LINK[r.urlTipo]} · ${esc(host(r.url))}">${ARROW}</a>
    </div>`;
  }
  function renderIndex() {
    const box = $('#idxList');
    if (!visible.length) {
      box.innerHTML = '<div class="empty"><p class="empty__t">Ninguna carrera coincide con esos filtros.</p><button type="button" class="btn btn--ghost" data-clear>Limpiar filtros</button></div>';
      return;
    }
    const groups = new Map();
    visible.forEach(r => {
      const m = r.d0.getMonth();
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push(r);
    });
    let html = '';
    groups.forEach((list, m) => {
      html += `<section class="idx__group" aria-label="${cap(MES[m])}"><header class="idx__gh"><h3>${cap(MES[m])}</h3><span class="mono">${plural(list.length, 'carrera', 'carreras')}</span></header>${list.map(rowHTML).join('')}</section>`;
    });
    box.innerHTML = html;
    $$('.row', box).forEach(el => revealIO.observe(el));
  }
  function initIndex() {
    $('#icsAll').addEventListener('click', () => downloadICS(visible, 'trail-argentina-2027.ics'));
    subs.push(renderIndex);
  }

  /* ------------------------------------------------------------------
     Filtros flotantes
     ------------------------------------------------------------------ */
  function initDock() {
    const dock = $('#dock');
    $('#regionChecks').innerHTML = REGION_ORDER.map(n =>
      `<label style="--c:${REGIONS[n].c}"><input type="checkbox" value="${esc(n)}"><i class="dot"></i>${esc(n)}<span class="n" data-rn="${esc(n)}"></span></label>`).join('');
    $('#regionChecks').addEventListener('change', e => {
      const v = e.target.value;
      if (e.target.checked) state.regions.add(v); else state.regions.delete(v);
      seasonPlayed = true; stopSeason(); setSeason(365, false);
      applyFilters({ fit: true });
    });
    $$('.seg button', dock).forEach(b => b.addEventListener('click', () => { state.cat = b.dataset.cat; applyFilters(); }));
    $('#onlyConf').addEventListener('change', e => { state.conf = e.target.checked; applyFilters(); });
    let qt;
    $('#q').addEventListener('input', e => {
      state.q = e.target.value;
      clearTimeout(qt);
      qt = setTimeout(() => applyFilters({ fit: true }), 160);
    });
    $('#clear').addEventListener('click', clearFilters);
    document.addEventListener('click', e => {
      const p = $('#regionPop');
      if (p.open && !p.contains(e.target)) p.open = false;
    });
    new IntersectionObserver(([e]) => dock.classList.toggle('is-on', e.intersectionRatio < 0.25), { threshold: [0, 0.25, 0.5, 1] }).observe($('#inicio'));
    const setH = () => document.documentElement.style.setProperty('--dock-h', `${dock.offsetHeight}px`);
    setH(); window.addEventListener('resize', setH);
    subs.push(syncControls);
  }
  function syncControls() {
    const active = state.regions.size || state.cat !== 'all' || state.conf || state.q.trim();
    $('#clear').hidden = !active;
    $('#dockN').innerHTML = `<b>${visible.length}</b> de ${RACES.length}`;
    $$('#regionChecks input').forEach(i => { i.checked = state.regions.has(i.value); });
    $('#regionN').textContent = state.regions.size ? `· ${state.regions.size}` : '';
    $$('.seg button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.cat === state.cat)));
    $('#onlyConf').checked = state.conf;
    const counts = Object.fromEntries(REGION_ORDER.map(n => [n, RACES.filter(r => r.region === n && match(r, true)).length]));
    const maxC = Math.max(1, ...Object.values(counts));
    $$('[data-rn]').forEach(el => { el.textContent = counts[el.dataset.rn]; });
    $$('#regions button').forEach(b => {
      const n = b.dataset.region;
      b.setAttribute('aria-pressed', String(state.regions.has(n)));
      $('.rg__bar i', b).style.width = `${(counts[n] / maxC) * 100}%`;
    });
  }

  /* ------------------------------------------------------------------
     Ficha de carrera
     ------------------------------------------------------------------ */
  let curId = null, lastFocus = null;
  function openDrawer(id) {
    const r = RACES[id]; if (!r) return;
    const dw = $('#drawer');
    if (!dw.classList.contains('is-open')) lastFocus = document.activeElement;
    curId = id;
    const R = REGIONS[r.region];
    const [stl, st] = STATUS[r.estado];
    const list = visibleSet.has(id) ? visible : RACES;
    const k = list.indexOf(r);
    const prev = list[k - 1], next = list[k + 1];
    const warn = r.estado === 'a_confirmar'
      ? '<p class="dw__warn"><b>Fecha a confirmar.</b> Hay una sola fuente o las fuentes no coinciden: verificá en la web de la organización antes de inscribirte o viajar.</p>'
      : r.estado === 'suspendida'
        ? '<p class="dw__warn dw__warn--off"><b>Suspendida.</b> La organización bajó la edición 2027.</p>'
        : '';
    const pills = r.distancias.length
      ? r.distancias.map(km => `<span class="pill${km === r.max ? ' pill--max' : ''}">${km} km</span>`).join('')
      : '<span class="pill">Sin dato</span>';
    $('#dwBody').innerHTML = `
      <div class="dw__band" style="--c:${R.c};--ct:${R.t}">
        <p class="mono">${esc(r.region)} · ${esc(r.provincia)}</p>
        <h2 class="dw__name" id="dwName">${esc(r.nombre)}</h2>
        <span class="tag">${stl}</span>
      </div>
      <div class="dw__body">
        <p class="dw__date">${fmtLong(r)}</p>
        <dl class="dw__facts">
          <div><dt class="mono">Dónde</dt><dd>${esc(r.localidad)}<br><span>${esc(r.provincia)}</span></dd></div>
          <div><dt class="mono">Coordenadas aprox.</dt><dd class="mono">${dms(r.lat, 'N', 'S')}<br>${dms(r.lng, 'E', 'O')}</dd></div>
        </dl>
        <div><p class="mono dw__lbl">Distancias</p><div class="pills">${pills}</div></div>
        ${r.nota ? `<p class="dw__note">${esc(r.nota)}</p>` : ''}
        ${warn}
        <div class="dw__actions">
          <a class="btn btn--primary" href="${esc(r.url)}" target="_blank" rel="noopener">${LINK[r.urlTipo]} <span aria-hidden="true">↗</span></a>
          <button type="button" class="btn btn--ghost" data-ics>Agendar</button>
          <button type="button" class="btn btn--ghost" data-locate>Ver en el mapa</button>
        </div>
        <p class="dw__src mono">El link lleva a ${esc(host(r.url))}</p>
        <nav class="dw__nav" aria-label="Otras carreras">
          ${prev ? `<button type="button" data-go="${prev.id}"><span>← Anterior · ${fmtShort(prev)}</span><b>${esc(prev.nombre)}</b></button>` : '<span></span>'}
          ${next ? `<button type="button" data-go="${next.id}"><span>Siguiente · ${fmtShort(next)} →</span><b>${esc(next.nombre)}</b></button>` : ''}
        </nav>
      </div>`;
    $('.drawer__panel').scrollTop = 0;
    dw.classList.add('is-open');
    dw.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll', 'drawer-open');
    setTimeout(() => $('.drawer__x').focus({ preventScroll: true }), 60);
  }
  function closeDrawer(silent) {
    const dw = $('#drawer');
    if (!dw.classList.contains('is-open')) return;
    dw.classList.remove('is-open');
    dw.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll', 'drawer-open');
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function initDrawer() {
    const dw = $('#drawer');
    dw.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) { closeDrawer(); return; }
      if (e.target.closest('[data-ics]')) { const r = RACES[curId]; downloadICS([r], `${slug(r.nombre)}-2027.ics`); return; }
      if (e.target.closest('[data-locate]')) { locate(curId); return; }
      const go = e.target.closest('[data-go]');
      if (go) openDrawer(+go.dataset.go);
    });
    document.addEventListener('keydown', e => {
      if (!dw.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeDrawer(); return; }
      if (e.key === 'Tab') {
        const f = $$('a[href], button:not([disabled])', $('.drawer__panel'));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     Exportar a calendario (.ics)
     ------------------------------------------------------------------ */
  const ymd = d => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const fold = line => { const out = []; let s = line; while (s.length > 70) { out.push(s.slice(0, 70)); s = ` ${s.slice(70)}`; } out.push(s); return out.join('\r\n'); };
  function downloadICS(list, filename) {
    if (!list.length) { toast('No hay carreras para agendar con estos filtros'); return; }
    const n = new Date();
    const stamp = `${n.getUTCFullYear()}${pad2(n.getUTCMonth() + 1)}${pad2(n.getUTCDate())}T${pad2(n.getUTCHours())}${pad2(n.getUTCMinutes())}00Z`;
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Apacheta//Trail running Argentina 2027//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Trail running Argentina 2027'];
    list.forEach(r => {
      const desc = [
        r.distancias.length ? r.distancias.map(k => `${k}K`).join(' · ') : 'Distancias sin dato',
        `Estado: ${STATUS[r.estado][0]}`,
        r.nota,
        `${LINK[r.urlTipo]}: ${r.url}`,
      ].filter(Boolean).join('\n');
      L.push('BEGIN:VEVENT',
        `UID:${slug(r.nombre)}-2027@apacheta.trail`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(r.d0)}`,
        `DTEND;VALUE=DATE:${ymd(addDays(r.d1, 1))}`,
        `SUMMARY:${icsEsc(r.nombre)}`,
        `LOCATION:${icsEsc(`${r.localidad}, ${r.provincia}, Argentina`)}`,
        `URL:${r.url}`,
        `DESCRIPTION:${icsEsc(desc)}`,
        'TRANSP:TRANSPARENT',
        'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    const blob = new Blob([`${L.map(fold).join('\r\n')}\r\n`], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(list.length === 1 ? 'Listo: abrí el archivo para sumarla a tu calendario' : `Listo: ${list.length} carreras para tu calendario`);
  }
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2800);
  }

  /* ------------------------------------------------------------------
     Scroll: barra superior, altímetro, navegación activa
     ------------------------------------------------------------------ */
  function initScroll() {
    const topbar = $('#topbar'), fill = $('#altiFill'), val = $('#altiV'), word = $('.foot__word');
    const setTop = () => document.documentElement.style.setProperty('--top-h', `${topbar.offsetHeight}px`);
    setTop(); window.addEventListener('resize', setTop);
    const dock = $('#dock');
    let ticking = false, lastY = window.scrollY;
    const upd = () => {
      ticking = false;
      const y = window.scrollY;
      topbar.classList.toggle('is-solid', y > 30);
      // en el celular el filtro se esconde al bajar y vuelve al subir
      if (Math.abs(y - lastY) > 8) {
        const busy = document.activeElement === $('#q') || $('#regionPop').open;
        dock.classList.toggle('is-tucked', y > lastY && !busy);
        lastY = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      fill.style.transform = `scaleY(${p.toFixed(4)})`;
      val.textContent = p > 0.995 ? `${nf(ACONCAGUA)} m · Aconcagua` : `${nf(Math.round(p * ACONCAGUA))} m`;
      const r = word.getBoundingClientRect();
      const fp = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height + 140)));
      word.style.setProperty('--fill', `${(fp * 100).toFixed(1)}%`);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();

    const links = $$('.topnav a');
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
    }), { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'clasicas', 'mapa', 'calendario', 'carreras', 'fuentes'].forEach(id => io.observe(document.getElementById(id)));
  }

  /* ------------------------------------------------------------------
     Fuentes y método
     ------------------------------------------------------------------ */
  function initMethod() {
    const by = k => RACES.filter(r => r.estado === k).length;
    $('#mOk').textContent = by('confirmada');
    $('#mTbc').textContent = by('a_confirmar');
    $('#mOff').textContent = by('suspendida');
    $('#mOf').textContent = RACES.filter(r => r.urlTipo === 'oficial').length;
    $('#mSources').innerHTML = (DATA.meta && DATA.meta.fuentes || [])
      .filter(f => /^https?:\/\//.test(f))
      .map(f => { const u = new URL(f); return `<li><a href="${esc(f)}" target="_blank" rel="noopener">${esc(u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/$/, ''))}</a></li>`; })
      .join('');
  }

  /* ------------------------------------------------------------------
     Eventos globales
     ------------------------------------------------------------------ */
  document.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    if (e.target.closest('[data-clear]')) { clearFilters(); return; }
    const t = e.target.closest('[data-open]');
    if (t && !t.closest('#drawer')) openDrawer(+t.dataset.open);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest && e.target.closest('[data-open]');
    if (t && t === e.target && t.tagName !== 'BUTTON') { e.preventDefault(); openDrawer(+t.dataset.open); }
  });

  /* ------------------------------------------------------------------
     Arranque
     ------------------------------------------------------------------ */
  initHero();
  initReveal();
  initTopo();
  initProfile();
  initTicker();
  initBibs();
  initRegions();
  initDock();
  initMap();
  initCal();
  initIndex();
  initDrawer();
  initScroll();
  initMethod();
  applyFilters();

  let started = false;
  const ready = () => {
    if (started) return;
    started = true;
    document.body.classList.add('is-ready');
    countUp();
    setTimeout(drawProfile, REDUCE ? 0 : 650);
  };
  Promise.race([
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 1600)),
  ]).then(() => requestAnimationFrame(ready));
})();
