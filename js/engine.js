/* UXPad · engine.js — estado, guardado, sincronización, sesiones y pantallas. No contiene contenido. */
{
const U = window.UXPAD, {icon, txt, esc, miles, mock, fit, callouts, code} = U.kit, G = U.games;
const M = U.manifest || {worlds: []}, W = U.worlds = U.worlds || {};
const ITEM = {}, CON = {}, UNIT = {};

/* ---------- Registro y carga perezosa de mundos ---------- */
U.registerWorld = w => {
  W[w.id] = w;
  w.concepts.forEach(c => { CON[c.id] = c; c.world = w.id; c.micro.drills.forEach(x => ITEM[x.id] = {x, w: w.id, role: 'drill'}); });
  w.units.forEach(u => { UNIT[u.id] = u; u.world = w.id; u.checks.forEach(x => ITEM[x.id] = {x, w: w.id, u: u.id, role: 'check'}); u.practice.forEach(x => ITEM[x.id] = {x, w: w.id, u: u.id, role: 'practice'}); });
};
U.concept = id => CON[id] || {name: id, rule: '', why: '', how: [], source: '', micro: {cards: [], drills: []}};
const ready = M.worlds.filter(w => w.ready), mw = id => M.worlds.find(w => w.id === id);
const loading = {};
const loadWorld = id => W[id] ? Promise.resolve(true) : loading[id] || (loading[id] = new Promise(res => {
  const s = document.createElement('script'); s.src = `data/${id}.js`; s.onload = () => res(!!W[id]); s.onerror = () => { delete loading[id]; s.remove(); res(false); }; document.head.append(s); }));
const worldOf = id => String(id).split('.')[0];
const load = (ids, cb) => { const a = [...new Set(ids)].filter(w => mw(w)?.ready), all = a.length; let n = a.filter(w => W[w]).length; cb && n < all && cb(n, all); return Promise.all(a.map(w => W[w] ? true : loadWorld(w).then(r => { n++; cb && cb(n, all); return r; }))); };

/* ---------- Estado. Todo se puede fusionar: por elemento gana lo más reciente; XP por dispositivo; días por unión ---------- */
const KEY = 'uxpad.v2', OLD = 'uxpad.v1', SETS = 'uxpad.v2.sets', DEV = 'uxpad.v2.dev';
const store = {mem: {}, ok: true,
  get(k) { try { const s = localStorage.getItem(k); if (s != null) return s; } catch (e) { this.ok = false; } return this.mem[k] ?? null; },
  set(k, s) { this.mem[k] = s; try { localStorage.setItem(k, s); this.ok = localStorage.getItem(k) === s; } catch (e) { this.ok = false; } }};
const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const today = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const dev = store.get(DEV) || 'd' + Math.random().toString(36).slice(2, 9); store.set(DEV, dev);
/* items[id] = [bien?, ms, caja (-1 = fuera del repaso), día de repaso, veces]; con[id] = [dominio 0-100, ms, veces]; units[id] = ms (lección aprendida); badges[mundo | 'final'] = [ms, %];
   conv[units] = ms (convalidada en la prueba de nivel); read[clave] = [leído?, ms]; place = [ms, {mundo: [aciertos, preguntas]}, [temas]]; fin = [ms, %, {mundo: […]}, [conceptos flojos]] */
const fresh = (reset = 0) => ({v: 2, reset, xp: {}, days: {}, items: {}, con: {}, units: {}, badges: {}, conv: {}, read: {}, place: null, fin: null});
const N = (x, d = 0) => Number.isFinite(x) ? x : d;
const clean = o => { const s = fresh(N(o?.reset)); if (!o || typeof o !== 'object') return s;
  const each = (k, f) => { for (const i in (o[k] || {})) { const v = f(o[k][i]); if (v != null && /^[\w.:-]{1,80}$/.test(i)) s[k][i] = v; } };
  each('xp', v => Math.max(0, Math.floor(N(v)))); each('days', v => v ? 1 : null); each('units', v => N(v) || null);
  each('items', v => Array.isArray(v) ? [v[0] ? 1 : 0, N(v[1]), Math.max(-1, Math.min(3, N(v[2], -1))), N(v[3]), N(v[4], 1)] : null);
  each('con', v => Array.isArray(v) ? [Math.max(0, Math.min(100, N(v[0]))), N(v[1]), N(v[2], 1)] : null); each('badges', v => Array.isArray(v) ? [N(v[0]), N(v[1])] : null); each('conv', v => N(v) || null); each('read', v => Array.isArray(v) ? [v[0] ? 1 : 0, N(v[1])] : null);
  const tally = m => Object.fromEntries(Object.entries(m && typeof m === 'object' ? m : {}).filter(([k, v]) => /^w\d\d$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, [N(v[0]), N(v[1])]])), idl = a => (Array.isArray(a) ? a : []).filter(x => /^w\d\d\.[\w-]+$/.test(x)).slice(0, 80);
  if (Array.isArray(o.place) && N(o.place[0])) s.place = [o.place[0], tally(o.place[1]), idl(o.place[2])]; if (Array.isArray(o.fin) && N(o.fin[0])) s.fin = [o.fin[0], N(o.fin[1]), tally(o.fin[2]), idl(o.fin[3])];
  return s; };
const merge = (a, b) => { if (a.reset !== b.reset) return clean(a.reset > b.reset ? a : b); const s = clean(a);
  for (const k in b.xp) s.xp[k] = Math.max(s.xp[k] || 0, b.xp[k]); Object.assign(s.days, b.days);
  for (const k in b.units) s.units[k] = Math.min(s.units[k] || Infinity, b.units[k]);
  for (const k in b.conv) s.conv[k] = Math.min(s.conv[k] || Infinity, b.conv[k]);
  for (const f of ['place', 'fin']) if (b[f] && (!s[f] || b[f][0] > s[f][0])) s[f] = b[f];
  for (const f of ['items', 'con', 'read']) for (const k in b[f]) { const x = s[f][k], y = b[f][k]; if (!x || y[1] > x[1] || (y[1] === x[1] && JSON.stringify(y) > JSON.stringify(x))) s[f][k] = y; }
  for (const k in b.badges) { const x = s.badges[k], y = b.badges[k]; if (!x || y[1] > x[1] || (y[1] === x[1] && y[0] < x[0])) s.badges[k] = y; }
  return s; };
/* Migración del prototipo: con1 -> w01.con1; en «Caza» el fallo h1.0 cuenta para la pantalla h1 */
const migrate = o => { const s = fresh(); if (!o) return s; const t = 1;
  if (N(o.xp) > 0) s.xp['v1'] = Math.floor(o.xp); const st = o.streak || {}; if (Number.isFinite(st.last)) for (let i = 0; i < Math.min(400, N(st.n)); i++) s.days[st.last - i] = 1;
  const seen = {}; for (const k in o.last || {}) { const id = 'w01.' + k.split('.')[0]; seen[id] = (seen[id] ?? 1) && (o.last[k] ? 1 : 0); }
  for (const id in seen) s.items[id] = [seen[id], t, -1, 0, 1];
  for (const k in o.q || {}) { const q = o.q[k]; if (q) s.items['w01.' + k] = [0, t, Math.min(3, N(q.b)), N(q.due), 1]; } return s; };
const boot0 = () => { const a = parse(store.get(KEY)); return a ? clean(a) : migrate(parse(store.get(OLD))); };
let S = boot0(), sets = parse(store.get(SETS)) || {}, R = null, view = 'home', arg = null;
const save = () => { const o = parse(store.get(KEY)); if (o) S = merge(S, clean(o)); store.set(KEY, JSON.stringify(S)); sync.push(); };
const saveSets = () => { const k = Object.keys(sets).sort((a, b) => sets[b].ts - sets[a].ts); k.slice(6).forEach(x => delete sets[x]); store.set(SETS, JSON.stringify(sets)); };
const xp = () => Object.values(S.xp).reduce((a, b) => a + b, 0), LV = 150, level = () => ({n: Math.floor(xp() / LV) + 1, in: xp() % LV});
const streak = () => { let d = today(), n = 0; if (!S.days[d]) d--; while (S.days[d]) { n++; d--; } return n; };
const mastery = id => Math.round(S.con[id]?.[0] || 0);
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;

/* ---------- Aprendizaje ---------- */
const GAP = [0, 1, 3, 7];
const leitner = (it, ok, review, t) => { // fallo: caja 0, hoy. Acierto en repaso: sube; tras la caja 3, sale.
  if (!ok) return [0, t]; if (!review || it[2] < 0) return [it[2], it[3]]; const b = it[2] + 1; return b > 3 ? [-1, 0] : [b, t + GAP[b]]; };
const later = o => Math.max(Date.now(), (o?.[1] || 0) + 1);
const bump = (c, ok, d) => { const m = S.con[c] || [0, 0, 0]; S.con[c] = [ok ? Math.min(100, m[0] + (100 - m[0]) * (.16 + .06 * d)) : m[0] * .65, later(m), m[2] + 1].map((v, i) => i ? v : Math.round(v * 10) / 10); };
const addXp = n => { S.xp[dev] = (S.xp[dev] || 0) + n; S.days[today()] = 1; };
const record = (x, r, kind) => { const it = S.items[x.id] || [0, 0, -1, 0, 0];
  const q = kind === 'X' || kind === 'P' ? [it[2], it[3]] : leitner(it, r.ok, kind === 'R', today()); S.items[x.id] = [r.ok ? 1 : 0, later(it), q[0], q[1], it[4] + 1];
  if (r.missed || r.hitc) { (r.hitc || []).forEach(c => bump(c, true, 1)); (r.missed || []).forEach(c => bump(c, false, 1)); } else bump(x.concept, r.ok, x.difficulty);
  const n = r.xp ?? (r.ok ? (kind === 'X' ? 5 : 10) : 0); addXp(n); save(); return n; };
