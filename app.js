(function () {
  "use strict";

  const cfg = window.CEREMONY_CONFIG || CEREMONY_CONFIG;
  const awards = Array.isArray(window.AWARDS_DATA) ? window.AWARDS_DATA : AWARDS_DATA;

  // Referencias DOM
  const dom = {
    introScreen: document.getElementById("intro-screen"),
    introEdition: document.getElementById("intro-edition"),
    introTitle: document.getElementById("intro-title"),
    introSubtitle: document.getElementById("intro-subtitle"),
    btnStartCeremony: document.getElementById("btn-start-ceremony"),
    nomineesStage: document.getElementById("nominees-stage"),
    nomineesEyebrow: document.getElementById("nominees-eyebrow"),
    nomineesCategory: document.getElementById("nominees-category"),
    nomineesHeading: document.getElementById("nominees-heading"),
    nomineesGrid: document.getElementById("nominees-grid"),
    brandTitle: document.getElementById("brand-title"),
    slideCounter: document.getElementById("slide-counter"),
    theaterStage: document.querySelector(".theater-stage"),
    stageArena: document.getElementById("stage-arena"),
    ensembleViewport: document.getElementById("ensemble-viewport"),
    winnerReactionDock: document.getElementById("winner-reaction-dock"),
    ensemble: document.getElementById("ensemble"),
    envelopeTeaser: document.getElementById("envelope-teaser"),
    teaserEyebrow: document.getElementById("teaser-eyebrow"),
    teaserCategory: document.getElementById("teaser-category"),
    teaserPrompt: document.getElementById("teaser-prompt"),
    envelopeSeal: document.getElementById("envelope-seal-text"),
    awardCard: document.getElementById("active-award-card"),
    dotsNav: document.getElementById("dots-nav"),
    progressFill: document.getElementById("progress-fill"),
    transitionSelect: document.getElementById("transition-select"),
    btnRevealWinner: document.getElementById("btn-reveal-winner"),
    btnPlayPause: document.getElementById("btn-play-pause"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    btnReplay: document.getElementById("btn-replay"),
    btnFullscreen: document.getElementById("btn-fullscreen"),
    btnHideSidebar: document.getElementById("btn-hide-sidebar"),
    btnShowSidebar: document.getElementById("btn-show-sidebar"),
    btnToggleAudio: document.getElementById("btn-toggle-audio"),
    audioStatusPres: document.getElementById("audio-status-pres"),
    audioStatusSusp: document.getElementById("audio-status-susp"),
    audioStatusReveal: document.getElementById("audio-status-reveal"),
    inputAudioPres: document.getElementById("input-audio-pres"),
    inputAudioSusp: document.getElementById("input-audio-susp"),
    inputAudioReveal: document.getElementById("input-audio-reveal"),
    printThemeSelect: document.getElementById("print-theme-select"),
    printLayoutSelect: document.getElementById("print-layout-select"),
    btnPrintCurrent: document.getElementById("btn-print-current"),
    btnPrintAll: document.getElementById("btn-print-all"),
    printDeck: document.getElementById("print-deck"),
    canvas: document.getElementById("particles-canvas")
  };

  // Estado de la presentación
  // revealStage: "idle" | "nominees" | "opening" | "ready" | "revealed"
  const state = {
    showingIntro: Boolean(cfg.video && cfg.video.showIntro),
    currentIndex: 0,
    isPlaying: Boolean(cfg.video && cfg.video.autoPlayOnStart),
    revealStage: "idle",
    transitionType: (cfg.video && cfg.video.transitionType) || "envelope-reveal",
    phaseTimers: [],
    autoPlayTimer: null,
    progressRaf: null,
    reactionToken: 0,
    slideStartedAt: 0,
    currentSlideDuration: 13500
  };

  // ========================================================================
  // GESTOR DE AUDIO (MÚSICA DE PRESENTACIÓN + SUSPENSO + GANADORES ROTATIVOS)
  // ========================================================================
  const audioCfg = cfg.audio || {};
  const audioCtrl = {
    muted: audioCfg.enabled === false,
    unlocked: false,
    manualRevealOverride: null,
    pres: { el: new Audio(), loaded: false, fadeTimer: null, src: audioCfg.presentationTrack || "" },
    susp: { el: new Audio(), loaded: false, fadeTimer: null, src: audioCfg.suspenseTrack || "" },
    reveal: { el: new Audio(), loaded: false, fadeTimer: null, src: "" }
  };

  function markSlotReady(slot, statusEl, label) {
    slot.loaded = true;
    if (statusEl) {
      statusEl.textContent = label || "✓ Audio listo";
      statusEl.classList.add("is-ready");
    }
  }

  function setupAudioSlot(slot, src, loop, statusEl, defaultText) {
    slot.el.loop = Boolean(loop);
    slot.el.preload = "auto";
    slot.el.volume = 0;

    const getDisplayLabel = () => {
      if (slot.label) return `♪ ${slot.label}`;
      if (slot.src) return `✓ ${decodeURI(slot.src.split("/").pop())}`;
      return "✓ Audio listo";
    };

    slot.el.addEventListener("loadedmetadata", () => {
      markSlotReady(slot, statusEl, getDisplayLabel());
    });

    slot.el.addEventListener("canplay", () => {
      markSlotReady(slot, statusEl, getDisplayLabel());
    });

    slot.el.addEventListener("error", () => {
      slot.loaded = false;
      if (statusEl) {
        statusEl.textContent = defaultText;
        statusEl.classList.remove("is-ready");
      }
    });

    if (src) {
      const resolvedSrc = /^(blob:|data:|https?:)/i.test(src) ? src : encodeURI(src);
      slot.src = resolvedSrc;
      slot.el.src = resolvedSrc;
      if (statusEl) {
        statusEl.title = src;
      }
    } else if (statusEl) {
      statusEl.textContent = "Sin configurar";
    }
  }

  function fadeAudioTo(slot, targetVolume, durationMs, pauseOnZero) {
    if (!slot.src) return;
    if (slot.fadeTimer) {
      clearInterval(slot.fadeTimer);
      slot.fadeTimer = null;
    }
    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    const startVol = slot.el.volume;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let step = 0;

    if (clampedTarget > 0 && slot.src && !audioCtrl.muted) {
      slot.el.play().catch(() => {});
    }

    slot.fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      const nextVol = startVol + (clampedTarget - startVol) * ratio;
      slot.el.volume = Math.max(0, Math.min(1, nextVol));

      if (ratio >= 1) {
        clearInterval(slot.fadeTimer);
        slot.fadeTimer = null;
        if (pauseOnZero && clampedTarget === 0) {
          slot.el.pause();
        }
      }
    }, 40);
  }

  function playSlotFromStart(slot, targetVolume, fadeMs, startTimeSec) {
    if (audioCtrl.muted || !slot.src) return;
    if (slot.fadeTimer) {
      clearInterval(slot.fadeTimer);
      slot.fadeTimer = null;
    }
    if (slot.pendingPlayHandler) {
      slot.el.removeEventListener("loadedmetadata", slot.pendingPlayHandler);
      slot.pendingPlayHandler = null;
    }

    const startAt = Math.max(0, Number(startTimeSec) || 0);
    let seekDone = false;
    const applySeek = () => {
      try {
        slot.el.currentTime = startAt;
        seekDone = true;
      } catch (_) {}
    };

    const startPlayback = () => {
      slot.pendingPlayHandler = null;
      if (audioCtrl.muted || !slot.src) return;
      if (startAt > 0 && !seekDone) {
        applySeek();
      }
      slot.el.volume = 0;
      slot.el.play().then(() => {
        if (startAt > 0 && Math.abs(slot.el.currentTime - startAt) > 1.5) {
          applySeek();
        }
        fadeAudioTo(slot, targetVolume, fadeMs, false);
      }).catch(() => {});
    };

    if (slot.el.readyState >= 1) {
      applySeek();
      startPlayback();
    } else {
      slot.pendingPlayHandler = startPlayback;
      slot.el.addEventListener("loadedmetadata", startPlayback, { once: true });
    }
  }

  function preloadWinnerTrackForAward(index) {
    if (audioCtrl.manualRevealOverride || !awards.length) return;
    const resolved = resolveAwardItem(awards[index], index);
    const track = resolved.revealTrack;
    if (!track || !track.src) return;

    const encoded = /^(blob:|data:|https?:)/i.test(track.src) ? track.src : encodeURI(track.src);
    audioCtrl.reveal.label = track.label || track.src.split("/").pop();
    if (audioCtrl.reveal.src !== encoded) {
      if (audioCtrl.reveal.fadeTimer) {
        clearInterval(audioCtrl.reveal.fadeTimer);
        audioCtrl.reveal.fadeTimer = null;
      }
      audioCtrl.reveal.el.pause();
      audioCtrl.reveal.src = encoded;
      audioCtrl.reveal.el.src = encoded;
    }
    if (dom.audioStatusReveal) {
      dom.audioStatusReveal.textContent = `♪ ${audioCtrl.reveal.label}`;
      dom.audioStatusReveal.classList.add("is-ready");
      dom.audioStatusReveal.title = track.src;
    }
  }

  function syncAudioForStage(stage, restartSuspense) {
    if (audioCtrl.muted || !audioCtrl.unlocked) return;

    const presVol = audioCfg.presentationVolume ?? 0.65;
    const suspVol = audioCfg.suspenseVolume ?? 0.85;
    const currentAward = awards[state.currentIndex] ? resolveAwardItem(awards[state.currentIndex], state.currentIndex) : null;
    const revealTrack = audioCtrl.manualRevealOverride || (currentAward ? currentAward.revealTrack : null);
    const revVol = revealTrack ? (revealTrack.volume ?? audioCfg.revealVolume ?? 0.9) : (audioCfg.revealVolume ?? 0.9);
    const revStart = revealTrack ? (Number(revealTrack.startTimeSec) || 0) : (Number(audioCfg.revealStartTimeSec) || 0);

    if (stage === "intro") {
      fadeAudioTo(audioCtrl.susp, 0, 500, true);
      fadeAudioTo(audioCtrl.reveal, 0, 500, true);
      if (audioCtrl.pres.src && audioCtrl.pres.el.paused) {
        fadeAudioTo(audioCtrl.pres, presVol, 800, false);
      } else if (audioCtrl.pres.src) {
        fadeAudioTo(audioCtrl.pres, presVol, 600, false);
      }
    } else if (stage === "nominees" || stage === "opening" || stage === "ready") {
      fadeAudioTo(audioCtrl.pres, 0, 550, true);
      fadeAudioTo(audioCtrl.reveal, 0, 600, true);
      if (audioCtrl.susp.src) {
        if (restartSuspense || audioCtrl.susp.el.paused) {
          playSlotFromStart(audioCtrl.susp, suspVol, 450, 0);
        } else {
          fadeAudioTo(audioCtrl.susp, suspVol, 350, false);
        }
      }
    } else if (stage === "revealed") {
      fadeAudioTo(audioCtrl.susp, 0, 750, true);
      if (audioCtrl.reveal.src) {
        playSlotFromStart(audioCtrl.reveal, revVol, 350, revStart);
      }
      if (!audioCtrl.reveal.src && audioCfg.resumePresentationAfterReveal && audioCtrl.pres.src) {
        setTimeout(() => {
          if (state.revealStage === "revealed" && !audioCtrl.muted) {
            fadeAudioTo(audioCtrl.pres, presVol, 1000, false);
          }
        }, 450);
      }
    }
  }

  function unlockAudioOnce() {
    if (audioCtrl.unlocked) return;
    audioCtrl.unlocked = true;
    const stage = state.showingIntro ? "intro" : state.revealStage;
    syncAudioForStage(stage, false);
  }

  function initAudio() {
    setupAudioSlot(
      audioCtrl.pres,
      audioCfg.presentationTrack,
      audioCfg.loopPresentation !== false,
      dom.audioStatusPres,
      `Esperando ${audioCfg.presentationTrack || "archivo"}`
    );
    setupAudioSlot(
      audioCtrl.susp,
      audioCfg.suspenseTrack,
      audioCfg.loopSuspense !== false,
      dom.audioStatusSusp,
      `Esperando ${audioCfg.suspenseTrack || "archivo"}`
    );
    const firstAwardTrack = awards.length ? resolveAwardItem(awards[0], 0).revealTrack : null;
    setupAudioSlot(
      audioCtrl.reveal,
      firstAwardTrack ? firstAwardTrack.src : (audioCfg.revealTrack || ""),
      false,
      dom.audioStatusReveal,
      "Esperando música de ganador"
    );
    if (awards.length) {
      preloadWinnerTrackForAward(0);
    }

    updateAudioToggleBtn();

    dom.inputAudioPres.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      audioCtrl.pres.src = url;
      audioCtrl.pres.el.src = url;
      dom.audioStatusPres.textContent = `✓ ${file.name}`;
      dom.audioStatusPres.classList.add("is-ready");
      audioCtrl.unlocked = true;
      syncAudioForStage(state.showingIntro ? "intro" : state.revealStage, false);
    });

    dom.inputAudioSusp.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      audioCtrl.susp.src = url;
      audioCtrl.susp.el.src = url;
      dom.audioStatusSusp.textContent = `✓ ${file.name}`;
      dom.audioStatusSusp.classList.add("is-ready");
      audioCtrl.unlocked = true;
      syncAudioForStage(state.showingIntro ? "intro" : state.revealStage, true);
    });

    dom.inputAudioReveal.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      audioCtrl.manualRevealOverride = { src: url, startTimeSec: 0, volume: audioCfg.revealVolume ?? 0.9, label: file.name };
      audioCtrl.reveal.src = url;
      audioCtrl.reveal.el.src = url;
      dom.audioStatusReveal.textContent = `✓ ${file.name}`;
      dom.audioStatusReveal.classList.add("is-ready");
      audioCtrl.unlocked = true;
      if (state.revealStage === "revealed") {
        syncAudioForStage("revealed", false);
      }
    });

    dom.btnToggleAudio.addEventListener("click", (e) => {
      e.currentTarget.blur();
      audioCtrl.muted = !audioCtrl.muted;
      audioCtrl.unlocked = true;
      updateAudioToggleBtn();
      if (audioCtrl.muted) {
        fadeAudioTo(audioCtrl.pres, 0, 200, true);
        fadeAudioTo(audioCtrl.susp, 0, 200, true);
        fadeAudioTo(audioCtrl.reveal, 0, 200, true);
      } else {
        syncAudioForStage(state.showingIntro ? "intro" : state.revealStage, false);
      }
    });
  }

  function updateAudioToggleBtn() {
    dom.btnToggleAudio.textContent = audioCtrl.muted ? "🔇" : "🔊";
    dom.btnToggleAudio.title = audioCtrl.muted ? "Audio silenciado (clic para activar)" : "Audio activo (clic para silenciar)";
  }

  // ========================================================================
  // RENDERIZADO DE CARTAS, NOMINADOS E IMPRESIÓN
  // ========================================================================
  function getStatuetteSvg(idPrefix) {
    return `
      <svg class="card-statuette" viewBox="0 0 120 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${idPrefix}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff3b0"/>
            <stop offset="28%" stop-color="#e3be5c"/>
            <stop offset="62%" stop-color="#b5892e"/>
            <stop offset="85%" stop-color="#edd079"/>
            <stop offset="100%" stop-color="#8b6418"/>
          </linearGradient>
          <linearGradient id="${idPrefix}-base" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#8e671c"/>
            <stop offset="35%" stop-color="#f2d57e"/>
            <stop offset="70%" stop-color="#c49a3a"/>
            <stop offset="100%" stop-color="#7c5915"/>
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="24" rx="11.5" ry="14" fill="url(#${idPrefix}-gold)"/>
        <rect x="54.5" y="36" width="11" height="8" rx="3" fill="url(#${idPrefix}-gold)"/>
        <path d="M35 49 C35 43, 85 43, 85 49 L81 74 C79 84, 71 92, 68 106 L69 175 L51 175 L52 106 C49 92, 41 84, 39 74 Z" fill="url(#${idPrefix}-gold)"/>
        <path d="M39 50 C36 66, 44 82, 60 84 C76 82, 84 66, 81 50" fill="none" stroke="rgba(120,82,16,0.45)" stroke-width="2.2"/>
        <line x1="60" y1="88" x2="60" y2="174" stroke="rgba(120,82,16,0.35)" stroke-width="1.6"/>
        <rect x="40" y="175" width="40" height="8" rx="2" fill="url(#${idPrefix}-base)"/>
        <path d="M35 183 L85 183 L89 200 L31 200 Z" fill="url(#${idPrefix}-base)"/>
        <rect x="26" y="200" width="68" height="11" rx="2" fill="url(#${idPrefix}-base)"/>
        <rect x="22" y="211" width="76" height="15" rx="3" fill="url(#${idPrefix}-base)"/>
        <ellipse cx="60" cy="226" rx="40" ry="5" fill="url(#${idPrefix}-gold)"/>
      </svg>
    `;
  }

  function resolveAwardItem(item, index) {
    const rawNominees = Array.isArray(item.nominees) ? item.nominees : [];
    const nominees = rawNominees.map((entry) => {
      if (typeof entry === "string") {
        return { name: entry, note: "" };
      }
      return { name: entry?.name || "", note: entry?.note || "" };
    }).filter((n) => n.name);

    const pool = Array.isArray(cfg.video?.defaultWinnerImages) ? cfg.video.defaultWinnerImages : [];
    let chosenImg = null;
    if (item.winnerImage) {
      chosenImg = typeof item.winnerImage === "string"
        ? { src: item.winnerImage, caption: "" }
        : { src: item.winnerImage.src || "", caption: item.winnerImage.caption || "" };
    } else if (pool.length > 0) {
      const idx = (typeof index === "number" ? index : 0) % pool.length;
      const entry = pool[idx];
      chosenImg = typeof entry === "string"
        ? { src: entry, caption: "" }
        : { src: entry?.src || "", caption: entry?.caption || "" };
    }
    const winnerImage = chosenImg && chosenImg.src ? chosenImg : null;

    // Pool rotativo de músicas para el ganador
    const trackPool = Array.isArray(cfg.audio?.revealTracks) ? cfg.audio.revealTracks : [];
    let chosenTrack = null;
    if (item.revealTrack) {
      chosenTrack = typeof item.revealTrack === "string"
        ? { src: item.revealTrack, startTimeSec: 0, volume: cfg.audio?.revealVolume ?? 0.9, label: item.revealTrack.split("/").pop() }
        : {
            src: item.revealTrack.src || "",
            startTimeSec: Number(item.revealTrack.startTimeSec) || 0,
            volume: item.revealTrack.volume ?? (cfg.audio?.revealVolume ?? 0.9),
            label: item.revealTrack.label || (item.revealTrack.src || "").split("/").pop()
          };
    } else if (trackPool.length > 0) {
      const tIdx = (typeof index === "number" ? index : 0) % trackPool.length;
      const entry = trackPool[tIdx];
      chosenTrack = typeof entry === "string"
        ? { src: entry, startTimeSec: 0, volume: cfg.audio?.revealVolume ?? 0.9, label: entry.split("/").pop() }
        : {
            src: entry?.src || "",
            startTimeSec: Number(entry?.startTimeSec) || 0,
            volume: entry?.volume ?? (cfg.audio?.revealVolume ?? 0.9),
            label: entry?.label || (entry?.src || "").split("/").pop()
          };
    } else if (cfg.audio?.revealTrack) {
      chosenTrack = {
        src: cfg.audio.revealTrack,
        startTimeSec: Number(cfg.audio.revealStartTimeSec) || 0,
        volume: cfg.audio.revealVolume ?? 0.9,
        label: cfg.audio.revealTrack.split("/").pop()
      };
    }
    const revealTrack = chosenTrack && chosenTrack.src ? chosenTrack : null;

    return {
      id: item.id || "award",
      ceremonyTitle: item.ceremonyTitle || cfg.ceremonyTitle || "Family Awards",
      edition: item.edition || cfg.edition || "",
      awardedLabel: item.awardedLabel || cfg.defaultAwardedLabel || "",
      category: item.category || "Categoría Especial",
      nominationLabel: item.nominationLabel || item.category || "Nominación",
      nominees,
      winnerImage,
      revealTrack,
      winnerName: item.winnerName || "Ganador",
      description: item.description || "",
      signature: item.signature || cfg.signature || "",
      dateText: item.dateText || cfg.dateText || "",
      tagline: item.tagline !== undefined ? item.tagline : (cfg.tagline || ""),
      envelopeHint: item.envelopeHint || "",
      transitionType: item.transitionType || state.transitionType
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildCardHtml(resolved, svgPrefix) {
    const footerParts = [resolved.signature, resolved.dateText].filter(Boolean).join(" • ");
    return `
      <div class="card-sheen"></div>
      <div class="card-top">
        ${getStatuetteSvg(svgPrefix)}
        <h2 class="card-script-title" contenteditable="true">${escapeHtml(resolved.ceremonyTitle)}</h2>
        <div class="card-edition" contenteditable="true">${escapeHtml(resolved.edition)}</div>
        <div class="card-awarded-label" contenteditable="true">${escapeHtml(resolved.awardedLabel)}</div>
      </div>

      <div class="card-middle">
        <div class="card-category" contenteditable="true">${escapeHtml(resolved.category)}</div>
        <div class="winner-slot">
          <div class="card-winner" contenteditable="true">${escapeHtml(resolved.winnerName)}</div>
          <div class="winner-suspense-veil" title="Clic o flecha derecha (→) para revelar al ganador">
            <span>Y el ganador es...</span>
          </div>
        </div>
        <p class="card-description" contenteditable="true">${escapeHtml(resolved.description)}</p>
      </div>

      <div class="card-bottom">
        <div class="card-footer-main" contenteditable="true">${escapeHtml(footerParts)}</div>
        ${resolved.tagline ? `<div class="card-tagline" contenteditable="true">• ${escapeHtml(resolved.tagline)} •</div>` : ""}
      </div>
    `;
  }

  function applyPrintConfigClasses() {
    const printCfg = cfg.print || {};
    const layout = printCfg.layout === "full-page" ? "full-page" : "card-5x7";
    let theme = "light-white";
    if (printCfg.theme === "dark-gala") {
      theme = "dark-gala";
    } else if (printCfg.theme === "light-ivory") {
      theme = "light-ivory";
    }
    const crop = printCfg.showCropMarks !== false;

    document.body.classList.add("print-single");
    updatePrintBodyClasses(layout, theme, crop);

    if (dom.printThemeSelect) dom.printThemeSelect.value = theme;
    if (dom.printLayoutSelect) dom.printLayoutSelect.value = layout;
  }

  function updatePrintBodyClasses(layout, theme, crop) {
    document.body.classList.remove(
      "print-layout-card-5x7",
      "print-layout-full-page",
      "print-theme-light-white",
      "print-theme-light-ivory",
      "print-theme-dark-gala",
      "print-crop-marks"
    );
    document.body.classList.add(`print-layout-${layout}`);
    document.body.classList.add(`print-theme-${theme}`);
    if (crop) {
      document.body.classList.add("print-crop-marks");
    }
  }

  function buildPrintDeck() {
    dom.printDeck.innerHTML = awards
      .map((raw, idx) => {
        const resolved = resolveAwardItem(raw, idx);
        return `
          <div class="print-page">
            <div class="crop-frame">
              <article class="award-card">
                ${buildCardHtml(resolved, `deck-${idx}`)}
              </article>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Menú lateral: SOLO muestra las nominaciones (nunca el nombre del ganador)
  function buildNavigationDots() {
    dom.dotsNav.innerHTML = "";
    if (cfg.video && cfg.video.showIntro) {
      const introDot = document.createElement("button");
      introDot.type = "button";
      introDot.className = "dot-pill";
      introDot.innerHTML = `
        <span class="dot-eyebrow">Apertura</span>
        <span class="dot-title">Portada de Ceremonia</span>
      `;
      introDot.addEventListener("click", (e) => {
        e.currentTarget.blur();
        stopAutoPlay();
        showIntroScene();
      });
      dom.dotsNav.appendChild(introDot);
    }

    awards.forEach((raw, index) => {
      const nominationTitle = raw.nominationLabel || raw.category || `Categoría ${index + 1}`;
      const numLabel = String(index + 1).padStart(2, "0");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dot-pill";
      btn.innerHTML = `
        <span class="dot-eyebrow">Nominación ${numLabel}</span>
        <span class="dot-title">${escapeHtml(nominationTitle)}</span>
      `;
      btn.addEventListener("click", (e) => {
        e.currentTarget.blur();
        stopAutoPlay();
        goToAward(index);
      });
      dom.dotsNav.appendChild(btn);
    });
  }

  function updateRevealButtonState() {
    const btn = dom.btnRevealWinner;
    btn.classList.remove("is-ready", "is-done");

    if (state.showingIntro || state.revealStage === "idle") {
      btn.disabled = true;
      btn.textContent = "✨ Revelar Ganador";
      dom.btnNext.disabled = awards.length === 0;
      dom.btnNext.textContent = "Iniciar ▶";
    } else if (state.revealStage === "nominees") {
      btn.disabled = true;
      btn.textContent = "👥 Mostrando nominados";
      dom.btnNext.disabled = false;
      dom.btnNext.textContent = "Abrir Sobre ▶";
    } else if (state.revealStage === "opening") {
      btn.disabled = true;
      btn.textContent = "⏳ Abriendo sobre...";
      dom.btnNext.disabled = true;
      dom.btnNext.textContent = "Abriendo...";
    } else if (state.revealStage === "ready") {
      btn.disabled = false;
      btn.textContent = "✨ Revelar Ganador";
      btn.classList.add("is-ready");
      dom.btnNext.disabled = false;
      dom.btnNext.textContent = "Revelar ▶";
    } else if (state.revealStage === "revealed") {
      btn.disabled = true;
      btn.textContent = "✓ Ganador Revelado";
      btn.classList.add("is-done");
      dom.btnNext.disabled = state.currentIndex >= awards.length - 1;
      dom.btnNext.textContent = "Siguiente ▶";
    }
  }

  function updateIndicators() {
    const pills = dom.dotsNav.querySelectorAll(".dot-pill");
    const offset = cfg.video && cfg.video.showIntro ? 1 : 0;

    pills.forEach((pill, i) => {
      if (state.showingIntro) {
        pill.classList.toggle("is-active", i === 0 && offset === 1);
      } else {
        pill.classList.toggle("is-active", i === state.currentIndex + offset);
      }
    });

    if (state.showingIntro) {
      dom.slideCounter.textContent = `Intro • ${awards.length} nominaciones`;
    } else {
      dom.slideCounter.textContent = `Nominación ${state.currentIndex + 1} de ${awards.length}`;
    }

    dom.btnPrev.disabled = state.showingIntro && !(cfg.video && cfg.video.showIntro);
    if (state.showingIntro) {
      dom.btnPrev.disabled = true;
    } else {
      dom.btnPrev.disabled = state.currentIndex === 0 && state.revealStage === "nominees" && !(cfg.video && cfg.video.showIntro);
    }
    dom.btnReplay.disabled = state.showingIntro;
    updateRevealButtonState();
  }

  function clearAllTimers() {
    state.phaseTimers.forEach((id) => clearTimeout(id));
    state.phaseTimers = [];
    if (state.autoPlayTimer) {
      clearTimeout(state.autoPlayTimer);
      state.autoPlayTimer = null;
    }
    if (state.progressRaf) {
      cancelAnimationFrame(state.progressRaf);
      state.progressRaf = null;
    }
  }

  function schedulePhase(fn, delay) {
    const id = setTimeout(fn, delay);
    state.phaseTimers.push(id);
  }

  function updateStageScale() {
    const stageRect = dom.theaterStage?.getBoundingClientRect();
    const stageW = stageRect ? stageRect.width : window.innerWidth;
    const stageH = stageRect ? stageRect.height : window.innerHeight;
    const availH = Math.max(300, stageH - 36);
    const availW = Math.max(280, stageW - 40);
    const scale = Math.min(1, availH / 750, availW / 540);
    document.documentElement.style.setProperty("--stage-scale", scale.toFixed(3));

    // Calcular ancho máximo de la imagen derecha sin tocar el sobre ni empujar la carta
    const freeRight = (stageW - 500 * scale) / 2;
    const reactionW = Math.max(115, Math.min(285, freeRight - 24));
    document.documentElement.style.setProperty("--reaction-w", `${Math.round(reactionW)}px`);
  }

  function hideWinnerReactions() {
    state.reactionToken += 1;
    if (!dom.winnerReactionDock) return;
    dom.winnerReactionDock.classList.add("is-instant-hide");
    dom.winnerReactionDock.classList.remove("is-visible");
    dom.winnerReactionDock.innerHTML = "";
  }

  function showWinnerReactions(resolved) {
    if (!dom.winnerReactionDock || !resolved.winnerImage) return;
    const fadeMs = Math.max(200, (cfg.video && cfg.video.winnerImageFadeMs) ?? 2000);
    const imgSrc = encodeURI(resolved.winnerImage.src);
    const token = ++state.reactionToken;

    dom.winnerReactionDock.style.setProperty("--reaction-fade-ms", `${fadeMs}ms`);
    dom.winnerReactionDock.classList.add("is-instant-hide");
    dom.winnerReactionDock.classList.remove("is-visible");

    const preloader = new Image();
    preloader.src = imgSrc;

    const triggerFadeIn = () => {
      if (token !== state.reactionToken || state.revealStage !== "revealed") return;
      dom.winnerReactionDock.innerHTML = `
        <figure class="reaction-card">
          <div class="reaction-img-wrap">
            <img class="reaction-img" src="${escapeHtml(imgSrc)}" alt="Reacción del ganador">
          </div>
        </figure>
      `;

      // Dos frames garantizan opacity: 0 con transición activa antes de pasar a opacity: 1
      requestAnimationFrame(() => {
        if (token !== state.reactionToken || state.revealStage !== "revealed") return;
        dom.winnerReactionDock.classList.remove("is-instant-hide");
        requestAnimationFrame(() => {
          if (token !== state.reactionToken || state.revealStage !== "revealed") return;
          dom.winnerReactionDock.classList.add("is-visible");
        });
      });
    };

    if (preloader.complete && preloader.naturalWidth > 0) {
      triggerFadeIn();
    } else {
      preloader.onload = triggerFadeIn;
      preloader.onerror = hideWinnerReactions;
    }
  }

  // ========================================================================
  // FLUJO DE ESCENAS (INTRO -> NOMINADOS -> SOBRE -> REVELACIÓN)
  // ========================================================================
  function showIntroScene() {
    clearAllTimers();
    hideWinnerReactions();
    state.showingIntro = true;
    state.revealStage = "idle";
    dom.introScreen.classList.add("is-active");
    dom.nomineesStage.classList.remove("is-active");
    dom.ensembleViewport.classList.add("is-hidden");
    dom.envelopeTeaser.classList.remove("is-visible");
    dom.progressFill.style.width = "0%";
    updateIndicators();
    syncAudioForStage("intro", false);

    if (state.isPlaying) {
      const duration = (cfg.video && cfg.video.introDurationMs) || 4000;
      startProgressBar(duration);
      state.autoPlayTimer = setTimeout(() => {
        goToAward(0);
      }, duration);
    }
  }

  function showNomineesScene(index) {
    const resolved = resolveAwardItem(awards[index], index);
    const numLabel = String(index + 1).padStart(2, "0");

    clearAllTimers();
    hideWinnerReactions();
    state.showingIntro = false;
    state.currentIndex = index;
    state.revealStage = "nominees";

    dom.introScreen.classList.remove("is-active");
    dom.ensembleViewport.classList.add("is-hidden");
    dom.envelopeTeaser.classList.remove("is-visible");

    dom.nomineesEyebrow.textContent = `Nominación #${numLabel}`;
    dom.nomineesCategory.textContent = resolved.category;
    dom.nomineesHeading.textContent = cfg.nomineesHeading || "Entre los nominados están...";
    dom.nomineesGrid.innerHTML = resolved.nominees
      .map((nominee, i) => `
        <div class="nominee-card" style="--i: ${i}">
          <span class="nominee-index">Nominado ${String(i + 1).padStart(2, "0")}</span>
          <span class="nominee-name">${escapeHtml(nominee.name)}</span>
          ${nominee.note ? `<span class="nominee-note">${escapeHtml(nominee.note)}</span>` : ""}
        </div>
      `)
      .join("");

    // Mantener la carta lista en segundo plano por si se imprime (Ctrl+P) desde esta pantalla
    dom.awardCard.innerHTML = buildCardHtml(resolved, "active");

    // Reiniciar animación de tarjetas de nominados
    dom.nomineesStage.classList.remove("is-active");
    void dom.nomineesStage.offsetWidth;
    dom.nomineesStage.classList.add("is-active");

    updateIndicators();
    preloadWinnerTrackForAward(index);
    syncAudioForStage("nominees", true);

    if (state.isPlaying) {
      const nomDur = (cfg.video && cfg.video.nomineesDurationMs) || 5500;
      startProgressBar(nomDur);
      state.autoPlayTimer = setTimeout(() => {
        startEnvelopeStage(false);
      }, nomDur);
    } else {
      dom.progressFill.style.width = "0%";
    }
  }

  function startEnvelopeStage(restartAudio) {
    const safeIndex = state.currentIndex;
    const resolved = resolveAwardItem(awards[safeIndex], safeIndex);
    const activeTransition = dom.transitionSelect.value === "auto"
      ? resolved.transitionType
      : dom.transitionSelect.value;

    clearAllTimers();
    hideWinnerReactions();
    state.showingIntro = false;
    state.revealStage = "opening";

    dom.introScreen.classList.remove("is-active");
    dom.nomineesStage.classList.remove("is-active");
    dom.ensembleViewport.classList.remove("is-hidden");

    const numLabel = String(safeIndex + 1).padStart(2, "0");
    dom.teaserEyebrow.textContent = resolved.envelopeHint || `Nominación #${numLabel}`;
    dom.teaserCategory.textContent = resolved.category;
    dom.teaserPrompt.textContent = "Y el ganador o ganadora es...";

    dom.awardCard.innerHTML = buildCardHtml(resolved, "active");
    dom.awardCard.classList.remove("play-sheen");

    const veil = dom.awardCard.querySelector(".winner-suspense-veil");
    if (veil) {
      veil.addEventListener("click", revealWinnerNow);
    }

    updateIndicators();
    preloadWinnerTrackForAward(safeIndex);
    syncAudioForStage("opening", Boolean(restartAudio));
    dom.ensemble.className = "ensemble";

    const suspenseMs = Math.max(500, (cfg.video && cfg.video.suspensePauseMs) ?? 1600);

    if (activeTransition === "envelope-reveal") {
      runEnvelopeRevealChoreography(suspenseMs);
    } else if (activeTransition === "spotlight-curtain") {
      runSimpleTransition("mode-spotlight", suspenseMs);
    } else if (activeTransition === "slide-cinematic") {
      runSimpleTransition("mode-slide", suspenseMs);
    } else {
      runSimpleTransition("mode-flip", suspenseMs);
    }

    if (state.isPlaying) {
      const minNeeded = activeTransition === "envelope-reveal"
        ? 4200 + suspenseMs + 3200
        : 1800 + suspenseMs + 3200;
      const slideDuration = Math.max(minNeeded, (cfg.video && cfg.video.slideDurationMs) || 13500);
      startProgressBar(slideDuration);
      state.autoPlayTimer = setTimeout(() => {
        advanceInAutoPlay();
      }, slideDuration);
    } else {
      dom.progressFill.style.width = "0%";
    }
  }

  function goToAward(index, options) {
    if (!awards.length) return;
    const safeIndex = Math.max(0, Math.min(awards.length - 1, index));
    const resolved = resolveAwardItem(awards[safeIndex], safeIndex);
    const skipNominees = Boolean(options && options.skipNominees);

    if (!skipNominees && resolved.nominees.length > 0) {
      showNomineesScene(safeIndex);
    } else {
      state.currentIndex = safeIndex;
      startEnvelopeStage(true);
    }
  }

  function revealWinnerNow() {
    if (state.showingIntro || state.revealStage === "revealed") return;
    if (state.revealStage === "opening" || state.revealStage === "nominees") return;

    state.revealStage = "revealed";
    dom.ensemble.classList.remove("phase-suspense");
    dom.ensemble.classList.add("phase-winner-revealed");
    dom.awardCard.classList.add("play-sheen");
    dom.envelopeTeaser.classList.remove("is-visible");
    updateRevealButtonState();
    syncAudioForStage("revealed", false);

    // Mostrar suavemente (opacidad 0 -> 1 en 2 segundos) la imagen correspondiente en el lateral derecho
    const resolved = resolveAwardItem(awards[state.currentIndex], state.currentIndex);
    const delayMs = Math.max(0, (cfg.video && cfg.video.winnerImagesDelayMs) ?? 1000);
    schedulePhase(() => {
      if (state.revealStage === "revealed") {
        showWinnerReactions(resolved);
      }
    }, delayMs);
  }

  function runEnvelopeRevealChoreography(suspenseMs) {
    dom.ensemble.classList.add("mode-envelope", "phase-closed", "phase-suspense");
    dom.envelopeTeaser.classList.add("is-visible");

    void dom.ensemble.offsetWidth;

    schedulePhase(() => {
      dom.ensemble.classList.remove("phase-closed");
      dom.ensemble.classList.add("phase-opening");
    }, 1750);

    schedulePhase(() => {
      dom.envelopeTeaser.classList.remove("is-visible");
      dom.ensemble.classList.remove("phase-opening");
      dom.ensemble.classList.add("phase-sliding");
    }, 3050);

    schedulePhase(() => {
      dom.ensemble.classList.remove("phase-sliding");
      dom.ensemble.classList.add("phase-revealed", "reveal-base");
      state.revealStage = "ready";
      updateRevealButtonState();
    }, 4000);

    if (state.isPlaying) {
      schedulePhase(() => {
        revealWinnerNow();
      }, 4000 + suspenseMs);
    }
  }

  function runSimpleTransition(modeClass, suspenseMs) {
    dom.ensemble.classList.add(modeClass, "phase-enter", "phase-suspense");
    dom.envelopeTeaser.classList.add("is-visible");
    void dom.ensemble.offsetWidth;

    schedulePhase(() => {
      dom.ensemble.classList.remove("phase-enter");
      dom.ensemble.classList.add("phase-revealed", "reveal-base");
      dom.envelopeTeaser.classList.remove("is-visible");
      state.revealStage = "ready";
      updateRevealButtonState();
    }, 950);

    if (state.isPlaying) {
      schedulePhase(() => {
        revealWinnerNow();
      }, 950 + suspenseMs);
    }
  }

  function advanceInAutoPlay() {
    const isLast = state.currentIndex >= awards.length - 1;
    if (isLast && !(cfg.video && cfg.video.loop)) {
      stopAutoPlay();
      return;
    }

    dom.ensemble.classList.add("phase-exiting");
    schedulePhase(() => {
      if (isLast) {
        if (cfg.video && cfg.video.showIntro) {
          showIntroScene();
        } else {
          goToAward(0);
        }
      } else {
        goToAward(state.currentIndex + 1);
      }
    }, 550);
  }

  function startProgressBar(durationMs) {
    state.slideStartedAt = performance.now();
    state.currentSlideDuration = durationMs;

    function tick(now) {
      if (!state.isPlaying) return;
      const elapsed = now - state.slideStartedAt;
      const pct = Math.min(100, (elapsed / state.currentSlideDuration) * 100);
      dom.progressFill.style.width = `${pct.toFixed(1)}%`;
      if (pct < 100) {
        state.progressRaf = requestAnimationFrame(tick);
      }
    }

    state.progressRaf = requestAnimationFrame(tick);
  }

  function startAutoPlay() {
    unlockAudioOnce();
    state.isPlaying = true;
    updatePlayButton();
    if (state.showingIntro) {
      showIntroScene();
    } else if (state.revealStage === "nominees") {
      showNomineesScene(state.currentIndex);
    } else {
      startEnvelopeStage(false);
    }
  }

  function stopAutoPlay() {
    state.isPlaying = false;
    if (state.autoPlayTimer) {
      clearTimeout(state.autoPlayTimer);
      state.autoPlayTimer = null;
    }
    if (state.progressRaf) {
      cancelAnimationFrame(state.progressRaf);
      state.progressRaf = null;
    }
    dom.progressFill.style.width = "0%";
    updatePlayButton();
  }

  function updatePlayButton() {
    dom.btnPlayPause.textContent = state.isPlaying ? "⏸ Pausar Auto-Play" : "▶ Auto-Play Continuo";
  }

  // Avance paso a paso con Flecha Derecha (→) y Siguiente ▶
  function stepForward() {
    unlockAudioOnce();
    stopAutoPlay();
    if (state.showingIntro) {
      goToAward(0);
    } else if (state.revealStage === "nominees") {
      startEnvelopeStage(false);
    } else if (state.revealStage === "opening") {
      return;
    } else if (state.revealStage === "ready") {
      revealWinnerNow();
    } else if (state.currentIndex < awards.length - 1) {
      goToAward(state.currentIndex + 1);
    }
  }

  function stepBackward() {
    unlockAudioOnce();
    stopAutoPlay();
    if (state.showingIntro) return;

    const currentResolved = resolveAwardItem(awards[state.currentIndex]);
    if (state.revealStage !== "nominees" && currentResolved.nominees.length > 0) {
      showNomineesScene(state.currentIndex);
    } else if (state.currentIndex > 0) {
      goToAward(state.currentIndex - 1);
    } else if (cfg.video && cfg.video.showIntro) {
      showIntroScene();
    }
  }

  function printSingleCard() {
    if (state.showingIntro || state.revealStage === "nominees") {
      dom.awardCard.innerHTML = buildCardHtml(resolveAwardItem(awards[state.currentIndex], state.currentIndex), "active");
    }
    document.body.classList.remove("print-all");
    document.body.classList.add("print-single");
    window.print();
  }

  function printAllCards() {
    buildPrintDeck();
    document.body.classList.remove("print-single");
    document.body.classList.add("print-all");
    window.print();
  }

  window.addEventListener("afterprint", () => {
    document.body.classList.remove("print-all");
    document.body.classList.add("print-single");
  });

  function toggleSidebar(collapse) {
    document.body.classList.toggle("sidebar-collapsed", collapse);
    setTimeout(updateStageScale, 370);
  }

  function initParticles() {
    if (!cfg.video || !cfg.video.enableParticles) {
      dom.canvas.style.display = "none";
      return;
    }

    const ctx = dom.canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const count = 48;
    const particles = [];

    function resize() {
      width = dom.canvas.width = window.innerWidth;
      height = dom.canvas.height = window.innerHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.6,
        vy: -(Math.random() * 0.35 + 0.12),
        vx: (Math.random() - 0.5) * 0.22,
        alpha: Math.random() * 0.55 + 0.15,
        twinkle: Math.random() * Math.PI * 2
      };
    }

    resize();
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }

    window.addEventListener("resize", resize);

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        p.twinkle += 0.03;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const a = p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 224, 128, ${a.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  function bindEvents() {
    window.addEventListener("resize", updateStageScale);
    window.addEventListener("pointerdown", unlockAudioOnce, { once: true });

    dom.btnStartCeremony.addEventListener("click", (e) => {
      e.currentTarget.blur();
      unlockAudioOnce();
      stopAutoPlay();
      goToAward(0);
    });

    dom.btnRevealWinner.addEventListener("click", (e) => {
      e.currentTarget.blur();
      unlockAudioOnce();
      revealWinnerNow();
    });

    dom.btnPlayPause.addEventListener("click", (e) => {
      e.currentTarget.blur();
      if (state.isPlaying) {
        stopAutoPlay();
      } else {
        startAutoPlay();
      }
    });

    dom.btnPrev.addEventListener("click", (e) => {
      e.currentTarget.blur();
      stepBackward();
    });

    dom.btnNext.addEventListener("click", (e) => {
      e.currentTarget.blur();
      stepForward();
    });

    dom.btnReplay.addEventListener("click", (e) => {
      e.currentTarget.blur();
      unlockAudioOnce();
      stopAutoPlay();
      if (state.showingIntro) return;
      if (state.revealStage === "nominees") {
        showNomineesScene(state.currentIndex);
      } else {
        startEnvelopeStage(true);
      }
    });

    dom.transitionSelect.addEventListener("change", () => {
      if (!state.showingIntro && state.revealStage !== "nominees") {
        startEnvelopeStage(false);
      }
    });

    dom.btnFullscreen.addEventListener("click", (e) => {
      e.currentTarget.blur();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });

    dom.btnHideSidebar.addEventListener("click", (e) => {
      e.currentTarget.blur();
      toggleSidebar(true);
    });
    dom.btnShowSidebar.addEventListener("click", (e) => {
      e.currentTarget.blur();
      toggleSidebar(false);
    });

    dom.printThemeSelect?.addEventListener("change", () => {
      const crop = (cfg.print && cfg.print.showCropMarks) !== false;
      updatePrintBodyClasses(dom.printLayoutSelect.value, dom.printThemeSelect.value, crop);
    });

    dom.printLayoutSelect?.addEventListener("change", () => {
      const crop = (cfg.print && cfg.print.showCropMarks) !== false;
      updatePrintBodyClasses(dom.printLayoutSelect.value, dom.printThemeSelect.value, crop);
    });

    dom.btnPrintCurrent.addEventListener("click", printSingleCard);
    dom.btnPrintAll.addEventListener("click", printAllCards);

    document.addEventListener("keydown", (e) => {
      if (e.target && e.target.isContentEditable) return;
      unlockAudioOnce();
      if (e.code === "Space") {
        e.preventDefault();
        dom.btnPlayPause.click();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        stepForward();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        stepBackward();
      } else if (e.key.toLowerCase() === "r") {
        dom.btnReplay.click();
      } else if (e.key === "Enter") {
        if (state.showingIntro) {
          goToAward(0);
        } else if (state.revealStage === "nominees") {
          startEnvelopeStage(false);
        } else if (state.revealStage === "ready") {
          revealWinnerNow();
        }
      }
    });
  }

  function init() {
    dom.brandTitle.textContent = cfg.ceremonyTitle || "Family Awards";
    dom.introEdition.textContent = cfg.edition || "";
    dom.introTitle.textContent = cfg.ceremonyTitle || "Family Awards";
    dom.introSubtitle.textContent = cfg.ceremonySubtitle || "";
    dom.envelopeSeal.textContent = cfg.envelopeSealText || "FAMILY AWARDS";
    document.getElementById("intro-statuette-slot").innerHTML = getStatuetteSvg("intro").replace('class="card-statuette"', 'class="intro-statuette"');

    applyPrintConfigClasses();
    buildNavigationDots();
    buildPrintDeck();
    updateStageScale();
    updatePlayButton();
    initAudio();
    initParticles();
    bindEvents();

    if (awards.length) {
      dom.awardCard.innerHTML = buildCardHtml(resolveAwardItem(awards[0], 0), "active");
    }

    if (state.showingIntro) {
      showIntroScene();
    } else {
      goToAward(0);
    }
  }

  init();
})();
