# 1. Estructura y Datos (`data.js`)

Toda la configuración y la lista iterable de premios están separadas en `data.js` para poder agregar familiares, categorías, imágenes y canciones sin tocar el HTML ni la lógica de JavaScript.

---

## Configuración Global (`CEREMONY_CONFIG`)

### Textos globales de la ceremonia
- `ceremonyTitle`: título principal en cursiva dorada (por defecto `"Family Awards"`).
- `edition`: subtítulo de edición (por defecto `"Primera Edición Anual"`).
- `ceremonySubtitle`: subtítulo de la portada inicial.
- `nomineesHeading`: encabezado de la pantalla previa a cada sobre (`"Entre los nominados están..."`).
- `defaultAwardedLabel`: texto previo al nombre de la categoría dentro de la carta.
- `signature` y `dateText`: pie de carta (`"Toda la Familia"` y `"Celebración Familiar 2026"`).
- `tagline`: frase breve al pie de la carta.
- `envelopeSealText`: texto del sello dorado en el sobre cerrado.

### Audio (`CEREMONY_CONFIG.audio`)
- `enabled`: activa o desactiva el audio al iniciar (`true` / `false`).
- `presentationTrack`: ruta opcional para música de portada (`"audio/presentacion.mp3"`).
- `suspenseTrack`: audio usado en *"Entre los nominados están..."* y durante la apertura del sobre (`"AWARDS MUSIC. THEME 8 _ ÉPIC MUSIC _ EMOTIONAL INSTRUMENTAL MUSIC _ Música para entrega de premios..mp3"`).
- `revealTracks`: lista rotativa de canciones al revelar al ganador:
  - `src`: ruta del archivo de audio.
  - `startTimeSec`: segundo exacto donde arranca la canción (ej. `250` para `4:10` en ABBA, `157` para `2:37` en Tame Impala, `0` para *Stayin' Alive*).
  - `volume`: volumen de `0.0` a `1.0`.
  - `label`: nombre visible en el panel lateral.
- `presentationVolume`, `suspenseVolume`, `revealVolume`: volúmenes base.
- `loopPresentation`, `loopSuspense`: si las pistas se repiten en bucle.
- `resumePresentationAfterReveal`: `false` por defecto para dejar sonar completo el tema del ganador.

### Video y Transiciones (`CEREMONY_CONFIG.video`)
- `showIntro`: muestra la portada inicial antes del primer premio (`true`).
- `autoPlayOnStart`: inicia o no el modo automático al abrir el navegador (`false`).
- `introDurationMs`, `nomineesDurationMs`, `suspensePauseMs`, `slideDurationMs`: tiempos usados únicamente en modo `Auto-Play Continuo`.
- `winnerImagesDelayMs`: tiempo de espera tras anunciar al ganador antes de mostrar la imagen lateral (`1000` ms = 1 segundo).
- `winnerImageFadeMs`: duración del efecto puro de opacidad `0 → 1` (`2000` ms = 2 segundos).
- `transitionType`: estilo predeterminado (`"envelope-reveal"`, `"spotlight-curtain"`, `"slide-cinematic"` o `"flip-reveal"`).
- `defaultWinnerImages`: arreglo con las rutas de `assets/` que rotan automáticamente (1 imagen por ganador).

### Impresión (`CEREMONY_CONFIG.print`)
- `layout`: `"card-5x7"` (5×7 pulgadas centrado) o `"full-page"` (toda la hoja vertical).
- `showCropMarks`: muestra guías finas de corte en las esquinas en modo `card-5x7`.
- `theme`: `"light-white"` (por defecto, optimizado para hoja blanca), `"light-ivory"` o `"dark-gala"`.

---

## Objetos Iterables de Premios (`AWARDS_DATA`)

Cada objeto dentro del arreglo `AWARDS_DATA` genera una presentación completa en pantalla y una carta independiente al imprimir.

### Campos por premio

| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | Identificador único del premio (ej. `"premio-04"`). |
| `category` | `string` | Sí | Nombre de la categoría. Se muestra en el menú lateral (sin spoilers), en los nominados y en la carta. |
| `winnerName` | `string` | Sí | Nombre del ganador/a (aparece en cursiva dorada al revelar y al imprimir). |
| `description` | `string` | Sí | Dedicatoria o motivo humorístico de la premiación. |
| `nominees` | `array` | No | Lista para *"Entre los nominados están..."*. Acepta textos simples o `{ name, note }`. |
| `winnerImage` | `string \| object` | No | Fuerza una imagen específica para ese ganador. Si se omite, rota `defaultWinnerImages`. |
| `revealTrack` | `string \| object` | No | Fuerza una canción específica (`{ src, startTimeSec, volume, label }`). Si se omite, rota `revealTracks`. |
| `envelopeHint` | `string` | No | Texto superior de suspenso mientras el sobre está cerrado. |
| `nominationLabel` | `string` | No | Etiqueta alternativa en el menú lateral (sin mostrar al ganador). |
| `awardedLabel`, `edition`, `signature`, `dateText`, `tagline` | `string` | No | Sobreescriben los valores globales solo para esa carta. |
| `transitionType` | `string` | No | Sobreescribe la transición solo para ese premio. |

### Plantilla para añadir un nuevo premio

```js
{
  id: "premio-04",
  envelopeHint: "Sobre Confidencial #04 • Categoría Especial",
  category: "El Rey del Café",
  nominees: [
    { name: "Primo Diego", note: "Tres tazas antes de las 9 a.m." },
    { name: "Tía Laura", note: "Experta en sobremesas infinitas" },
    { name: "Papá Jorge", note: "Siempre pide un café más" }
  ],
  winnerName: "Primo Diego",
  description: "Por mantener el promedio nacional de cafeína y no funcionar sin su taza reglamentaria cada mañana.",
  tagline: "Energía certificada por la familia"
}
```
