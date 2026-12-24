/**
 * ============================================================================
 * FAMILY AWARDS - DATOS Y PARÁMETROS CONFIGURABLES
 * ============================================================================
 * Aquí están separados todos los parámetros de configuración y los objetos
 * iterables de los premios/cartas. Puedes editar este archivo directamente
 * o usar estos mismos campos para generar nuevos premios.
 */

const CEREMONY_CONFIG = {
  // Textos globales de la ceremonia (pueden sobreescribirse en cada carta)
  ceremonyTitle: "Family Awards",
  edition: "Primera Edición Anual",
  ceremonySubtitle: "Gala Oficial de Premiación Familiar",
  nomineesHeading: "Entre los nominados están...",
  defaultAwardedLabel: "Otorgado con cariño y humor en la categoría",
  signature: "Toda la Familia",
  dateText: "Celebración Familiar 2026",
  tagline: "Risas garantizadas y sin derecho a reclamo",
  envelopeSealText: "FAMILY AWARDS",

  // Parámetros de audio (puedes usar archivos en "audio/" o en la carpeta principal)
  audio: {
    enabled: true,
    presentationTrack: "audio/presentacion.mp3", // Música opcional de portada / presentación
    suspenseTrack: "AWARDS MUSIC. THEME 8 _ ÉPIC MUSIC _ EMOTIONAL INSTRUMENTAL MUSIC _ Música para entrega de premios..mp3", // Audio de "Entre los nominados están..." y apertura del sobre
    // Pool rotativo de músicas para el momento de revelar al ganador (1 distinta por ganador)
    revealTracks: [
      {
        src: "audio/ABBA - The Winner Takes It All.mp3",
        startTimeSec: 250,                       // Inicia en 4:10
        volume: 0.9,
        label: "ABBA - The Winner Takes It All (4:10)"
      },
      {
        src: "audio/Tame Impala - The Less I Know The Better (Audio).mp3",
        startTimeSec: 157,                       // Inicia en 2:37 (clímax)
        volume: 0.85,
        label: "Tame Impala - The Less I Know The Better"
      },
      {
        src: "audio/con esta canción vas a bailar aunque no quieras.mp3",
        startTimeSec: 0,                         // Inicia en 0:00 (Stayin' Alive)
        volume: 0.85,
        label: "Stayin' Alive"
      }
    ],
    presentationVolume: 0.65,                    // Volumen de 0.0 a 1.0
    suspenseVolume: 0.85,                        // Volumen de 0.0 a 1.0
    revealVolume: 0.9,                           // Volumen de respaldo si se define revealTrack individual
    loopPresentation: true,
    loopSuspense: true,
    resumePresentationAfterReveal: false         // false para que suene completo el tema del ganador
  },

  // Parámetros de reproducción tipo "video de transiciones" (solo pantalla)
  video: {
    showIntro: true,                  // true: muestra portada inicial antes de la primera nominación
    autoPlayOnStart: false,           // true: inicia reproducción continua automática al abrir el HTML
    introDurationMs: 4000,            // Duración de la portada en modo Auto-Play (ms)
    nomineesDurationMs: 5500,         // Duración de "Entre los nominados están..." en Auto-Play (ms)
    suspensePauseMs: 1600,            // Pausa antes de revelar en Auto-Play (en modo manual espera flecha →)
    winnerImagesDelayMs: 1000,        // Espera tras anunciar al ganador antes de iniciar la aparición (ms)
    winnerImageFadeMs: 2000,          // Duración del efecto de opacidad 0 -> 1 (ms)
    slideDurationMs: 13500,           // Tiempo del sobre + lectura en modo Auto-Play (ms)
    transitionType: "envelope-reveal",// "envelope-reveal" | "spotlight-curtain" | "slide-cinematic" | "flip-reveal"
    loop: false,                      // true: reinicia desde el inicio al terminar en Auto-Play
    enableParticles: true,            // true: partículas doradas flotantes en el escenario
    defaultWinnerImages: [            // Pool de imágenes que rotan (1 por ganador en el lateral derecho, sin texto)
      "assets/where-version-of-this-meme-where-hes-happy-and-the-paper-v0-otiebwh9eb3g1.webp",
      "assets/channels4_profile.jpg",
      "assets/images (2).jpg",
      "assets/15174012944701.jpg",
      "assets/its-peak-thragg.png",
      "assets/images.jpg",
      "assets/peak-its-peak.png",
      "assets/images (1).jpg"
    ]
  },

  // Parámetros exclusivos de impresión / PDF (solo se imprime la carta)
  print: {
    layout: "card-5x7",               // "card-5x7" (5x7 pulgadas centrado) | "full-page" (ocupa toda la hoja)
    showCropMarks: true,              // true: dibuja guías sutiles de corte en las esquinas (modo card-5x7)
    theme: "light-white"              // "light-white" (hoja blanca + dorado) | "light-ivory" (marfil) | "dark-gala" (fondo negro)
  }
};