const due = () => Object.keys(S.items).filter(k => S.items[k][2] >= 0 && S.items[k][3] <= today() && mw(worldOf(k))?.ready && (!W[worldOf(k)] || ITEM[k])).sort((a, b) => S.items[a][2] - S.items[b][2] || S.items[a][1] - S.items[b][1]);
const okItem = id => S.items[id]?.[0] === 1;

/* ---------- Sincronización con el espacio privado del jugador (db + user); si faltan, solo navegador ---------- */
const sync = {st: 'local', col: null, remote: null, busy: false, timer: 0, off: null,
  label: () => ({local: store.ok ? 'Guardado en este navegador' : 'Sin guardado: durará hasta que cierres', wait: 'Conectando con tu cuenta…', busy: 'Sincronizando…', ok: 'Sincronizado en tu cuenta', off: 'Sin conexión con tu cuenta. Guardado aquí', ro: 'Guardado solo en este navegador'})[sync.st],
  set(s) { sync.st = s; document.querySelectorAll('[data-sync]').forEach(e => e.textContent = sync.label()); },
  split() { const d = {base: {reset: S.reset, xp: S.xp, days: S.days, badges: S.badges}}; for (const f of ['place', 'fin']) if (S[f]) d.base[f] = S[f]; if (Object.keys(S.read).length) d.base.read = S.read;
    for (const f of ['items', 'con', 'units', 'conv']) for (const k in S[f]) { const w = 'p-' + worldOf(k); (d[w] = d[w] || {reset: S.reset, items: {}, con: {}, units: {}}, d[w][f] = d[w][f] || {})[k] = S[f][k]; } return d; },
  join(docs) { let s = fresh(); const r = Math.max(0, ...docs.map(d => N(d.reset))); s.reset = r; docs.filter(d => N(d.reset) === r).forEach(d => s = merge(s, clean(d))); return s; },
  async start() { if (!window.claude?.use) return; let db, user; try { [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); } catch (e) { return; }
    const id = db && user ? await user.id() : null; if (!id) return; sync.set('wait');
    const t = setTimeout(() => sync.st === 'wait' && sync.set('off'), 10000);
    sync.col = db.collection('data/users/' + id);
    sync.off = sync.col.onSnapshot(snap => { if (snap.metadata.fromCache) return; clearTimeout(t); const first = !sync.remote; sync.remote = {}; const docs = [];
      snap.docs.forEach(d => { const v = d.data(); if (d.id === 'base' || d.id.startsWith('p-')) { sync.remote[d.id] = canon(v); docs.push(v); } });
      if (docs.length) { const before = JSON.stringify(S); S = merge(S, sync.join(docs)); if (JSON.stringify(S) !== before) { store.set(KEY, JSON.stringify(S)); if (view !== 'play' && view !== 'end' && !document.querySelector('dialog[open]') && !app.contains(document.activeElement?.matches?.('input,textarea') ? document.activeElement : null)) go(view, arg, true); } }
      if (first || sync.st !== 'busy') sync.set('ok'); sync.push(); },
    e => { clearTimeout(t); sync.col = null; sync.set('off'); }); },
  push() { if (!sync.col || !sync.remote) return; clearTimeout(sync.timer); sync.timer = setTimeout(sync.flush, 1500); },
  async flush() { if (sync.busy || !sync.col || !sync.remote) return; const d = sync.split(), ch = Object.keys(d).filter(k => canon(d[k]) !== sync.remote[k] && (sync.remote[k] || k !== 'base' || xp() || S.reset || Object.keys(S.days).length));
    if (!ch.length) return sync.set('ok'); sync.busy = true; sync.set('busy');
    try { for (const k of ch) { await sync.col.doc(k).set(JSON.parse(JSON.stringify(d[k]))); sync.remote[k] = canon(d[k]); } sync.busy = false; sync.set('ok'); }
    catch (e) { sync.busy = false; if (e?.code === 'invalid_argument' || e?.code === 'quota_exceeded') { sync.off?.(); sync.col = null; sync.set('ro'); } else sync.set('off'); } }};
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);

/* ---------- Claude (sample): solo al pulsar; si no está, sus botones no existen ---------- */
let sample = null; const waiting = new Set();
const HIDE = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
const claudeError = e => { const c = e?.code; if (HIDE.includes(c)) { sample = null; waiting.forEach(f => f()); return 'Claude no está disponible aquí.'; }
  return c === 'rate_limited' ? 'Has llegado al límite por ahora. Prueba más tarde.' : c === 'session_expired' ? 'Tu sesión ha caducado. Vuelve a entrar en Claude.' : c === 'refused' ? 'Claude no puede responder a esto. Cambia el texto y prueba otra vez.' : c === 'invalid_json' ? 'La respuesta ha llegado incompleta. Puedes intentarlo otra vez.' : 'No se ha podido completar la respuesta. Puedes intentarlo otra vez.'; };
const startSample = async () => { try { sample = await window.claude?.use?.('sample') || null; } catch (e) { sample = null; } if (sample) waiting.forEach(f => f()); };
const tutor = (el, x, given) => { const c = U.concept(x.concept); el.innerHTML = `<div class="tut"><b>Otra forma de verlo</b><p role="status">Claude está pensando…</p><button class="b se" type="button">Parar</button></div>`;
  const p = el.querySelector('p'), b = el.querySelector('button'), ctl = new AbortController(); b.onclick = () => ctl.abort();
  sample(`Eres un tutor de diseño UX/UI. Explica el concepto de otra forma a un adulto que ha fallado un ejercicio y que viene de la hostelería y el marketing.\nConcepto: ${c.name}\nRegla: ${c.rule}\nPor qué: ${c.why}\nCómo se construye: ${c.how.join(' | ')}\nEjercicio (${G[x.type].n}): ${x.prompt || x.title || ''} ${x.context || ''} ${x.scenario || x.statement || x.original || ''}\nSu respuesta: ${given || 'incorrecta'}\nExplicación oficial: ${x.explain}\nEscribe en español de España, de tú, como máximo 90 palabras, texto corrido sin listas ni Markdown. Da un ejemplo concreto NUEVO. No inventes cifras, estudios ni fuentes que no estén arriba.`, {cache: false, signal: ctl.signal, onText: ({text}) => p.textContent = text})
    .then(r => { p.textContent = r.text; b.remove(); }).catch(e => { if (e?.code === 'cancelled') { p.textContent = e.text || 'Respuesta detenida.'; b.remove(); } else { const m = claudeError(e); p.textContent = (e?.code !== 'refused' && e?.text ? e.text + '\n' : '') + m; if (sample) { b.textContent = 'Intentarlo otra vez'; b.onclick = () => tutor(el, x, given); } else b.remove(); } }); };

/* ---------- Composición de sesiones. Un paso es una cadena: así se guarda y se retoma ----------
   L:tema:n tarjeta de lección · C:ejercicio comprobación · M:tema lección aprendida · I: práctica · R: repaso · E: examen
   desvío al fallar → K:concepto idea · D:concepto:n microtarjeta · H:concepto cómo construirlo · X:ejercicio mini · Y: mini repetido */
