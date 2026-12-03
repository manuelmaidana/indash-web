# IN-DASH — sitio web

Sitio one-page de IN-DASH (Entre Ríos 3302, Rosario). HTML + CSS + JavaScript estáticos, con animaciones de scroll hechas con GSAP + ScrollTrigger y scroll suave con Lenis.

## Estructura

```
index.html              página completa
assets/css/styles.css   estilos (desktop + mobile)
assets/js/main.js       animaciones (GSAP / ScrollTrigger / Lenis)
assets/js/*.min.js      librerías (gsap 3.15.1, ScrollTrigger, lenis 1.3.30)
assets/img/             fotos (WebP)
assets/video/           reels (MP4, sin audio)
assets/logo/            logo completo, versión chica y las 3 piezas del hero
```

## Ver en local

Abrilo con un servidor estático (no directo con file://):

```
npx serve .
# o
python -m http.server 8080
```

## Cambios comunes

- **Fotos:** reemplazá el archivo en `assets/img/` con el mismo nombre (WebP recomendado).
- **WhatsApp:** buscá `wa.me/5493413710446` en `index.html`.
- **Horarios:** buscá `[Horarios a confirmar]` en `index.html`.
- **Color de acento:** `--red` en `index.html` (atributo `style` del div `.idx`), por defecto `#E10600`.

## Deploy

Es un sitio estático: sirve tal cual en GitHub Pages, Netlify, Vercel o cualquier hosting.

## Git / deploy

El repo se publica solo en **GitHub Pages** en cada `push` a `main`, mediante el workflow
`.github/workflows/deploy.yml` (sube la raíz del repo con `actions/upload-pages-artifact` y la
publica con `actions/deploy-pages`). No hay paso de build.

Para activarlo una sola vez: **Settings → Pages → Source: GitHub Actions**.

Flujo de trabajo:

```
# editar archivos...
git add -A
git commit -m "describe el cambio"
git push            # dispara el deploy automático
```
