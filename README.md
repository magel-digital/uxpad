# UXPad

App web para aprender UX y UI desde el móvil: 18 mundos con lecciones, casos de estudio y 13 tipos de juego. Sin dependencias ni paso de compilación: HTML, CSS y JavaScript planos.

## Estructura

- `index.html`: la app (estructura y estilos).
- `js/`: motor (`engine.js`), juegos (`games.js`) y kit de maquetas (`kit.js`).
- `data/`: un archivo por mundo (`w01.js` … `w18.js`) y el índice (`index.js`).
- `manifest.webmanifest`, `sw.js`, `icons/`: lo que la hace instalable y utilizable sin conexión.
- `tools/`: validador de contenido, pruebas en navegador y generadores.
- `CONTENT.md`: contrato para escribir o corregir contenido.

## Probar en local

```
npx serve .        # o: python3 -m http.server 8080
```

Ábrela en `http://localhost:…`. No uses `file://`: el guardado no es fiable y el modo sin conexión no se activa.

## Publicar

Es un sitio estático: sirve la carpeta tal cual por HTTPS (GitHub Pages, Cloudflare Pages, Netlify, Vercel…). No necesita servidor.

## Instalar en el teléfono

- **iPhone (Safari):** Compartir → «Añadir a pantalla de inicio».
- **Android (Chrome):** menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».

## Después de cualquier cambio

```
node tools/validate.cjs w05     # si tocaste un mundo
node tools/manifest.cjs         # regenera data/index.js
node tools/build-sw.cjs         # nueva versión de la caché: sin esto, los teléfonos no ven el cambio
```

## Qué cambia fuera de Claude

- El progreso se guarda en el navegador de cada dispositivo; no se sincroniza entre ellos.
- El tutor «Explícamelo de otra forma» y la corrección automática de textos libres no aparecen: en su lugar hay respuesta modelo y lista de comprobación.