const noStreak = ids => { const T = id => ITEM[id].x.type, a = [...ids], out = []; while (a.length) { const n = out.length; let i = a.findIndex(id => !(n > 1 && T(out[n - 1]) === T(id) && T(out[n - 2]) === T(id))); if (i < 0) i = 0; out.push(a.splice(i, 1)[0]); } return out; };
const rank = id => { const s = S.items[id]; return !s || !s[1] || !s[4] ? 0 : s[0] ? 2 : 1; };
const choose = (ids, n) => U.mix(ids).sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? S.items[a][1] - S.items[b][1] : ITEM[a].x.difficulty - ITEM[b].x.difficulty)).slice(0, n);
/* varía de mecánica: coge por turnos de cada tipo */
const varied = (ids, n) => { const by = {}; choose(ids, 999).forEach(id => (by[ITEM[id].x.type] = by[ITEM[id].x.type] || []).push(id)); const out = [], ks = U.mix(Object.keys(by)); while (out.length < n && ks.some(k => by[k].length)) ks.forEach(k => { if (out.length < n && by[k].length) out.push(by[k].shift()); }); return noStreak(out.sort((a, b) => ITEM[a].x.difficulty - ITEM[b].x.difficulty)); };
const solo = id => ITEM[id].x.type !== 'challenge';
const lessonSteps = u => [...u.lesson.map((_, i) => `L:${u.id}:${i}`), ...(S.conv[u.id] ? [] : u.checks.map(x => 'C:' + x.id)), 'M:' + u.id];
const detour = c => [`K:${c}`, ...U.concept(c).micro.cards.map((_, i) => `D:${c}:${i}`), `H:${c}`, ...U.concept(c).micro.drills.map(x => 'X:' + x.id)];
const MK = {
  lesson: u => ({title: UNIT[u].title, steps: lessonSteps(UNIT[u])}),
  practice: u => ({title: 'Práctica: ' + UNIT[u].title, steps: varied(UNIT[u].practice.map(x => x.id).filter(solo), 8).map(i => 'I:' + i)}),
  item: id => ({title: ITEM[id].x.title || G[ITEM[id].x.type].n, steps: ['I:' + id]}),
  concept: c => ({title: CON[c].name, steps: detour(c)}),
  review: () => ({title: 'Repaso', steps: noStreak(due().filter(k => ITEM[k]).slice(0, 10)).map(i => 'R:' + i)}),
  arcade: a => { const [t, w] = a.split('|'); const ids = Object.keys(ITEM).filter(k => ITEM[k].role !== 'drill' && (w === 'all' || ITEM[k].w === w) && (t === 'mix' ? solo(k) : ITEM[k].x.type === t)); return {title: t === 'mix' ? 'Mezcla de juegos' : G[t].n, steps: (t === 'mix' ? varied(ids, 8) : choose(ids, G[t].size)).map(i => 'I:' + i)}; },
  placement: () => { const id = placeNext([]); return {title: 'Prueba de nivel', steps: id ? ['P:' + id] : []}; },
  final: () => ({title: 'Examen final', steps: finalPick().map(i => 'F:' + i)}),
  exam: w => { const pools = W[w].units.map(u => U.mix([...u.practice, ...u.checks].filter(x => x.type !== 'challenge' && !(x.type === 'rewrite' && x.mode === 'free')).map(x => x.id))), out = []; while (out.length < 20 && pools.some(p => p.length)) pools.forEach(p => { if (out.length < 20 && p.length) out.push(p.pop()); }); return {title: 'Examen: ' + W[w].title, steps: noStreak(U.mix(out)).map(i => 'E:' + i)}; },
  today: () => { const r = noStreak(due().filter(k => ITEM[k]).slice(0, 5)), n = nextLesson(), L = n && UNIT[n.arg] ? lessonSteps(UNIT[n.arg]) : [];
    const ok = k => ITEM[k].role === 'practice' && solo(k) && !r.includes(k), all = Object.keys(ITEM).filter(ok), low = all.filter(k => S.units[ITEM[k].u] || S.con[ITEM[k].x.concept]), pool = low.length >= 4 ? low : all.filter(k => !n || (L.length ? ITEM[k].u === n.arg : ITEM[k].w === n.w));
    /* los dos conceptos más flojos de cada sección del camino, para mezclar secciones */
    const by = {}; [...new Set(pool.map(k => ITEM[k].x.concept))].sort((a, b) => mastery(a) - mastery(b)).forEach(c => { const g = mw(worldOf(c)).group; (by[g] = by[g] || []).length < 2 && by[g].push(c); });
    let cs = Object.values(by).flat(); if (Object.keys(by).length < 2) cs = [...new Set(pool.map(k => ITEM[k].x.concept))].sort((a, b) => mastery(a) - mastery(b)).slice(0, 5); const want = L.length ? 4 : 8, first = Object.values(by).map(g => choose(pool.filter(k => ITEM[k].x.concept === g[0]), 1)[0]).filter(Boolean).slice(0, want);
    const mixd = noStreak([...first, ...varied(pool.filter(k => cs.includes(ITEM[k].x.concept) && !first.includes(k)), want - first.length)]);
    return {title: 'Sesión de hoy', steps: [...r.map(i => 'R:' + i), ...L, ...mixd.map(i => 'I:' + i)]}; }
};
/* Prueba de nivel: una pregunta por mundo; si se acierta, otra del MISMO tema (dos aciertos lo convalidan); si se falla, ese mundo para. Tope 30. */
const QUICK = ['name', 'myth', 'ab', 'pattern', 'sort', 'audit'], PMAX = 30, PMIN = 24;
const placeNext = res => { if (res.length >= PMAX) return null; const used = new Set(res.map(r => r.id)), st = {}; ready.forEach(w => st[w.id] = {w: w.id, n: 0, bad: 0, u: {}}); res.forEach(r => { const q = st[worldOf(r.id)], u = ITEM[r.id]?.u; if (!q || !u) return; q.n++; q.bad += !r.ok; q.last = u; (q.u[u] = q.u[u] || [0, 0])[r.ok ? 0 : 1]++; });
  const quick = u => u.practice.filter(x => QUICK.includes(x.type) && !used.has(x.id)), lastT = res.slice(-2).map(r => ITEM[r.id]?.x.type);
  const from = us => { const c = U.mix(us.flatMap(quick)); c.sort((a, b) => (rank(a.id) > 0) - (rank(b.id) > 0) || Math.abs(a.difficulty - 2) - Math.abs(b.difficulty - 2) || lastT.includes(a.type) - lastT.includes(b.type)); return c[0]?.id; };
  const fresh = q => { const us = W[q.w]?.units.filter(u => !q.u[u.id] && quick(u).length > 1) || []; const f = us.find(u => !S.units[u.id]) || us[0]; return f && from([f]); };
  const L = Object.values(st).filter(q => W[q.w]), open = q => q.last && q.u[q.last][0] === 1 && !q.u[q.last][1];
  for (const q of L.filter(q => !q.n)) { const id = fresh(q); if (id) return id; }
  for (const q of L.filter(q => !q.bad && open(q))) { const id = from([UNIT[q.last]]); if (id) return id; }
  if (res.length <= PMAX - 2) for (const q of L.filter(q => q.n && !q.bad).sort((a, b) => a.n - b.n)) { const id = fresh(q); if (id) return id; }
  if (res.length < PMIN) for (const q of L.filter(q => q.bad === 1 && q.n < 3).sort((a, b) => a.n - b.n)) { const id = fresh(q); if (id) return id; }
  return null; };
const placeDone = () => { const t = {}, u = {}; R.res.forEach(r => { const w = worldOf(r.id), k = ITEM[r.id].u; (t[w] = t[w] || [0, 0])[1]++; t[w][0] += r.ok ? 1 : 0; (u[k] = u[k] || [0, 0])[r.ok ? 0 : 1]++; });
  const conv = Object.keys(u).filter(k => u[k][0] >= 2 && !u[k][1] && !(S.units[k] && okPart(k))); conv.forEach((k, i) => { S.conv[k] = S.conv[k] || Date.now(); S.units[k] = S.units[k] || Date.now();
    varied(UNIT[k].practice.map(x => x.id).filter(solo), 3).forEach((id, j) => { if (!S.items[id]?.[4]) S.items[id] = [0, later(S.items[id]), 3, today() + 7 + i + j * 7, 0]; }); });
  S.place = [Date.now(), t, conv]; save(); };
const okPart = k => UNIT[k].practice.filter(x => okItem(x.id)).length >= UNIT[k].practice.length * .8;
/* Examen final: 40 preguntas repartidas según el tamaño de cada mundo. Sin mecánicas que enseñen el resultado al jugar */
const BLIND = x => !['challenge', 'hunt', 'match'].includes(x.type) && !(x.type === 'rewrite' && x.mode === 'free');
const finalPick = () => { const L = ready.filter(w => W[w.id]).map(w => ({w: w.id, k: w.units.reduce((a, u) => a + u.practice.length, 0)})), sum = L.reduce((a, q) => a + q.k, 0); L.forEach(q => { q.x = 40 * q.k / sum; q.n = Math.max(1, Math.floor(q.x)); });
  while (L.reduce((a, q) => a + q.n, 0) < 40) L.sort((a, b) => (b.x - b.n) - (a.x - a.n))[0].n++; while (L.reduce((a, q) => a + q.n, 0) > 40) L.sort((a, b) => (a.x - a.n) - (b.x - b.n)).find(q => q.n > 1).n--;
  return noStreak(U.mix(L.flatMap(q => { const pools = U.mix(W[q.w].units).map(u => U.mix(u.practice.filter(BLIND).map(x => x.id))), out = []; while (out.length < q.n && pools.some(p => p.length)) pools.forEach(p => { if (out.length < q.n && p.length) out.push(p.pop()); }); return out; }))); };
const finalDone = () => { const t = {}, weak = {}; R.res.forEach(r => { const w = worldOf(r.id); (t[w] = t[w] || [0, 0])[1]++; if (r.ok) t[w][0]++; else r.c.forEach(c => weak[c] = (weak[c] || 0) + 1); }); const ok = R.res.filter(r => r.ok).length, pc = Math.floor(100 * ok / R.res.length);
  S.fin = [Date.now(), pc, t, Object.keys(weak).sort((a, b) => weak[b] - weak[a] || mastery(a) - mastery(b))]; if (pc >= 80) { const o = S.badges.final; if (!o || pc > o[1]) S.badges.final = [Date.now(), pc]; addXp(100); } save(); };
