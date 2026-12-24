# 3. Impresión en Hojas Blancas

Aunque en pantalla la ceremonia mantiene estética negra mate con sobre animado e imágenes laterales, las reglas `@media print` en `styles.css` transforman automáticamente la salida para imprimir **únicamente la carta**.

---

## Qué se oculta al imprimir

Cuando abres el diálogo de impresión (`Ctrl + P` o botones de impresión):
- Se ocultan el panel lateral izquierdo, el botón `☰`, el escenario oscuro, partículas, focos, portada inicial, escena de nominados, sobre con forro estrellado, imagen de reacción lateral, destellos y el velo de suspenso.
- Se fuerza la visibilidad completa (`opacity: 1`) de todos los textos de la carta (título, categoría, ganador, dedicatoria y pie), incluso si la presentación estaba detenida en la etapa de suspenso.

---

## Opciones disponibles en el panel lateral

En la sección **Impresión (Solo Carta)** puedes elegir antes de imprimir:

1. **Fondo de impresión (`print.theme`)**:
   - **Hoja Blanca (`light-white`, por defecto)**: fondo `#ffffff` puro (cero gasto de tinta negra en el fondo), doble marco dorado elegante, estatuilla y títulos en dorado oscuro legible sobre blanco y dedicatoria en tono carbón.
   - **Marfil Suave (`light-ivory`)**: fondo crema tenue con bordes dorados.
   - **Fondo Negro (`dark-gala`)**: conserva el fondo oscuro de la pantalla (útil si guardas PDF digital o usas impresora láser con cartulina especial).

2. **Tamaño (`print.layout`)**:
   - **Carta 5×7" (`card-5x7`, por defecto)**: imprime cada tarjeta en formato vertical clásico de `5 × 7` pulgadas centrado en la hoja, con guías sutiles de corte en las esquinas (`showCropMarks: true`) para recortar fácilmente.
   - **Hoja Completa (`full-page`)**: escala la carta para ocupar toda la hoja vertical (`A4` o `Carta`).

3. **Botones de impresión**:
   - **🖨️ Imprimir Carta Actual**: imprime solo la carta del premio activo.
   - **🖨️ Imprimir Todas las Cartas**: genera `#print-deck` con todas las cartas de `AWARDS_DATA` (estrictamente 1 carta por página, sin páginas en blanco adicionales).

---

## Recomendación rápida para imprimir bien

- En la ventana de impresión de Chrome o Edge:
  - **Destino**: tu impresora o *Guardar como PDF*.
  - **Orientación**: Vertical (`Portrait`).
  - **Gráficos en segundo plano**: actívalo si deseas conservar bordes/marcos o el tema oscuro; con **Hoja Blanca**, la carta ya está optimizada para verse nítida incluso en papel bond o cartulina opalina blanca común.
- Puedes hacer clic sobre cualquier texto de la carta antes de pulsar **🖨️ Imprimir Carta Actual** para corregir un detalle de último minuto.
