/* Regenera data/index.js con los mundos que existan. Uso: node tools/manifest.cjs */
const fs = require('fs'), path = require('path'), {loadWorld} = require('./load.cjs');
/* Camino recomendado, por secciones. El orden del camino es este; el id y «n» de cada mundo no cambian nunca. */
const GROUPS = [
  ['Fundamentos', [['w01', 'Fundamentos visuales'], ['w02', 'Psicología y leyes de UX'], ['w03', 'Heurísticas y usabilidad']]],
  ['Construir', [['w04', 'Patrones web'], ['w05', 'Patrones de app (iOS y Android)'], ['w14', 'Apps de gestión y datos'], ['w15', 'Interfaces con IA']]],
  ['Calidad', [['w06', 'Accesibilidad'], ['w07', 'Contenido y microcopy'], ['w17', 'Privacidad, idiomas y servicio completo']]],
  ['Oficio visual', [['w12', 'Composición visual avanzada'], ['w13', 'Animación y webs inmersivas'], ['w09', 'Sistemas de diseño']]],
  ['Método', [['w11', 'Proceso y prototipado'], ['w08', 'Investigación y test'], ['w16', 'Conversión y métricas de producto']]],
  ['Negocio y proyecto', [['w18', 'UX como negocio'], ['w10', 'Proyecto real']]]];
const PLAN = GROUPS.flatMap(([group, ws]) => ws.map(([id, title]) => ({id, title, group}))).map((w, i) => ({...w, n: +w.id.slice(1), path: i + 1}));
const worlds = PLAN.map(P => { const {id, title} = P, f = path.join(__dirname, '../data', id + '.js');
  if (!fs.existsSync(f)) return {...P, ready: false};
  let w; try { w = loadWorld(f); } catch (e) { console.error(`${id}: no se puede leer (${e.message}); queda «En preparación»`); return {...P, ready: false}; }
  const types = {}; w.units.forEach(u => [...u.checks, ...u.practice].forEach(x => types[x.type] = (types[x.type] || 0) + 1));
  return {...P, title: w.title, summary: w.summary, badge: w.badge, ready: true, types, concepts: w.concepts.map(c => ({id: c.id, name: c.name})),
    reads: w.units.reduce((a, u) => a + (u.reading || []).length, 0), units: w.units.map(u => ({id: u.id, title: u.title, goal: u.goal, kind: u.kind, practice: u.practice.filter(x => x.type !== 'challenge').map(x => x.id), challenges: u.practice.filter(x => x.type === 'challenge').map(x => ({id: x.id, title: x.title, minutes: x.minutes}))}))}; });
const out = '/* Generado por tools/manifest.cjs. No lo edites a mano. */\nUXPAD.manifest = ' + '{worlds: [\n' + worlds.map(w => JSON.stringify(w)).join(',\n') + '\n]};\n', dst = path.join(__dirname, '../data/index.js');
/* Escritura atómica y solo si cambia: varios autores lo lanzan a la vez */
if (!fs.existsSync(dst) || fs.readFileSync(dst, 'utf8') !== out) { const t = dst + '.' + process.pid; fs.writeFileSync(t, out); fs.renameSync(t, dst); }
console.log('data/index.js:', worlds.map(w => `${w.id} ${w.ready ? 'listo' : 'en preparación'}`).join(', '));