/* Siguiente paso del camino recomendado, solo con el manifiesto */
const unitDone = u => S.conv[u.id] || u.practice.filter(okItem).length >= Math.ceil(u.practice.length * .8);
const nextLesson = () => { for (const w of ready) for (const u of w.units) if (!S.units[u.id]) return {arg: u.id, w: w.id}; return null; };
const nextStep = () => { for (const w of ready) { for (const u of w.units) { if (!S.units[u.id]) return {kind: 'lesson', arg: u.id, w: w.id, label: 'Lección: ' + u.title}; if (!unitDone(u)) return {kind: 'practice', arg: u.id, w: w.id, label: 'Práctica: ' + u.title}; } if (!S.badges[w.id]) return {kind: 'exam', arg: w.id, w: w.id, label: 'Examen: ' + w.title}; } return ready.length && !S.badges.final ? {kind: 'final', arg: '', label: 'Examen final'} : null; };
/* Solo se cargan los mundos que hacen falta: con 18, cargar todos en cada sesión sería lento en el móvil */
const worldsFor = (kind, a) => { const rd = ready.map(w => w.id); if (kind === 'placement' || kind === 'final') return rd; if (kind === 'review') return due().slice(0, 14).map(worldOf);
  if (kind === 'today') { const by = {}; [...new Set(Object.keys(S.units).map(worldOf))].filter(w => mw(w)?.ready).sort((x, y) => wPct(mw(x)) - wPct(mw(y))).forEach(w => by[mw(w).group] = by[mw(w).group] || w); return [...due().slice(0, 7).map(worldOf), nextLesson()?.w, ...Object.values(by)].filter(Boolean); }
  if (kind === 'arcade') { const [t, w] = a.split('|'); if (w !== 'all') return [w]; const has = U.mix(ready.filter(q => t === 'mix' || q.types[t])).map(q => q.id); return has.sort((x, y) => !!W[y] - !!W[x]).slice(0, Math.max(6, has.filter(x => W[x]).length)); }
  return [worldOf(a)]; };
const valid = s => s.split(':')[0] === 'L' || s[0] === 'M' ? !!UNIT[s.split(':')[1]] && (s[0] === 'M' || !!UNIT[s.split(':')[1]].lesson[s.split(':')[2]]) : 'KDH'.includes(s[0]) ? !!CON[s.split(':')[1]] : !!ITEM[s.slice(2)];
const start = async (kind, a = '', again) => { const key = kind + '/' + a; const old = sets[key]; busy(true); const ws = worldsFor(kind, a); let slow = false; const okw = await load(ws, (n, all) => { if (all > 3) { slow = true; hold(n < all ? `Preparando: ${n} de ${all} mundos` : ''); } }); busy(false); if (slow) hold('');
  if (ws.length && !okw.some(Boolean)) return toast('Este mundo está en preparación.');
  if (old && !again && Array.isArray(old.steps) && old.i < old.steps.length) { await load(old.steps.map(s => worldOf(s.slice(2)))); if (old.steps.every(valid)) { R = old; return go('play'); } }
  const m = MK[kind](a); if (!m.steps.length) return toast(kind === 'review' ? 'No tienes nada pendiente.' : 'Aún no hay ejercicios de este tipo aquí.');
  R = {key, kind, arg: a, title: m.title, steps: m.steps, i: 0, res: [], xp0: 0, ts: Date.now(), draft: {}}; keep(); go('play'); };
const keep = () => { if (!R) return; R.ts = Date.now(); if (R.i < R.steps.length) sets[R.key] = R; else delete sets[R.key]; saveSets(); };
const MAIN = 'ICRE';
const next = () => { R.i++; keep(); go(R.i < R.steps.length ? 'play' : 'end'); };

