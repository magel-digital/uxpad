/* UXPad · kit.js — iconos, texto seguro, maquetas y medidas. Referencia: CONTENT.md, «Kit de maquetas». */
window.UXPAD = window.UXPAD || {};
{
const U = window.UXPAD;

/* ---------- Iconos: <i data-i="nombre"></i> dentro de una maqueta ---------- */
const ICONS = {
back:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>', down:'<path d="M5 9l7 7 7-7"/>', up:'<path d="M5 15l7-7 7 7"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>', search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.500-4.500"/>',
eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
target:'<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', sliders:'<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.800"/><circle cx="9" cy="16" r="2.800"/>',
filter:'<path d="M4 6h16M7 12h10M10 18h4"/>', lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6"/>', chart:'<path d="M5 20v-6M12 20V9M19 20V4"/>', home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
repeat:'<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>', calendar:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>', heart:'<path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z"/>',
star:'<path d="M12 4l2.500 5.200 5.500.7-4 3.900 1 5.700-5-2.800-5 2.800 1-5.700-4-3.900 5.500-.7z"/>', share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>', clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
pin:'<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', phone:'<path d="M6 4h3l2 5-2 1a10 10 0 0 0 5 5l1-2 5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z"/>',
mail:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M4 8l8 6 8-6"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', users:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 7M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', cart:'<path d="M3 5h3l2 10h10l2-7H7"/><circle cx="10" cy="19" r="1.300"/><circle cx="17" cy="19" r="1.300"/>', bag:'<path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>', warn:'<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>', camera:'<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>', image:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 2-2 5 5"/>',
card:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>', download:'<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', send:'<path d="M4 12l16-8-6 16-3-6z"/>', pause:'<path d="M8 5v14M16 5v14" stroke-width="3.500"/>', play:'<path d="M8 5l11 7-11 7z"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
layers:'<path d="M12 4l9 5-9 5-9-5zM4 14l8 4.500 8-4.500"/>', tag:'<path d="M4 4h8l8 8-8 8-8-8zM8 8h.01"/>', text:'<path d="M5 6h14M12 6v13M9 19h6"/>', link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
pairs:'<rect x="3" y="4" width="7" height="6" rx="1.500"/><rect x="14" y="14" width="7" height="6" rx="1.500"/><path d="M10 7h4a3 3 0 0 1 3 3v4"/>', order:'<path d="M10 6h10M10 12h10M10 18h10M5 4v5M3.500 15h3l-3 4h3"/>', boxes:'<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><path d="M13 16.500h7M16.500 13v7"/>',
scale:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2.500 6h5zM19 8l-2.500 6h5z"/>', flag:'<path d="M6 21V4h12l-2.500 4L18 12H6"/>', shield:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>', bulb:'<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z"/>', medal:'<circle cx="12" cy="14" r="6"/><path d="M8 9L5 3h5l2 5 2-5h5l-3 6M10 14l1.500 1.500L14.500 12.500"/>', bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'
};
const icon = (n, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.info}</svg>`;

/* ---------- Texto: siempre escapado; admite **negrita** y `código` ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\n/g, '<br>').replace(/(\d) ×(?= \d)/g, '$1\u00a0×').replace(/× (?=\d)/g, '×\u00a0').replace(/(\d) (?=(px|dp|pt|%|€)(?![\w]))/g, '$1\u00a0');
const quo = s => /[«»]/.test(s) ? txt(s) : '«' + txt(s) + '»';

/* ---------- Maquetas ---------- */
let uid = 0;
/* mock(html): envuelve una maqueta. Los <style> que traiga se limitan a esa maqueta (CSS anidado). */
const mock = html => {
  const id = 'mk' + (++uid);
  const h = String(html).replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => `<style>.${id}{${c}}</style>`)
    .replace(/<i data-i="([\w-]+)"(?: data-s="(\d+)")?><\/i>/g, (_, n, s) => icon(n, +s || 22));
  return `<div class="mk ${id}">${h}</div>`;
};
/* Tras insertar: escala las vistas de escritorio (.k-desk, 720 px reales) al ancho disponible. */
const fit = root => { root.querySelectorAll('.k-desk').forEach(d => {
  const b = d.parentElement; d.style.transform = 'none'; b.style.height = '';
  const k = b.clientWidth / d.offsetWidth; if (!k) return;
  d.style.transform = `scale(${k})`; d.dataset.k = k; b.style.height = Math.ceil(d.offsetHeight * k) + (b.offsetHeight - b.clientHeight) + 'px';
}); root.querySelectorAll('.k-link:not(.z,[data-f],[data-ok],[data-r])').forEach(a => a.classList.toggle('inl', [...a.parentNode.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))); root.querySelectorAll('.annw').forEach(layout); };
/* Marcas y números (tarjetas «example», «hunt» y «audit»): se dibujan en una capa encima de la maqueta, no dentro
   del elemento marcado. Así no se recortan, no heredan estilos y buscan un hueco sin texto. */
const textRects = root => { const o = [], w = document.createTreeWalker(root, 4), r = document.createRange(); while (w.nextNode()) { if (!w.currentNode.textContent.trim() || w.currentNode.parentElement.closest('.ann,style')) continue; r.selectNodeContents(w.currentNode); o.push(...r.getClientRects()); } return o; };
const over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const layout = w => { w.querySelector(':scope>.ann')?.remove(); if (!w._marks?.length) return; const L = document.createElement('div'); L.className = 'ann'; L.setAttribute('aria-hidden', 'true'); w.append(L);
  const O = w.getBoundingClientRect(), T = textRects(w), placed = [], vw = document.documentElement.clientWidth, G = 5;
  const P = w.firstElementChild.getBoundingClientRect();
  /* Marcos vecinos: si se pisan por el margen añadido, se reparten el hueco */
  const M = w._marks.map(m => { const r = m.el.getBoundingClientRect(); return {m, x1: Math.max(P.left + 1, r.left - G), x2: Math.min(P.right - 1, r.right + G), y1: Math.max(P.top + 1, r.top - G), y2: Math.min(P.bottom - 1, r.bottom + G), r}; });
  M.forEach((a, i) => M.slice(i + 1).forEach(b => { if (a.x1 >= b.x2 || b.x1 >= a.x2 || a.y1 >= b.y2 || b.y1 >= a.y2) return; const [u, d] = a.r.top <= b.r.top ? [a, b] : [b, a], [l, r] = a.r.left <= b.r.left ? [a, b] : [b, a];
    if (d.r.top >= u.r.bottom - 1) { const c = (u.r.bottom + d.r.top) / 2; u.y2 = c - 1; d.y1 = c + 1; } else if (r.r.left >= l.r.right - 1) { const c = (l.r.right + r.r.left) / 2; l.x2 = c - 1; r.x1 = c + 1; } }));
  M.forEach(({m, x1, x2, y1, y2}) => {
    L.insertAdjacentHTML('beforeend', `<div class="anb ${m.cls || ''}" style="left:${x1 - O.left}px;top:${y1 - O.top}px;width:${x2 - x1}px;height:${y2 - y1}px"></div>`); if (m.n == null) return;
    const my = (y1 + y2) / 2, mx = (x1 + x2) / 2; let best = null;
    [[x2, y1], [x2 + 6, y1], [x1, y1], [x2, y2], [x1, y2], [x2 + 9, my], [x1 - 9, my], [x1 - 6, y1], [mx, y1 - 5], [mx, y2 + 5], [x2 - 16, y1 - 5], [x2 - 16, y2 + 5], [x1 + 16, y1 - 5], [x1 + 16, y2 + 5]].forEach(([x, y], i) => { const b = {left: x - 13, right: x + 13, top: y - 13, bottom: y + 13};
      const c = i * 2 + T.reduce((s, t) => s + over(b, t), 0) * 3 + placed.reduce((s, t) => s + over(b, t), 0) * 9 + (b.left < 2 || b.right > vw - 2 ? 9999 : 0) + (b.top < O.top - 14 ? 400 : 0); if (!best || c < best.c) best = {c, x, y, b}; });
    placed.push(best.b); L.insertAdjacentHTML('beforeend', `<span class="bd" style="left:${best.x - 12 - O.left}px;top:${best.y - 12 - O.top}px">${esc(m.n)}</span>`); }); };
const annotate = (w, marks) => { w._marks = marks; layout(w); };
const callouts = root => root.querySelectorAll('.annw').forEach(w => annotate(w, [...w.querySelectorAll('[data-c]')].map(el => ({el, n: el.dataset.c}))));
/* Código de las tarjetas: cada línea se parte con sangría francesa si no cabe */
const code = s => `<pre tabindex="0" aria-label="Código">${String(s).split('\n').map(l => { const n = l.match(/^ */)[0].length; return `<span style="padding-left:${n + 2}ch">${esc(l.trim()) || '&nbsp;'}</span>`; }).join('')}</pre>`;

/* ---------- Piezas que se escriben con una función (devuelven HTML) ---------- */
/* bars([['Lun', 12], …], {unit, max, on}) y line([…], {unit, on}): gráficas pequeñas y legibles; «on» destaca un índice */
const bars = (d, o = {}) => { const top = o.max || Math.max(...d.map(x => x[1])) || 1; return `<div class="k-bars" role="img" aria-label="${esc(d.map(x => x[0] + ' ' + miles(x[1]) + (o.unit || '')).join(', '))}">${d.map(([t, v], i) => `<span class="k-barl">${esc(t)}</span><span class="k-bart"><span class="${o.on === i ? 'on' : ''}" style="width:${Math.max(1, 100 * v / top)}%"></span></span><b>${miles(v)}${esc(o.unit || '')}</b>`).join('')}</div>`; };
const line = (d, o = {}) => { const v = d.map(x => x[1]), hi = Math.max(...v), lo = Math.min(0, ...v), X = i => 14 + i * 264 / Math.max(1, d.length - 1), Y = n => 88 - 66 * (n - lo) / (hi - lo || 1), on = o.on ?? d.length - 1, an = X(on) > 240 ? 'end' : X(on) < 50 ? 'start' : 'middle';
  return `<svg class="k-line2" viewBox="0 0 292 112" role="img" aria-label="${esc(d.map(x => x[0] + ' ' + miles(x[1]) + (o.unit || '')).join(', '))}"><path d="M10 88H282" stroke="#cdd3d7"/><path d="M${d.map((x, i) => X(i).toFixed(1) + ' ' + Y(x[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(on)}" cy="${Y(v[on])}" r="5" fill="var(--c)" stroke="#fff" stroke-width="2"/><text x="${an === 'end' ? 282 : an === 'start' ? 10 : X(on)}" y="${Math.max(13, Y(v[on]) - 11)}" text-anchor="${an}" font-size="14" font-weight="700" fill="#1d2327">${miles(v[on])}${esc(o.unit || '')}</text><text x="10" y="106" font-size="13" fill="#565e65">${esc(d[0][0])}</text><text x="282" y="106" font-size="13" fill="#565e65" text-anchor="end">${esc(d.at(-1)[0])}</text></svg>`; };
/* motion(html, {from, ms, curve, delay}): entra desde «from» hasta su sitio cada vez que se pinta. Con «reducir movimiento» aparece ya colocado */
let mv = 0;
const motion = (html, {from = 'opacity:0;transform:translateY(12px)', ms = 250, curve = 'ease-out', delay = 0} = {}) => { const c = 'x-mv' + (++mv); return `<style>.${c}{transition:all ${ms}ms ${curve} ${delay}ms;@starting-style{${from}}}</style><div class="${c}">${html}</div>`; };

/* ---------- Color y medidas (fórmula WCAG de luminancia relativa) ---------- */
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/* Cualquier color que entienda el navegador (rgb, oklch, color()…) a [r, g, b, alfa] */
let cx; const seenC = {};
const rgba = c => { if (/^rgba?\(/.test(c)) { const n = c.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; } if (seenC[c]) return seenC[c]; if (!cx) { const k = document.createElement('canvas'); k.width = k.height = 1; cx = k.getContext('2d', {willReadFrequently: true}); }
  cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return seenC[c] = [d[0], d[1], d[2], d[3] / 255]; };
const rgb = s => rgba(s).slice(0, 3);
const mixc = (top, under) => under.map((u, i) => top[i] * top[3] + u * (1 - top[3]));
/* Miles con punto y decimales con coma. Trunca: nunca redondea hacia el aprobado */
const miles = t => String(t).replace('.', ',').replace(/^(-?)(\d+)/, (_, g, n) => g + n.replace(/\B(?=(\d{3})+$)/g, '.'));
const num = (n, d = 2) => miles((Math.floor(n * 10 ** d + 1e-6) / 10 ** d).toFixed(d));
const hsl = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return `rgb(${f(0)},${f(8)},${f(4)})`; };
const cs = e => getComputedStyle(e);
const clear = c => rgba(c)[3] === 0;
const bgOf = e => { const L = []; for (; e; e = e.parentElement) { const c = rgba(cs(e).backgroundColor); if (c[3]) L.push(c); if (c[3] === 1) break; } return L.reverse().reduce((u, c) => mixc(c, u), [255, 255, 255]); };
const contrast = e => { const b = bgOf(e); return ratio(mixc(rgba(cs(e).color), b), b); };
const box = e => e.getBoundingClientRect();
const lh = e => parseFloat(cs(e).lineHeight) / parseFloat(cs(e).fontSize);
const px = n => Math.round(n) + ' px';
const charsPerLine = p => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; s.textContent = p.textContent.trim(); p.append(s); const n = p.clientWidth / (s.offsetWidth / s.textContent.length); s.remove(); return Math.round(n); };

/* GOALS: medidas numéricas para «tune» y «try»: (raíz, selector, selector2) => número */
const GOALS = {
  contrast: (r, a) => contrast(r.querySelector(a)),
  borderContrast: (r, a) => { const e = r.querySelector(a); return ratio(rgb(cs(e).borderTopColor), bgOf(e.parentElement)); },
  width: (r, a) => box(r.querySelector(a)).width, height: (r, a) => box(r.querySelector(a)).height,
  size: (r, a) => { const b = box(r.querySelector(a)); return Math.min(b.width, b.height); },
  gapY: (r, a, b) => box(r.querySelector(b)).top - box(r.querySelector(a)).bottom,
  gapX: (r, a, b) => box(r.querySelector(b)).left - box(r.querySelector(a)).right,
  offsetX: (r, a, b) => Math.abs(box(r.querySelector(a)).left - box(r.querySelector(b)).left),
  fontSize: (r, a) => parseFloat(cs(r.querySelector(a)).fontSize), fontWeight: (r, a) => +cs(r.querySelector(a)).fontWeight,
  fontRatio: (r, a, b) => parseFloat(cs(r.querySelector(a)).fontSize) / parseFloat(cs(r.querySelector(b)).fontSize),
  lineHeight: (r, a) => lh(r.querySelector(a)), chars: (r, a) => charsPerLine(r.querySelector(a))
};
/* MEASURES: medida de cada versión en «ab»: raíz => {t: texto, ok: cumple} */
const all = (r, s = '.hl') => [...r.querySelectorAll(s)];
const spread = (r, side) => { const x = all(r).map(e => box(e)[side]), d = Math.max(...x) - Math.min(...x); return {t: d < 1 ? 'Mismo borde' : 'Desvío de ' + px(d), ok: d < 1}; };
const MEASURES = {
  contrast: r => { const c = Math.min(...all(r).map(contrast)); return {t: 'Contraste ' + num(c) + ':1', ok: c >= 4.5}; },
  contrast3: r => { const c = Math.min(...all(r).map(e => clear(cs(e).borderTopColor) || !parseFloat(cs(e).borderTopWidth) ? contrast(e) : GOALS.borderContrast({querySelector: () => e}))); return {t: 'Contraste ' + num(c) + ':1', ok: c >= 3}; },
  gaps: r => { const i = GOALS.gapY(r, '.i1', '.i2'), o = GOALS.gapY(r, '.o1', '.o2'); return {t: `Dentro ${Math.round(i)}, fuera ${px(o)}`, ok: o >= 1.8 * i}; },
  edges: r => spread(r, 'left'), edgesR: r => spread(r, 'right'),
  fontRatio: r => { const a = GOALS.fontSize(r, '.hl'), b = GOALS.fontSize(r, '.base'); return {t: `${a} px frente a ${b} px`, ok: a / b >= 1.25}; },
  primaries: r => { const n = all(r, '.primary').length; return {t: n === 1 ? '1 acción principal' : n + ' acciones principales', ok: n === 1}; },
  size: r => { const z = all(r).map(box), w = Math.min(...z.map(b => b.width)), h = Math.min(...z.map(b => b.height)); return {t: `${Math.round(w)} × ${px(h)}`, ok: Math.min(w, h) >= 47.99}; },
  sep: r => { const g = GOALS.gapX(r, '.q1', '.q2'); return {t: 'Separación ' + px(g), ok: g >= 7.99}; },
  lineHeight: r => { const h = lh(r.querySelector('.hl')); return {t: 'Interlineado ' + num(h), ok: h >= 1.399 && h <= 1.601}; },
  fonts: r => { const n = new Set(all(r).map(e => cs(e).fontFamily)).size; return {t: n === 1 ? '1 tipografía' : n + ' tipografías', ok: n <= 2}; },
  styles: r => { const n = new Set(all(r).map(e => [cs(e).backgroundColor, cs(e).color, cs(e).borderRadius, Math.round(box(e).height)].join())).size; return {t: n === 1 ? '1 estilo' : n + ' estilos', ok: n === 1}; }
};
U.kit = {bars, line, motion, miles, rgba, ICONS, icon, esc, txt, quo, mock, fit, callouts, annotate, textRects, over, code, GOALS, MEASURES, contrast, ratio, rgb, bgOf, num, px, hsl, box, cs};
}