/**
 * Objetos iterables de premios (1 objeto = presentación de nominados + sobre + carta impresa)
 *
 * Parámetros por objeto:
 * - id            (string, requerido) : Identificador único del premio
 * - winnerName    (string, requerido) : Nombre del ganador/a (tipografía cursiva dorada)
 * - category      (string, requerido) : Nombre de la categoría (tipografía serif dorada)
 * - description   (string, requerido) : Dedicatoria o motivo humorístico
 * - nominees      (array, opcional)   : Lista para "Entre los nominados están..." (strings u objetos { name, note })
 * - winnerImage   (string|obj, opcional): Imagen específica para ese ganador (si se omite rota defaultWinnerImages)
 * - revealTrack   (string|obj, opcional): Música específica al revelar ({ src, startTimeSec, volume } o ruta; si se omite rota revealTracks)
 * - envelopeHint  (string, opcional)  : Texto de suspenso antes de abrir el sobre en pantalla
 * - nominationLabel(string, opcional) : Texto mostrado en el menú lateral (sin revelar ganador)
 * - awardedLabel  (string, opcional)  : Reemplaza defaultAwardedLabel solo en esta carta
 * - edition       (string, opcional)  : Reemplaza edition solo en esta carta
 * - signature     (string, opcional)  : Reemplaza signature solo en esta carta
 * - dateText      (string, opcional)  : Reemplaza dateText solo en esta carta
 * - tagline       (string, opcional)  : Reemplaza tagline solo en esta carta
 * - transitionType(string, opcional)  : Transición específica para este premio
 */
const AWARDS_DATA = [
  {
    id: "premio-01",
    envelopeHint: "Sobre Confidencial #01 • Categoría Especial",
    category: "El Más Renegón",
    nominees: [
      { name: "Tío Carlos", note: "Especialista en «¿por qué nadie apaga las luces?»" },
      { name: "Papá Jorge", note: "Crítico oficial del tráfico y las noticias" },
      { name: "Tía Marta", note: "Jefa de puntualidad y orden doméstico" }
    ],
    winnerName: "Tío Carlos",
    description:
      "Por su invaluable contribución a la familia con sus suspiros teatrales, quejas creativas del tráfico y el clásico «¿por qué nadie apaga las luces?». ¡Gracias por mantenernos en orden y hacernos reír con tu paciencia de acero!",
    tagline: "Risas garantizadas y sin derecho a reclamo"
  },
  {
    id: "premio-02",
    envelopeHint: "Sobre Confidencial #02 • Alta Cocina",
    category: "Mejor Chef de Domingos",
    nominees: [
      { name: "Abuela Rosa", note: "Recetas secretas imposibles de igualar" },
      { name: "Mamá Elena", note: "Porciones tamaño banquete garantizadas" },
      { name: "Tío Marcos", note: "Maestro absoluto de la parrilla familiar" }
    ],
    winnerName: "Mamá Elena",
    description:
      "Por lograr que cada almuerzo familiar parezca banquete de gala, calcular porciones para un batallón aunque seamos cinco y preguntar «¿quieren repetir?» antes de que terminemos el primer bocado.",
    tagline: "Sazón certificada por unanimidad"
  },
  {
    id: "premio-03",
    envelopeHint: "Sobre Confidencial #03 • Logística y Puntualidad",
    category: "La Eternamente Impuntual",
    nominees: [
      { name: "Prima Valeria", note: "Cinturón negro en «ya estoy saliendo»" },
      { name: "Primo Lucas", note: "Siempre a 5 minutos desde hace una hora" },
      { name: "Hermana Sofía", note: "Último retoque eterno frente al espejo" }
    ],
    winnerName: "Prima Valeria",
    description:
      "Por perfeccionar el arte de decir «ya estoy saliendo» mientras recién busca qué ponerse, convirtiendo cada llegada 45 minutos tarde en una entrada digna de alfombra roja.",
    tagline: "Mejor tarde que nunca, edición oficial"
  }
];