/* ---------- Pantallas ---------- */
const app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const say = t => document.getElementById('live').textContent = t;
let tt; const toast = U.toast = t => { const e = document.getElementById('toast'); e.textContent = t; clearTimeout(tt); tt = setTimeout(() => e.textContent = '', 2800); };
const hold = t => { clearTimeout(tt); document.getElementById('toast').textContent = t; };
const busy = b => app.toggleAttribute('aria-busy', b);
const paint = (h, keepPos) => { const y = scrollY; waiting.clear(); app.innerHTML = h; fit(app); if (keepPos) return scrollTo(0, y); scrollTo(0, 0); const t = $('h1'); if (t) { t.tabIndex = -1; t.focus({preventScroll: true}); } };
const bar = (p, l) => `<div class="bar" role="img" aria-label="${esc(l || p + ' %')}"><i style="width:${p}%"></i></div>`;
const tabs = () => `<nav class="tabs" aria-label="Secciones">${[['home', 'Inicio', 'home'], ['arcade', 'Arcade', 'bolt'], ['chuleta', 'Chuleta', 'book'], ['prog', 'Progreso', 'chart']].map(([v, n, i]) => `<button type="button" data-go="${v}" ${view === v ? 'aria-current="page"' : ''}>${icon(i)}${n}</button>`).join('')}</nav>`;
const head = t => `<header class="top"><button class="ib" type="button" data-go="home" aria-label="Volver al inicio">${icon('back')}</button><h1>${txt(t)}</h1></header>`;
const src = s => `<span class="src">${txt(s)}</span>`;
const groups = () => { const g = []; M.worlds.forEach(w => { if (g.at(-1)?.[0] !== w.group) g.push([w.group, []]); g.at(-1)[1].push(w); }); return g; };
/* Lecturas: la clave sale de la dirección o del título, así sobrevive a reordenar la lista */
const rkey = r => { let h = 5381; for (const c of r.url || r.title + '|' + r.author) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return 'r' + h.toString(36); };
const isRead = r => S.read[rkey(r)]?.[0] === 1;
const rdItem = r => { const k = rkey(r), on = isRead(r), url = /^https:\/\//.test(r.url || '') ? r.url : ''; return `<li><span class="gl">${icon(r.kind === 'libro' ? 'book' : 'link')}</span><div><b>${txt(r.title)}</b><span class="small">${r.kind === 'libro' ? 'Libro' : 'Web'}, ${txt(r.author)}</span><p>${txt(r.why)}</p><div class="row">${url ? `<a class="b se" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Abrir<span class="vh"> ${esc(r.title)}</span></a>` : ''}<button class="b se" type="button" data-read="${k}" aria-pressed="${on}">${icon(on ? 'check' : 'plus', 18)}<span>Leído</span></button></div></div></li>`; };
const reading = u => u.reading?.length ? `<section class="rd"><h2>Para profundizar</h2><ul>${u.reading.map(rdItem).join('')}</ul></section>` : '';
const wPct = w => avg((w.concepts || []).map(c => mastery(c.id)));
const ART = `<svg class="art" viewBox="0 0 348 150" role="img" aria-label="Tarjeta de reserva con cotas de diseño: botón de 48 píxeles, contraste 4,5 a 1 y margen de 16 píxeles" font-family="system-ui,sans-serif"><path d="M0 30H348M0 76H348M0 122H348M52 0V150M124 0V150M196 0V150M268 0V150" stroke="#1d4b58"/><rect x="66" y="12" width="196" height="136" rx="14" fill="#061f27"/><rect x="60" y="4" width="196" height="136" rx="14" fill="#fff"/><path d="M60 18a14 14 0 0 1 14-14H242a14 14 0 0 1 14 14V42H60z" fill="#e2774f"/><path d="M60 34Q158 18 256 34V42H60z" fill="#b9502c"/><ellipse cx="158" cy="25" rx="42" ry="11" fill="#7d3118"/><ellipse cx="158" cy="21" rx="42" ry="11" fill="#fff"/><ellipse cx="158" cy="20" rx="30" ry="7" fill="#f3ea5c"/><path d="M139 20q9-7 18-1t20-2q-7 9-20 8t-18-5z" fill="#0a6245"/><text x="76" y="62" font-size="15" font-weight="700" fill="#0d2a33">Cena para dos</text><text x="76" y="79" font-size="13" fill="#4a5f66">Sábado, 21:00</text><rect x="76" y="87" width="164" height="42" rx="9" fill="#0b3440"/><text x="158" y="113" font-size="14" font-weight="600" fill="#fff" text-anchor="middle">Reservar mesa</text><g stroke="#f3ea5c" stroke-width="2" fill="none"><path d="M264 87H284M264 129H284M274 87V129M192 75H284"/><circle cx="188" cy="75" r="3" fill="#f3ea5c"/><path d="M60 101V115M76 101V115M44 108H76"/></g><g fill="#f3ea5c" font-size="14" font-weight="600"><text x="290" y="113">48 px</text><text x="290" y="80">4,5:1</text><text x="4" y="113">16 px</text></g></svg>`;
const date = t => new Date(t).toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const conCard = (c, w) => `<details class="ch"><summary><span><b>${txt(c.name)}</b><span>${txt(c.rule)}</span>${w ? `<span class="small">${txt(w)}</span>` : ''}</span>${icon('down', 20)}</summary><h3>Por qué</h3><p>${txt(c.why)}</p><h3>Cómo construirlo</h3><ul>${c.how.map(h => `<li>${txt(h)}</li>`).join('')}</ul>${src(c.source)}<button class="b se" type="button" data-start="concept" data-arg="${c.id}">Repasar con ejemplos</button></details>`;
/* 3 = en el nombre, 2 = en la regla, 1 = en el resto; 0 = no está */
const score = (c, t) => { const q = c._q = c._q || [norm(c.name), norm(c.rule), norm([c.why, ...c.how, c.source].join(' '))], all = q.join(' '); if (!t.every(x => all.includes(x))) return 0; const at = f => t.every(x => f.includes(x)); return at(q[0]) ? 3 + (q[0].split(/[^a-z0-9]+/).some(p => p.startsWith(t[0])) ? .5 : 0) : at(q[1]) || at(q[0] + ' ' + q[1]) ? 2 : 1; };
/* Secciones plegadas que cargan sus mundos al abrirse (Chuleta y Biblioteca) */
const lazyGroups = (count, unit, body) => groups().map(([g, ws]) => { const r = ws.filter(w => w.ready), n = r.reduce((a, w) => a + count(w), 0); return n ? `<details class="gr" data-g="${esc(g)}"><summary><span><b>${txt(g)}</b><span class="small">${n} ${unit}</span></span>${icon('down', 20)}</summary><div class="grb"></div></details>` : ''; }).join('');
const bindGroups = body => $$('.gr').forEach(d => d.ontoggle = async () => { const b = d.querySelector('.grb'); if (!d.open || b.dataset.ok) return; const ws = groups().find(([g]) => g === d.dataset.g)[1].filter(w => w.ready); await load(ws.map(w => w.id), (n, all) => { if (n < all) b.innerHTML = `<p class="small" role="status">Cargando ${n} de ${all} mundos…</p>`; }); if (!b.isConnected || b.dataset.ok) return; b.dataset.ok = 1; b.innerHTML = ws.map(w => W[w.id] ? body(w, W[w.id]) : `<p class="small">No se ha podido cargar «${txt(w.title)}».</p>`).join(''); });
const KN = {lesson: 'Lección', practice: 'Práctica', exam: 'Examen', today: 'Sesión de hoy', review: 'Repaso', arcade: 'Arcade', concept: 'Concepto', item: 'Ejercicio'};
const finCard = () => { const n = ready.filter(w => S.badges[w.id]).length, b = S.badges.final, all = n === ready.length; return ready.length ? `<div class="fin ${b || all ? 'on' : ''}">${icon(b ? 'medal' : all ? 'flag' : 'lock', 28)}<div><h3>Examen final</h3><p>${b ? `Aprobado con un ${b[1]} %.` : all ? 'Has aprobado todos los mundos. Es tu momento.' : `Has aprobado ${n} de ${ready.length} exámenes de mundo. Puedes hacerlo cuando quieras.`}</p></div><button class="b ${all && !b ? 'lm' : 'se'}" type="button" data-start="final">${S.fin ? 'Repetir el examen' : 'Hacer el examen final'}</button>${S.fin ? '<button class="b se" type="button" data-go="final">Ver el último resultado</button>' : ''}${b ? '<button class="b se" type="button" data-go="cert">Ver certificado</button>' : ''}</div>` : ''; };
const V = {
home(k) { const l = level(), st = streak(), d = due().length, n = nextStep(), last = Object.values(sets).filter(s => s.i < s.steps.length).sort((a, b) => b.ts - a.ts)[0];
  paint(`<section><header class="hero"><h1>UXPad</h1><p>Aprende UX y UI construyendo, fallando y entendiendo por qué.</p>${ART}
  <div class="stat"><span><b>Nivel ${l.n}</b></span><span>${icon('calendar', 20)}${st ? `Racha: ${st} ${st === 1 ? 'día' : 'días'}` : 'Empieza hoy tu racha'}</span>${bar(100 * l.in / LV, `${l.in} de ${LV} XP`)}</div>
  ${last ? `<button class="b lm two" type="button" data-resume="${esc(last.key)}"><span>Seguir donde lo dejaste<small>${txt(last.title)}</small></span></button>` : n ? `<button class="b lm two" type="button" data-start="${n.kind}" data-arg="${n.arg}"><span>${Object.keys(S.units).length ? 'Continuar' : 'Empezar'}<small>${txt(n.label)}</small></span></button>` : `<button class="b lm" type="button" data-start="arcade" data-arg="mix|all">Mantener la forma</button>`}${!xp() && !S.place && !last ? '<button class="b gh" type="button" data-start="placement">Ya sé algo: hacer la prueba de nivel</button>' : ''}</header>
  <div class="in"><div class="list">
  ${last && n && last.key !== n.kind + '/' + n.arg ? `<button class="mode" type="button" data-start="${n.kind}" data-arg="${n.arg}"><span class="gl">${icon('flag')}</span><span><h3>Continuar el camino</h3><span class="small">${txt(n.label)}</span></span></button>` : ''}
  <button class="mode" type="button" data-start="today"><span class="gl">${icon('calendar')}</span><span><h3>Sesión de hoy</h3><span class="small">Unos 10 minutos: repaso, algo nuevo y juegos mezclados</span></span></button>
  <button class="mode" type="button" data-start="review"><span class="gl">${icon('repeat')}</span><span><h3>Repaso</h3><span class="small">${d ? `${d} ${d === 1 ? 'ejercicio pendiente' : 'ejercicios pendientes'}` : 'Nada pendiente. Aquí vuelve lo que fallas.'}</span></span>${d ? `<span class="cnt">${d}</span>` : ''}</button>
  <button class="mode" type="button" data-go="arcade"><span class="gl">${icon('bolt')}</span><span><h3>Arcade</h3><span class="small">Elige entre ${Object.keys(G).length} tipos de juego</span></span></button></div>
  <h2 class="sec">Tu camino</h2>${groups().map(([g, ws]) => `<h3 class="grp">${txt(g)}</h3><ol class="path">${ws.map(w => `<li>${w.ready ? `<button type="button" data-go="world" data-arg="${w.id}"><b class="wn ${S.badges[w.id] ? 'done' : ''}">${S.badges[w.id] ? icon('check', 20) : w.path}</b><span><b>${txt(w.title)}</b><span class="small">${w.units.filter(u => S.units[u.id]).length} de ${w.units.length} lecciones, dominio ${wPct(w)} %</span></span>${icon('next', 20)}</button>` : `<div><b class="wn">${w.path}</b><span><b>${txt(w.title)}</b><span class="small">En preparación</span></span></div>`}</li>`).join('')}</ol>`).join('')}
  ${finCard()}
  <p class="small" data-sync style="margin-top:16px">${sync.label()}</p></div>${tabs()}</section>`, k); },
world(k) { const w = mw(arg); if (!w?.ready) return go('home'); const ch = [];
  paint(`<section>${head(`${w.path}. ${w.title}`)}<div class="in" style="padding-top:4px"><p>${txt(w.summary)}</p><div style="margin:14px 0 4px">${bar(wPct(w))}</div><p class="small">Dominio del mundo: ${wPct(w)} %</p>
  <ol class="units">${w.units.map((u, i) => { const L = S.units[u.id], p = u.practice.filter(okItem).length; (u.challenges || []).forEach(c => ch.push(c)); const cv = S.conv[u.id]; return `<li class="${u.kind === 'caso' ? 'cu' : ''}">${u.kind === 'caso' || cv ? `<div class="row">${u.kind === 'caso' ? '<span class="caso">Caso</span>' : ''}${cv ? '<span class="caso cv">Convalidado</span>' : ''}</div>` : ''}<h2>${i + 1}. ${txt(u.title)}</h2><p class="small">${txt(u.goal)}</p><div class="row"><button class="b ${L ? 'se' : 'pr'}" type="button" data-start="lesson" data-arg="${u.id}">${cv ? 'Leer lección' : L ? icon('check', 18) + 'Repetir lección' : 'Ver lección'}</button><button class="b ${L && !unitDone(u) ? 'pr' : 'se'}" type="button" data-start="practice" data-arg="${u.id}">Practicar</button></div><p class="small">${p} de ${u.practice.length} ejercicios superados</p></li>`; }).join('')}</ol>
  ${ch.length ? `<h2 class="sec">Retos en tu proyecto</h2><div class="list">${ch.map(c => `<button class="mode" type="button" data-start="item" data-arg="${c.id}"><span class="gl">${icon(okItem(c.id) ? 'check' : 'flag')}</span><span><h3>${txt(c.title)}</h3><span class="small">${okItem(c.id) ? 'Hecho' : `Unos ${c.minutes} minutos`}</span></span></button>`).join('')}</div>` : ''}
  <h2 class="sec">Examen del mundo</h2><p>20 ejercicios mezclados. Con un 80 % consigues la insignia «${txt(w.badge)}».${S.badges[w.id] ? ` **Tu mejor nota: ${S.badges[w.id][1]} %.**`.replace(/\*\*/g, '') : ''}</p><button class="b ${S.badges[w.id] ? 'se' : 'pr'}" style="margin-top:12px" type="button" data-start="exam" data-arg="${w.id}">${S.badges[w.id] ? 'Repetir el examen' : 'Hacer el examen'}</button></div>${tabs()}</section>`, k); },
arcade(k) { const f = V.f || 'all', cnt = t => (f === 'all' ? ready : ready.filter(w => w.id === f)).reduce((a, w) => a + (t === 'mix' ? Object.values(w.types).reduce((x, y) => x + y, 0) : w.types[t] || 0), 0);
  paint(`<section>${head('Arcade')}<div class="in" style="padding-top:0"><label class="fl" for="fw">Mundo<select id="fw"><option value="all">Todos los mundos</option>${ready.map(w => `<option value="${w.id}" ${f === w.id ? 'selected' : ''}>${w.path}. ${txt(w.title)}</option>`).join('')}</select></label>
  <button class="b pr" type="button" data-start="arcade" data-arg="mix|${f}">Mezclar todos los juegos</button><div class="list">${Object.entries(G).filter(([t]) => cnt(t)).map(([t, g]) => `<button class="mode" type="button" data-start="arcade" data-arg="${t}|${f}"><span class="gl">${icon(g.i)}</span><span><h3>${g.n}</h3><span class="small">${g.d}</span></span><span class="small">${cnt(t)}</span></button>`).join('')}</div></div>${tabs()}</section>`, k);
  $('#fw').onchange = e => { V.f = e.target.value; go('arcade', null, true); $('#fw').focus(); }; },
chuleta(k) { const total = ready.reduce((a, w) => a + w.concepts.length, 0);
  paint(`<section>${head('Chuleta')}<div class="in" style="padding-top:0"><label class="fl" for="q">Buscar una regla<input id="q" type="search" autocomplete="off" placeholder="Por ejemplo, contraste" value="${esc(V.q || '')}"></label><p class="small" id="qn" role="status"></p><div id="qr"></div><div id="qg">${lazyGroups(w => w.concepts.length, 'reglas')}<button class="mode" style="margin-top:20px" type="button" data-go="biblio"><span class="gl">${icon('book')}</span><span><h3>Biblioteca</h3><span class="small">Libros y webs para profundizar</span></span></button></div></div>${tabs()}</section>`, k);
  bindGroups((w, d) => `<h3 class="grp">${w.path}. ${txt(w.title)}</h3>${d.concepts.map(c => conCard(c)).join('')}`);
  let max = 30, job = 0; const show = (t, wait) => { const L = ready.filter(w => W[w.id]).flatMap(w => W[w.id].concepts.map(c => ({c, w, p: score(c, t)}))).filter(x => x.p).sort((a, b) => b.p - a.p || a.w.path - b.w.path), by = L.filter(x => x.p >= 3).length;
    $('#qn').textContent = (L.length ? `${L.length} ${L.length === 1 ? 'regla' : 'reglas'}${by && by < L.length ? `, ${by} por el nombre` : ''}` : wait ? '' : 'No hay reglas con esas palabras. Prueba con una sola.') + (wait ? `${L.length ? '. ' : ''}Buscando: ${wait} mundos…` : '');
    $('#qr').innerHTML = L.slice(0, max).map(x => conCard(x.c, x.w.title)).join('') + (L.length > max ? `<button class="b se" type="button" id="mas">Ver ${Math.min(30, L.length - max)} más</button>` : ''); if ($('#mas')) $('#mas').onclick = () => { max += 30; show(t); }; };
  const f = async () => { const me = ++job, t = norm(V.q = $('#q').value).trim().split(/\s+/).filter(Boolean); max = 30; $('#qg').hidden = !!t.length; if (!t.length) { $('#qr').innerHTML = ''; $('#qn').textContent = `${total} reglas en ${ready.length} mundos`; return; }
    const live = () => me === job && $('#qr'); await load(ready.map(w => w.id), (n, all) => live() && show(t, n < all ? `${n} de ${all}` : '')); if (live()) show(t); };
  $('#q').oninput = f; f(); },
biblio(k) { const tot = ready.reduce((a, w) => a + (w.reads || 0), 0);
  paint(`<section>${head('Biblioteca')}<div class="in" style="padding-top:4px"><p>Libros y webs para ir más allá de cada lección. Marca lo que vayas leyendo.</p><p class="small" style="margin-top:6px">${tot ? `${tot} lecturas. Has leído <span id="rn">${Object.values(S.read).filter(r => r[0]).length}</span>.` : 'Aún no hay lecturas. Llegarán con los próximos temas.'}</p>${lazyGroups(w => w.reads || 0, 'lecturas')}</div>${tabs()}</section>`, k);
  bindGroups((w, d) => { const rs = d.units.flatMap(u => u.reading || []).filter((r, i, a) => a.findIndex(q => rkey(q) === rkey(r)) === i); return rs.length ? `<h3 class="grp">${w.path}. ${txt(w.title)}</h3><ul class="rd">${rs.map(rdItem).join('')}</ul>` : ''; }); const g = $('.gr'); if (g) g.open = true; },
place(k) { const p = S.place; if (!p) return go('prog'); const n = nextStep(), lab = ([ok, q]) => ok === q && q > 1 ? 'Buen nivel' : ok === q ? 'Pinta bien' : ok ? 'Base con huecos' : 'Por empezar';
  paint(`<section><div class="score"><h1 style="margin-top:0">Tu punto de partida</h1><p>${p[2].length ? `Has convalidado ${p[2].length} ${p[2].length === 1 ? 'tema' : 'temas'}. Puedes leer sus lecciones cuando quieras.` : 'Ningún tema convalidado: empieza con calma, desde el principio.'}</p></div><div class="in" style="flex:1"><h2 class="sec" style="margin-top:0">Por mundo</h2><p class="small">Es una estimación con pocas preguntas de cada mundo. Un tema se convalida con dos aciertos y ningún fallo.</p><ul class="res2">${ready.filter(w => p[1][w.id]).map(w => { const q = p[1][w.id], c = w.units.filter(u => p[2].includes(u.id)); return `<li><button type="button" data-go="world" data-arg="${w.id}"><span><b>${txt(w.title)}</b><span class="small">${lab(q)}: ${q[0]} de ${q[1]}</span>${c.map(u => `<span class="small ok">Convalidado: ${txt(u.title)}</span>`).join('')}</span>${icon('next', 20)}</button></li>`; }).join('')}</ul></div>
  <div class="sheet">${n ? `<button class="b pr two" type="button" data-start="${n.kind}" data-arg="${n.arg}"><span>Empezar por aquí<small>${txt(n.label)}</small></span></button>` : ''}<button class="b se" type="button" data-go="home">Ir al inicio</button></div></section>`, k); },
final(k) { const f = S.fin; if (!f) return go('prog'); const pass = f[1] >= 80, tot = Object.values(f[2]).reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]), cn = c => ready.flatMap(w => w.concepts).find(q => q.id === c)?.name;
  paint(`<section><div class="score"><strong>${f[1]} %</strong><h1>${pass ? 'Examen final aprobado' : 'Aún no: necesitas un 80 %'}</h1><p>${tot[0]} de ${tot[1]} respuestas correctas, ${date(f[0])}</p></div><div class="in" style="flex:1"><h2 class="sec" style="margin-top:0">Resultado por mundo</h2><ul class="res2">${ready.filter(w => f[2][w.id]).sort((a, b) => f[2][a.id][0] / f[2][a.id][1] - f[2][b.id][0] / f[2][b.id][1] || a.path - b.path).map(w => { const q = f[2][w.id]; return `<li><div class="rw"><b>${txt(w.title)}</b><b>${q[0]} de ${q[1]}</b></div>${bar(100 * q[0] / q[1], `${q[0]} de ${q[1]}`)}${f[3].filter(c => worldOf(c) === w.id && cn(c)).slice(0, 3).map(c => `<button class="b se" type="button" data-start="concept" data-arg="${c}"><span>Repasar: ${txt(cn(c))}</span></button>`).join('')}</li>`; }).join('')}</ul></div>
  <div class="sheet">${S.badges.final ? '<button class="b pr" type="button" data-go="cert">Ver certificado</button>' : '<button class="b pr" type="button" data-start="review">Repasar lo fallado</button>'}<button class="b se" type="button" data-go="home">Volver al inicio</button></div></section>`, k); },
