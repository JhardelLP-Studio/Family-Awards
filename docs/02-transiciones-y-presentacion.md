# 2. Transiciones, Controles y Multimedia

La vista en pantalla funciona como una presentación cinematográfica en vivo pensada para proyectar en TV o laptop sin revelar a los ganadores antes de tiempo.

---

## Flujo paso a paso con la flecha derecha (`→`)

El control principal imita un pasador de diapositivas para que puedas manejar toda la ceremonia desde el teclado (incluso con el panel lateral oculto):

1. **Portada de Gala (`intro`)**
   - Presenta la estatuilla, edición y título de la ceremonia.
   - Al pulsar **`→`** (o **▶ Iniciar Ceremonia**), pasa a la primera categoría.
2. **Escena de Nominados (`nominees`)**
   - Muestra la categoría, el título *"Entre los nominados están..."* y las tarjetas animadas de cada nominado.
   - Aquí arranca automáticamente el audio de suspenso (`suspenseTrack`).
   - Al pulsar **`→`**, pasa a la apertura del sobre.
3. **Apertura del Sobre + Pausa de Suspenso (`opening` → `ready`)**
   - El sobre negro entra cerrado con su sello dorado palpitante, abre su solapa con forro dorado de estrellas blancas, desliza la carta hacia afuera y la posiciona al frente.
   - El nombre del ganador y la dedicatoria permanecen cubiertos bajo el velo **"Y el ganador es..."** mientras continúa la música de suspenso.
   - Al pulsar **`→`** (o **✨ Revelar Ganador** / clic en el velo / `Enter`), se ejecuta la revelación.
4. **Revelación del Ganador (`revealed`)**
   - El nombre del ganador aparece con destello dorado diagonal (`card-sheen`) junto a la dedicatoria.
   - El audio de suspenso se desvanece y entra la pista asignada de `revealTracks` desde su `startTimeSec` configurado.
   - Tras `1 segundo` (`winnerImagesDelayMs`), aparece en el lateral derecho **una imagen única** con transición pura de opacidad `0 → 1` durante `2 segundos` (`winnerImageFadeMs`), sin empujar ni desplazar la carta.
   - Al pulsar **`→`** de nuevo, inicia la pantalla de nominados del siguiente premio.

---

## Atajos de teclado y controles

| Tecla / Control | Acción |
| :--- | :--- |
| `→` (Flecha Derecha) | Avanza al siguiente paso (Intro → Nominados → Sobre → Revelar Ganador → Siguiente Premio). |
| `←` (Flecha Izquierda) | Retrocede a los nominados de la categoría actual o al premio anterior. |
| `Enter` | Inicia desde portada, abre sobre desde nominados o revela ganador cuando está en espera. |
| `R` | Repite la animación del paso actual. |
| `Espacio` | Activa o pausa el modo **Auto-Play Continuo**. |
| Botón `✕` / `☰` | Oculta o vuelve a mostrar el panel lateral para apreciar las cartas a pantalla completa. |
| Botón `⛶ Pantalla` | Activa o sale del modo pantalla completa del navegador. |

> Nota: Si haces clic sobre cualquier texto de la carta para editarlo (`contenteditable`), los atajos de teclado se desactivan temporalmente mientras escribes.

---

## Menú sin spoilers y carga de audio

- **Lista lateral de nominaciones**: muestra únicamente el número de nominación y el nombre de la categoría (o `nominationLabel`), ocultando siempre `winnerName`.
- **Bloque Audio de Gala**: permite silenciar/activar todo con `🔊`/`🔇`, ver qué pista está precargada para el ganador actual y cargar archivos temporales con `📂` desde cualquier carpeta de la PC.
- **Rotación actual de músicas e imágenes**:
  - Las canciones de `revealTracks` (`ABBA` desde `4:10`, `Tame Impala` desde `2:37`, *Stayin' Alive* desde `0:00`) rotan automáticamente por índice de premio.
  - Las 8 imágenes dentro de `assets/` rotan una por ganador en proporción natural (`object-fit: contain`) para que no se recorten ni formatos horizontales ni verticales.
