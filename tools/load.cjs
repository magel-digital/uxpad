/* Carga un archivo de mundo en un contexto aislado, sin navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
exports.loadWorld = f => { let w = null; const U = {registerWorld: o => { w = o; }}, sb = {UXPAD: U, console}; sb.window = sb; const c = vm.createContext(sb);
  const kit = fs.readFileSync(path.join(__dirname, '../js/kit.js'), 'utf8'); vm.runInContext(kit, c); U.registerWorld = o => { w = o; };
  vm.runInContext(fs.readFileSync(f, 'utf8'), c, {filename: f}); if (!w) throw Error('no llama a UXPAD.registerWorld'); w.__kit = U.kit; return w; };