cert(k) { const c = S.badges.final; if (!c) return go('prog'); paint(`<section>${head('Certificado')}<div class="in" style="padding-top:4px"><div class="cert"><p>Certificado UXPad</p>${icon('medal', 72)}<h2>Diseño UX y UI</h2><p>Examen final superado con</p><strong>${c[1]} %</strong><p>${date(c[0])}</p><p class="cs">40 preguntas de ${ready.length} mundos. Nivel ${level().n}, ${miles(xp())} XP.</p></div><p class="small" style="margin-top:14px">Haz una captura para guardarlo. Es un reconocimiento de esta aplicación, no un título oficial.</p></div>${tabs()}</section>`, k); },
prog(k) { const l = level(), q = [0, 1, 2, 3].map(b => Object.values(S.items).filter(x => x[2] === b).length);
  paint(`<section>${head('Progreso')}<div class="in" style="padding-top:6px"><div class="fig"><div><b>${l.n}</b><span>Nivel</span></div><div><b>${miles(xp())}</b><span>XP en total</span></div><div><b>${streak()}</b><span>${streak() === 1 ? 'día' : 'días'} de racha</span></div></div>
  <h2 class="sec">Insignias</h2><div class="bdg">${M.worlds.map(w => `<div class="${S.badges[w.id] ? 'got' : ''}">${icon(S.badges[w.id] ? 'medal' : 'lock', 26)}<span>${txt(w.badge || w.title)}</span><small>${S.badges[w.id] ? S.badges[w.id][1] + ' %' : 'Mundo ' + w.path}</small></div>`).join('')}</div>
  <h2 class="sec">Pruebas</h2><div class="list" style="margin-top:0"><button class="mode" type="button" data-start="placement"><span class="gl">${icon('target')}</span><span><h3>Prueba de nivel</h3><span class="small">${S.place ? `Hecha el ${date(S.place[0])}. Puedes repetirla.` : 'Hasta 30 preguntas para saber por dónde empezar'}</span></span></button>${S.place ? '<button class="b se" type="button" data-go="place">Ver mi resultado</button>' : ''}<button class="mode" type="button" data-go="biblio"><span class="gl">${icon('book')}</span><span><h3>Biblioteca</h3><span class="small">Libros y webs para profundizar</span></span></button></div>${finCard()}
  <h2 class="sec">Dominio por concepto</h2>${ready.map(w => `<details class="ch" ${ready.length < 3 ? 'open' : ''}><summary><span><b>${w.path}. ${txt(w.title)}</b><span>${wPct(w)} %</span></span>${icon('down', 20)}</summary><ul class="mst">${w.concepts.map(c => `<li><button type="button" data-start="concept" data-arg="${c.id}"><span>${txt(c.name)}</span><b>${mastery(c.id)} %</b>${bar(mastery(c.id))}</button></li>`).join('')}</ul></details>`).join('')}
  <h2 class="sec">Cola de repaso</h2><div class="bx">${['Hoy', '1 día', '3 días', '7 días'].map((n, i) => `<div><b>${q[i]}</b>${n}</div>`).join('')}</div><p class="small" style="margin-top:10px">Lo que fallas vuelve hoy. Cada acierto en el repaso alarga la espera; un fallo lo devuelve al principio.</p>
  <h2 class="sec">Tus datos</h2><p class="small" data-sync style="margin-bottom:12px">${sync.label()}</p><button class="b dg" type="button" id="reset">Reiniciar progreso</button></div>${tabs()}</section>`, k); },
