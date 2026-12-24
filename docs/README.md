# Family Awards — Documentación del Proyecto

Guía completa de uso, personalización, presentación en vivo, impresión y despliegue de **Family Awards**.

---

## Contenido de la guía

1. **[Estructura y Datos (`01-estructura-y-datos.md`)](01-estructura-y-datos.md)**
   Cómo están separados los archivos del proyecto, todos los parámetros configurables de `CEREMONY_CONFIG` y cómo agregar o editar premios iterables en `AWARDS_DATA`.
2. **[Transiciones, Controles y Multimedia (`02-transiciones-y-presentacion.md`)](02-transiciones-y-presentacion.md)**
   Flujo paso a paso durante la gala (`Portada → Nominados → Sobre → Suspenso → Ganador`), atajos de teclado, rotación de músicas y aparición suave de imágenes.
3. **[Impresión en Hojas Blancas (`03-impresion-hoja-blanca.md`)](03-impresion-hoja-blanca.md)**
   Cómo imprimir una o todas las cartas únicamente en hoja blanca (`light-white`), tamaños disponibles (`5×7"` con guías de corte o `Hoja Completa`) y edición rápida previa.
4. **[Publicación en GitHub (`04-publicacion-github.md`)](04-publicacion-github.md)**
   Comandos para mantener actualizado el repositorio en GitHub.

---

## Resumen rápido de archivos

| Archivo / Carpeta | Responsabilidad |
| :--- | :--- |
| `index.html` | Estructura del escenario, panel lateral lateralizado, sobre 3D, carta y mazo de impresión. |
| `styles.css` | Estética negra mate y dorada, transiciones de video, diseño responsivo y reglas `@media print`. |
| `data.js` | **Único lugar de datos**: `CEREMONY_CONFIG` (configuración global) y `AWARDS_DATA` (premios iterables). |
| `app.js` | Motor de escenas, control con flechas, reproductor de audio rotativo, imágenes laterales e impresión. |
| `assets/` | Imágenes de reacción que rotan en el lateral derecho tras anunciar a cada ganador. |
| `audio/` | Pistas musicales para la revelación de ganadores (`ABBA`, `Tame Impala`, `Stayin' Alive`) y carpeta de respaldo. |
| `docs/` | Guías de documentación del proyecto en formato Markdown (`.md`). |