play() { const s = R.steps[R.i], [k, a, b] = s.split(':'), main = new Set(R.steps.filter(x => 'LICREPF'.includes(x[0]))).size, seen = new Set(R.steps.slice(0, R.i + 1).filter(x => 'LICREPF'.includes(x[0]))).size, off = 'KDHXY'.includes(k) && R.kind !== 'concept';
  const pc = R.kind === 'concept' ? 100 * R.i / R.steps.length : R.kind === 'placement' ? 100 * R.i / PMAX : main ? 100 * Math.max(0, seen - 1) / main : 100 * R.i / R.steps.length;
  paint(`<section class="game"><header class="top"><button class="ib" type="button" data-leave aria-label="Salir y guardar">${icon('x')}</button>${bar(pc, 'Avance')}<b>${R.kind === 'concept' ? `${R.i + 1} de ${R.steps.length}` : R.kind === 'placement' ? `${R.i + 1}, máx. ${PMAX}` : main ? `${Math.max(1, seen)} de ${main}` : `${R.i + 1} de ${R.steps.length}`}</b></header>${off ? `<p class="off">Entendiendo: ${txt(U.concept('KDH'.includes(k) ? a : ITEM[s.slice(2)].x.concept).name)}</p>` : ''}<div id="stage"></div><div id="fb"></div><div class="sheet"></div></section>`);
  if ('LDKHM'.includes(k)) card(k, a, b); else item(s.slice(2), k); },
end() { if (R.kind === 'placement') { if (!R.paid) { R.paid = 1; placeDone(); } return go('place'); } if (R.kind === 'final') { if (!R.paid) { R.paid = 1; finalDone(); } return go('final'); }
  const rs = Object.values(Object.fromEntries(R.res.filter(r => R.kind === 'concept' || !'XY'.includes(r.k)).reverse().map(r => [r.id, r]))), n = rs.length, ok = rs.filter(r => r.ok).length, bad = [...new Set(rs.filter(r => !r.ok).flatMap(r => r.c))], pc = n ? Math.floor(100 * ok / n) : 100, ex = R.kind === 'exam', pass = pc >= 80, u = R.kind === 'lesson' ? R.arg : null;
  if (ex && pass && !R.paid) { R.paid = 1; const o = S.badges[R.arg]; if (!o || pc > o[1]) S.badges[R.arg] = [Date.now(), pc]; addXp(50); R.xp0 += 50; save(); }
  const title = ex ? (pass ? `Insignia conseguida: ${W[R.arg].badge}` : 'Aún no: necesitas un 80 %') : u ? 'Lección aprendida' : R.kind === 'concept' ? 'Concepto repasado' : pc === 100 ? 'Ronda perfecta' : pc >= 60 ? 'Buen ojo' : 'Buen material para repasar';
  const nx = nextStep(), same = R.kind === 'arcade' || R.kind === 'practice' || (R.kind === 'review' && due().length);
  paint(`<section><div class="score"><strong>${ex ? pc + ' %' : n ? `${ok}/${n}` : icon('check', 72)}</strong><h1>${txt(title)}</h1><p>+${R.xp0} XP en ${txt(R.title)}</p></div><div class="in" style="flex:1">${caseSum(rs)}${bad.length ? `<h2 class="sec" style="margin-top:4px">Para entender mejor</h2>${bad.map(c => `<article class="ch open"><h3>${txt(CON[c].name)}</h3><p>${txt(CON[c].rule)}</p><button class="b se" type="button" data-start="concept" data-arg="${c}">Entender por qué</button></article>`).join('')}` : `<p>${n ? 'No has fallado nada.' : 'Ya puedes aplicarlo.'} ${nx ? 'Tu siguiente paso: ' + txt(nx.label) + '.' : ''}</p>`}</div>
  <div class="sheet">${same ? `<button class="b pr" type="button" data-start="${R.kind}" data-arg="${esc(R.arg)}">${R.kind === 'review' ? 'Seguir repasando' : 'Otra ronda'}</button>` : u ? `<button class="b pr" type="button" data-start="practice" data-arg="${u}">Practicar lo aprendido</button>` : nx && !(ex && !pass) ? `<button class="b pr" type="button" data-start="${nx.kind}" data-arg="${nx.arg}">Continuar el camino</button>` : ''}<button class="b se" type="button" data-go="home">Volver al inicio</button></div></section>`); }
};
/* Al terminar un caso: qué conceptos ha puesto en juego */
const caseSum = rs => { const u = /^(lesson|practice)$/.test(R.kind) && UNIT[R.arg]; if (!u || u.kind !== 'caso') return ''; const all = [...new Set([...u.checks, ...u.practice].map(x => x.concept))].filter(c => CON[c]), now = {}; rs.forEach(r => { const c = ITEM[r.id].x.concept; (now[c] = now[c] || [0, 0])[1]++; now[c][0] += r.ok ? 1 : 0; });
  return `<h2 class="sec" style="margin-top:4px">Lo que has trabajado en este caso</h2><p class="small">${Object.keys(now).length} de los ${all.length} conceptos del caso en esta ronda.</p><ul class="mst csum">${all.sort((a, b) => !!now[b] - !!now[a]).map(c => `<li><button type="button" data-start="concept" data-arg="${c}"><span>${txt(CON[c].name)}<span class="small"> ${now[c] ? `Aciertos: ${now[c][0]} de ${now[c][1]}` : 'Aún sin practicar aquí'}</span></span><b>${mastery(c)} %</b>${bar(mastery(c))}</button></li>`).join('')}</ul>`; };
const sheet = h => { const e = $('.sheet'); e.innerHTML = h; };
const nextBtn = t => `<button class="b pr" type="button" id="next">${t || (R.i + 1 < R.steps.length || R.kind === 'placement' ? 'Siguiente' : 'Ver resultado')}</button>`;

/* ---------- Tarjetas de teoría ---------- */
const CARD = {
  text: c => `<h1>${txt(c.title)}</h1><div class="pv" inert>${mock(c.html)}</div><p>${txt(c.text)}</p>`,
  example: c => `<h1>${txt(c.title)}</h1>${c.text ? `<p>${txt(c.text)}</p>` : ''}${['bad', 'good'].map(k => `<div class="annw"><div class="pn shown ${k === 'good' ? 'good' : 'worse'}"><div class="ph">${icon(k === 'good' ? 'check' : 'x', 18)}<b>${txt(c[k].label || (k === 'good' ? 'Bien' : 'Mal'))}</b></div><div class="ex" inert>${mock(c[k].html)}</div></div></div><ol class="notes">${c[k].notes.map((n, i) => `<li><i>${i + 1}</i><span>${txt(n)}</span></li>`).join('')}</ol>`).join('')}`,
  build: c => `<p class="small">Cómo construirlo</p><h1>${txt(c.title)}</h1><div class="pv" inert>${mock(c.html)}</div><ol class="steps">${c.steps.map(s => `<li><span>${txt(s)}</span></li>`).join('')}</ol>${c.code ? code(c.code) : ''}`,
  try: c => `<p class="small">Pruébalo</p><h1>${txt(c.title)}</h1><p>${txt(c.text)}</p>${c.tap ? `<div class="pv tapv">${mock(c.tap.html)}</div><p class="case" role="status" id="rep">Toca una zona de la pantalla.</p>` : '<div id="sl"></div>'}`,
  key: c => `<div class="key"><p>Quédate con esto</p>${c.num ? `<strong style="font-size:${Math.min(44, Math.max(22, Math.floor(272 / (.62 * Math.max(...c.num.split(/\s+/).map(q => q.length))))))}px">${txt(c.num)}</strong>` : ''}<h1>${txt(c.text)}</h1></div>`
};
const card = (k, a, b) => { const st = $('#stage'); let c;
  if (k === 'L') c = UNIT[a].lesson[b]; else if (k === 'D') c = CON[a].micro.cards[b];
  if (c) { st.className = 'cardv'; st.innerHTML = CARD[c.type](c); fit(st); callouts(st);
    if (c.tap) { $$('.tapv [data-r]').forEach(e => { e.classList.add('z'); e.tabIndex = 0; e.setAttribute('role', 'button'); const f = () => { $$('.tapv .hit').forEach(z => z.classList.remove('hit')); e.classList.add('hit'); $('#rep').textContent = c.tap.replies[e.dataset.r]; }; e.onclick = v => { v.stopPropagation(); f(); }; e.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); f(); } }; }); }
    else if (c.type === 'try') U.sliders($('#sl'), {...c.slider, live: 1}); }
  else if (k === 'K') { const q = CON[a]; st.className = 'cardv'; st.innerHTML = `<p class="small">La idea</p><h1>${txt(q.name)}</h1><p class="rule">${txt(q.rule)}</p><h2>Por qué importa</h2><p>${txt(q.why)}</p>${src(q.source)}`; }
  else if (k === 'H') { const q = CON[a]; st.className = 'cardv'; st.innerHTML = `<p class="small">Cómo construirlo</p><h1>${txt(q.name)}</h1><ul class="how">${q.how.map(h => `<li>${icon('check', 20)}<span>${txt(h)}</span></li>`).join('')}</ul>${src(q.source)}`; }
  else { if (!S.units[a]) { S.units[a] = Date.now(); addXp(20); R.xp0 += 20; save(); } st.className = 'cardv'; st.innerHTML = `<div class="key"><p>Lección aprendida</p><strong>${icon('check', 64)}</strong><h1>${txt(UNIT[a].title)}</h1></div>${reading(UNIT[a])}`; }
  const t = $('#stage h1'); if (t) { t.tabIndex = -1; t.focus({preventScroll: true}); }
  sheet(`<div class="row">${R.i ? '<button class="b se" type="button" id="prev">Atrás</button>' : ''}${nextBtn(k === 'H' ? 'Practicarlo' : '')}</div>`); $('#prev') && ($('#prev').onclick = () => { R.i--; keep(); go('play'); }); $('#prev') && 'ICREXY'.includes(R.steps[R.i - 1][0]) && $('#prev').remove(); };

/* ---------- Ejercicios y explicación ---------- */
const item = (id, k) => { const {x} = ITEM[id], g = G[x.type], root = $('#stage'); let first = null; const at = R.i; root.className = 'it';
  const ctx = {bar: sheet, draft: R.draft?.[id] || {}, saveDraft: d => { (R.draft = R.draft || {})[id] = d; keep(); }, sample: () => sample, onSample: f => waiting.add(f), claude: p => sample.json(p, {cache: false}), claudeError, answered: () => first !== null,
    done: r => { const again = first !== null; if (!again) { first = r.ok; const n = record(x, r, k === 'Y' ? 'X' : k); R.xp0 += n; r.n = n; R.res.push({id, k, ok: r.ok, c: r.ok ? [] : r.missed?.length ? [...new Set(r.missed)] : [x.concept]}); if (R.draft) delete R.draft[id];
        if (!r.ok) { if (k === 'C') { const m = R.steps.findIndex((s, i) => i > at && s[0] === 'M'); if (!R.steps.slice(at + 1).includes('C:' + id)) R.steps.splice(m < 0 ? R.steps.length : m, 0, 'C:' + id); } if (k === 'X') { let e = at + 1; while (R.steps[e] && 'XY'.includes(R.steps[e][0])) e++; R.steps.splice(e, 0, 'Y:' + id); } }
        if (k === 'P') { const id = placeNext(R.res); if (id) R.steps.push('P:' + id); else if (!R.paid) { R.paid = 1; placeDone(); } }
        /* si se recarga tras responder, se retoma en el siguiente */ sets[R.key] = {...R, i: at + 1}; if (at + 1 >= R.steps.length) delete sets[R.key]; saveSets(); }
      if (k === 'F') { if (!again) { say('Respuesta guardada'); next(); } return; }
      feedback(x, r, k, again); }};
  g.render(root, x, ctx); const t = root.querySelector('h1'); if (t) { t.tabIndex = -1; t.focus({preventScroll: true}); } };
const feedback = (x, r, k, again) => { const c = U.concept(r.missed?.[0] || x.concept), f = $('#fb'), at = R.i, drill = 'XY'.includes(k), exam = k === 'E' || k === 'P';
  f.className = 'fb ' + (r.ok ? 'ok' : 'no');
  f.innerHTML = `<div class="vd">${icon(r.ok ? 'check' : 'x')}<span>${txt(r.title || (r.ok ? 'Correcto' : 'No es esa'))}</span>${r.n && !again ? `<span class="xp">+${r.n} XP</span>` : ''}</div>${r.text ? `<p>${txt(r.text)}</p>` : ''}<p>${txt(x.explain)}</p>${r.ok ? '' : `<p class="rule"><b>${txt(c.name)}.</b> ${txt(c.rule)}</p>`}<div>${src(x.source)}</div><div id="tz"></div>`;
  const tz = $('#tz'), tb = () => { if (!tz.isConnected || !sample || tz.querySelector('.tut')) return; if (!sample) return; tz.innerHTML = `<button class="b se" type="button" id="tut">${icon('chat', 20)}Explícamelo de otra forma</button>`; $('#tut').onclick = () => tutor(tz, x, r.given); };
  if (!r.ok) { tb(); waiting.add(() => sample ? tb() : tz.querySelector('#tut')?.remove()); }
  const go2 = () => { const extra = k === 'C' && x.card != null ? [`L:${ITEM[x.id].u}:${x.card}`] : []; R.steps.splice(at + 1, 0, ...extra, ...detour(c.id)); next(); };
  if (r.ok) sheet(`<div class="row">${drill || exam ? '' : '<button class="b se" type="button" id="why">Ver el concepto</button>'}${nextBtn()}</div>`);
  else if (drill || exam) sheet(`<div class="row">${r.retry ? `<button class="b se" type="button" id="again">${r.retry.label}</button>` : ''}${nextBtn()}</div>`);
  else sheet(`<button class="b pr" type="button" id="why">Entender por qué</button><div class="row">${r.retry ? `<button class="b se" type="button" id="again">${r.retry.label}</button>` : ''}<button class="b se" type="button" id="next">Seguir</button></div>`);
  if ($('#why')) $('#why').onclick = go2; if ($('#again')) $('#again').onclick = () => { f.innerHTML = ''; f.className = ''; r.retry.run(); $('#stage input[type=range]')?.focus({preventScroll: true}); };
  say(f.querySelector('.vd').textContent + '. ' + (r.text || '') + ' ' + x.explain); const b = $('.sheet .pr'); b && b.focus({preventScroll: true});
  requestAnimationFrame(() => { if (!f.isConnected) return; const bot = f.getBoundingClientRect().bottom - $('.sheet').getBoundingClientRect().top; const top = f.getBoundingClientRect().top - 70; if (!r.keepScroll && !['hunt', 'build', 'sort', 'order'].includes(x.type) && bot > 0) scrollBy({top: Math.min(bot + 12, top), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); else if (['build', 'sort', 'order'].includes(x.type)) scrollTo({top: 0}); }); };

/* ---------- Navegación ---------- */
const go = (v, a = null, k) => { if (v !== view && !k) document.documentElement.dataset.v = v; view = v; arg = a; return V[v](k); };
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || app.hasAttribute('aria-busy')) return; const d = b.dataset;
  if (d.start) start(d.start, d.arg || '', view === 'end' || view === 'final' || d.start === 'concept');
  else if (d.read) { const on = b.getAttribute('aria-pressed') !== 'true'; S.read[d.read] = [on ? 1 : 0, later(S.read[d.read])]; save(); $$(`[data-read="${d.read}"]`).forEach(e => { e.setAttribute('aria-pressed', on); e.firstElementChild.outerHTML = icon(on ? 'check' : 'plus', 18); }); const n = $('#rn'); if (n) n.textContent = Object.values(S.read).filter(r => r[0]).length; }
  else if (d.resume) { const s = sets[d.resume]; if (s) start(s.kind, s.arg); }
  else if (d.go) go(d.go, d.arg || null);
  else if ('leave' in d) { R = null; go('home'); toast('Guardado. Puedes seguir cuando quieras.'); }
  else if (b.id === 'next') next();
  else if (b.id === 'reset') dlg.showModal(); });
const dlg = document.getElementById('dlg');
document.getElementById('dno').onclick = () => dlg.close();
document.getElementById('dyes').onclick = () => { S = fresh(Date.now()); sets = {}; saveSets(); store.set(KEY, JSON.stringify(S)); sync.push(); dlg.close(); go('prog'); toast('Progreso reiniciado'); };
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => fit(app), 120); });

/* ---------- Ganchos de prueba (tools/play.cjs) ---------- */
U.test = {
  state: () => JSON.parse(JSON.stringify({S, R, sets, view, sync: sync.st, sample: !!sample, storage: store.ok})),
  load: loadWorld, items: w => Object.keys(ITEM).filter(k => ITEM[k].w === w).map(k => ({id: k, role: ITEM[k].role, type: ITEM[k].x.type, u: ITEM[k].u})), ITEM, CON, UNIT, MK, merge, placeNext, score, split: () => sync.split(), migrate, clean, leitner, nextStep, noStreak,
  show: steps => { R = {key: 'test/', kind: 'test', arg: '', title: 'Prueba', steps, i: 0, res: [], xp0: 0, ts: 0, draft: {}}; go('play'); },
  current: () => R && R.steps[R.i], solve: () => { const x = ITEM[R.steps[R.i].slice(2)].x; G[x.type].auto($('#stage'), x, true); }, fail: () => { const x = ITEM[R.steps[R.i].slice(2)].x; G[x.type].auto($('#stage'), x, false); },
  go, start, flush: () => sync.flush()
};

/* ---------- Arranque; si el visor recarga con una versión nueva, la ronda sigue ---------- */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({S, sets, R: view === 'play' ? R?.key : null, view: view === 'play' || view === 'end' ? 'home' : view, arg}));
const boot = async d => { if (d?.S) { S = merge(S, clean(d.S)); store.set(KEY, JSON.stringify(S)); } if (d?.sets) for (const k in d.sets) if (!sets[k] || d.sets[k].ts > sets[k].ts) sets[k] = d.sets[k];
  go(d && V[d.view] && d.view !== 'f' ? d.view : 'home', d?.arg || null); if (d?.R && sets[d.R]) start(sets[d.R].kind, sets[d.R].arg);
  sync.start(); startSample(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
