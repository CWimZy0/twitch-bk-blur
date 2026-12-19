(() => {
  "use strict";

  const STORAGE_KEY = "tbk_config_v1";

  const LOGO_DATA_URI =
    "data:image/png;base64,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";

  const RESERVED_ROUTES = new Set([
    "directory",
    "videos",
    "downloads",
    "jobs",
    "p",
    "products",
    "search",
    "settings",
    "subscriptions",
    "inventory",
    "drops",
    "wallet",
    "friends",
    "messages",
    "moderator",
    "popout",
    "embed",
    "u",
    "prime",
    "turbo",
    "login",
    "signup",
    "activate",
    "store",
    "annual-recap",
    "recap"
  ]);

  const CORNER_TEMPLATES = {
    br: { x: 0.74, y: 0.83, w: 0.23, h: 0.13 },
    bl: { x: 0.03, y: 0.83, w: 0.23, h: 0.13 },
    tr: { x: 0.74, y: 0.04, w: 0.23, h: 0.13 },
    tl: { x: 0.03, y: 0.04, w: 0.23, h: 0.13 },
    bar: { x: 0.2, y: 0.9, w: 0.6, h: 0.08 }
  };

  const DEFAULT_CONFIG = {
    globalEnabled: true,
    channels: {}
  };

  const IS_MAIN_FRAME =
    window === window.top ||
    location.hostname === "player.twitch.tv" ||
    location.hostname === "clips.twitch.tv";

  let config = structuredClone(DEFAULT_CONFIG);
  let currentChannel = null;
  let isEditing = false;
  let isPanelOpen = false;
  let panelManuallyMoved = false;
  let panelTab = "current";
  let tempHidden = false;
  let selectedZoneId = null;

  let activeVideo = null;
  let hostContainer = null;
  let overlayRoot = null;
  let frameBox = null;
  let drawGhost = null;
  let toastEl = null;
  let toastTimer = null;

  let topNavWrap = null;
  let siteBtn = null;
  let sitePanel = null;
  let sitePanelBody = null;
  let liveSliderRefs = null;

  let resizeObserver = null;
  let saveTimer = null;
  let suppressStorageEcho = false;

  // --- Утилиты конфигурации ---

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function uid() {
    return "z_" + Math.random().toString(36).slice(2, 9);
  }

  function hexToRgb(hex) {
    const clean = String(hex || "#0e0e10").replace("#", "");
    if (clean.length !== 6) return { r: 14, g: 14, b: 16 };
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return { r: 14, g: 14, b: 16 };
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function cleanChannelSlug(raw) {
    if (!raw) return null;
    let s = String(raw).trim().toLowerCase();
    if (s.includes("twitch.tv")) {
      try {
        const withProto = /^https?:\/\//.test(s) ? s : `https://${s}`;
        const u = new URL(withProto);
        if (u.hostname === "player.twitch.tv") {
          s = (u.searchParams.get("channel") || "").toLowerCase();
        } else {
          const parts = u.pathname.split("/").filter(Boolean);
          s = (parts[0] === "moderator" || parts[0] === "popout") ? (parts[1] || "") : (parts[0] || "");
        }
      } catch {
        return null;
      }
    }
    s = s.replace(/^@+/, "").split(/[/?#]/)[0];
    if (!/^[a-z0-9_]{2,26}$/.test(s)) return null;
    if (RESERVED_ROUTES.has(s)) return null;
    return s;
  }

  function normalizeZone(z, idx = 0) {
    const w = clamp(Number(z?.w) || 0.23, 0.015, 1);
    const h = clamp(Number(z?.h) || 0.13, 0.015, 1);
    const x = clamp(Number.isFinite(Number(z?.x)) ? Number(z.x) : 0.74, 0, 1 - w);
    const y = clamp(Number.isFinite(Number(z?.y)) ? Number(z.y) : 0.83, 0, 1 - h);
    return {
      id: String(z?.id || uid()),
      label: String(z?.label || `Баннер ${idx + 1}`),
      enabled: z?.enabled !== false,
      x,
      y,
      w,
      h,
      blur: clamp(Number.isFinite(Number(z?.blur)) ? Number(z.blur) : 22, 0, 60),
      tint: clamp(Number.isFinite(Number(z?.tint)) ? Number(z.tint) : 0.38, 0, 1),
      tintColor: String(z?.tintColor || "#0e0e10"),
      radius: clamp(Number.isFinite(Number(z?.radius)) ? Number(z.radius) : 8, 0, 32)
    };
  }

  function normalizeChannelEntry(entry) {
    const presets = {};
    const rawPresets = entry?.presets && typeof entry.presets === "object" ? entry.presets : null;
    if (rawPresets && Object.keys(rawPresets).length > 0) {
      for (const [key, p] of Object.entries(rawPresets)) {
        const zones = Array.isArray(p?.zones) ? p.zones.map((z, i) => normalizeZone(z, i)) : [];
        presets[key] = {
          name: String(p?.name || (key === "default" ? "Основная" : key)),
          zones
        };
      }
    } else {
      const legacyZones = Array.isArray(entry?.zones)
        ? entry.zones.map((z, i) => normalizeZone(z, i))
        : [];
      presets.default = {
        name: "Основная",
        zones: legacyZones
      };
    }

    const activePreset = presets[entry?.activePreset]
      ? entry.activePreset
      : Object.keys(presets)[0] || "default";

    return {
      enabled: entry?.enabled !== false,
      activePreset,
      presets
    };
  }

  function normalizeConfig(raw) {
    const out = {
      globalEnabled: raw?.globalEnabled !== false,
      channels: {}
    };
    if (raw?.channels && typeof raw.channels === "object") {
      for (const [rawName, entry] of Object.entries(raw.channels)) {
        const name = cleanChannelSlug(rawName);
        if (name && entry && typeof entry === "object") {
          out.channels[name] = normalizeChannelEntry(entry);
        }
      }
    }
    return out;
  }

  function ensureChannelEntry(channel) {
    if (!config.channels[channel]) {
      config.channels[channel] = {
        enabled: true,
        activePreset: "default",
        presets: {
          default: {
            name: "Основная",
            zones: []
          }
        }
      };
    }
    return config.channels[channel];
  }

  function getActivePresetObj(channel) {
    const entry = config.channels[channel];
    if (!entry) return null;
    return entry.presets[entry.activePreset] || Object.values(entry.presets)[0] || null;
  }

  function getActiveZones(channel, includeDisabled = false) {
    const entry = config.channels[channel];
    if (!entry) return [];
    const preset = getActivePresetObj(channel);
    if (!preset || !Array.isArray(preset.zones)) return [];
    return includeDisabled ? preset.zones : preset.zones.filter((z) => z.enabled !== false);
  }

  function saveConfig(immediate = false) {
    const writeNow = () => {
      suppressStorageEcho = true;
      try {
        chrome.storage.local.set({ [STORAGE_KEY]: config }, () => {
          void chrome.runtime.lastError;
          setTimeout(() => {
            suppressStorageEcho = false;
          }, 90);
        });
      } catch {
        suppressStorageEcho = false;
      }
    };
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (immediate) {
      writeNow();
    } else {
      saveTimer = setTimeout(writeNow, 110);
    }
  }

  function loadConfig(cb) {
    chrome.storage.local.get([STORAGE_KEY], (res) => {
      config = normalizeConfig(res?.[STORAGE_KEY]);
      if (cb) cb();
    });
  }

  // --- Определение текущего канала на Twitch SPA ---

  function extractSlugFromHref(href) {
    if (!href) return null;
    try {
      const u = new URL(href, location.origin);
      if (!u.hostname.endsWith("twitch.tv")) return null;
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length === 0) return null;
      if ((parts[0] === "moderator" || parts[0] === "popout") && parts[1]) {
        return cleanChannelSlug(parts[1]);
      }
      return cleanChannelSlug(parts[0]);
    } catch {
      return null;
    }
  }

  function detectCurrentChannel() {
    const host = location.hostname.toLowerCase();

    if (host === "player.twitch.tv") {
      const params = new URLSearchParams(location.search);
      const ch = cleanChannelSlug(params.get("channel"));
      if (ch) return ch;
    }

    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length > 0) {
      const first = parts[0].toLowerCase();
      if ((first === "moderator" || first === "popout") && parts[1]) {
        const modCh = cleanChannelSlug(parts[1]);
        if (modCh) return modCh;
      }
      if (!RESERVED_ROUTES.has(first)) {
        const direct = cleanChannelSlug(first);
        if (direct) return direct;
      }
    }

    const domSelectors = [
      '.persistent-player a[data-a-target="player-info-title"]',
      'a[data-a-target="player-info-title"]',
      '.channel-info-content a[href^="/"]',
      '[data-a-target="stream-title"] ~ div a[href^="/"]',
      "h1.tw-title"
    ];

    for (const sel of domSelectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      if (el.tagName === "A") {
        const slug = extractSlugFromHref(el.getAttribute("href"));
        if (slug) return slug;
      } else {
        const parentLink = el.closest('a[href^="/"]');
        if (parentLink) {
          const slug = extractSlugFromHref(parentLink.getAttribute("href"));
          if (slug) return slug;
        }
      }
    }

    return null;
  }

  // --- Поиск <video> и безопасный выбор уже позиционированного контейнера плеера ---

  function findBestVideo() {
    const candidates = Array.from(
      document.querySelectorAll(
        '[data-a-target="video-player"] video, .video-player__container video, video'
      )
    );
    let best = null;
    let bestArea = 0;
    for (const v of candidates) {
      const r = v.getBoundingClientRect();
      const area = r.width * r.height;
      if (r.width >= 160 && r.height >= 90 && area > bestArea) {
        bestArea = area;
        best = v;
      }
    }
    return best;
  }

  function isUsablePositionedHost(el, vidRect) {
    if (!el || el === document.body || el === document.documentElement) return false;
    const pos = getComputedStyle(el).position;
    if (pos === "static") return false;
    const r = el.getBoundingClientRect();
    return r.width >= vidRect.width * 0.85 && r.height >= vidRect.height * 0.85 && r.height >= 80;
  }

  function resolveSafePlayerHost(video) {
    const vidRect = video.getBoundingClientRect();
    if (vidRect.width <= 0 || vidRect.height <= 0) return null;

    const fsEl = document.fullscreenElement;
    if (fsEl && fsEl !== video && fsEl.contains(video) && isUsablePositionedHost(fsEl, vidRect)) {
      return fsEl;
    }

    const namedCandidates = [
      video.closest(".video-player__container"),
      video.closest('[data-a-target="video-player"]')
    ];
    for (const c of namedCandidates) {
      if (c && isUsablePositionedHost(c, vidRect)) {
        return c;
      }
    }

    let node = video.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      if (isUsablePositionedHost(node, vidRect)) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  }

  function computeRenderedVideoFrame(video, host) {
    const hostRect = host.getBoundingClientRect();
    const vidRect = video.getBoundingClientRect();
    if (vidRect.width <= 0 || vidRect.height <= 0 || hostRect.width <= 0 || hostRect.height <= 0) {
      return null;
    }

    const vw = video.videoWidth || 16;
    const vh = video.videoHeight || 9;
    const videoAspect = vw / vh;
    const elemAspect = vidRect.width / vidRect.height;
    const fit = (getComputedStyle(video).objectFit || "contain").toLowerCase();

    let renderW = vidRect.width;
    let renderH = vidRect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (fit === "fill") {
      // Кадр занимает весь элемент video
    } else if (fit === "cover") {
      if (elemAspect > videoAspect) {
        renderW = vidRect.width;
        renderH = renderW / videoAspect;
        offsetY = (vidRect.height - renderH) / 2;
      } else {
        renderH = vidRect.height;
        renderW = renderH * videoAspect;
        offsetX = (vidRect.width - renderW) / 2;
      }
    } else {
      if (elemAspect > videoAspect) {
        renderH = vidRect.height;
        renderW = renderH * videoAspect;
        offsetX = (vidRect.width - renderW) / 2;
      } else {
        renderW = vidRect.width;
        renderH = renderW / videoAspect;
        offsetY = (vidRect.height - renderH) / 2;
      }
    }

    return {
      left: vidRect.left - hostRect.left + offsetX,
      top: vidRect.top - hostRect.top + offsetY,
      width: renderW,
      height: renderH
    };
  }

  function updateFrameGeometry() {
    if (!activeVideo || !hostContainer || !frameBox) return;
    const rect = computeRenderedVideoFrame(activeVideo, hostContainer);
    if (!rect) return;
    frameBox.style.left = `${rect.left.toFixed(2)}px`;
    frameBox.style.top = `${rect.top.toFixed(2)}px`;
    frameBox.style.width = `${rect.width.toFixed(2)}px`;
    frameBox.style.height = `${rect.height.toFixed(2)}px`;
  }

  // --- Сборка оверлея зон поверх видео ---

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("tbk-toast-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.classList.remove("tbk-toast-show");
    }, 1700);
  }

  function ensureOverlayMounted() {
    const video = findBestVideo();
    if (!video) return false;

    const host = resolveSafePlayerHost(video);
    if (!host) return false;

    const hostChanged = host !== hostContainer || !overlayRoot || !host.contains(overlayRoot);
    const videoChanged = video !== activeVideo;

    if (!overlayRoot) {
      overlayRoot = document.createElement("div");
      overlayRoot.id = "tbk-overlay-root";

      frameBox = document.createElement("div");
      frameBox.id = "tbk-frame-box";
      setupFrameDrawingEvents(frameBox);

      drawGhost = document.createElement("div");
      drawGhost.id = "tbk-draw-ghost";
      frameBox.appendChild(drawGhost);

      toastEl = document.createElement("div");
      toastEl.id = "tbk-toast";

      overlayRoot.appendChild(frameBox);
      overlayRoot.appendChild(toastEl);
    }

    if (hostChanged) {
      host.appendChild(overlayRoot);
      hostContainer = host;
    }

    if (videoChanged || hostChanged) {
      if (activeVideo) {
        activeVideo.removeEventListener("loadedmetadata", updateFrameGeometry);
        activeVideo.removeEventListener("resize", updateFrameGeometry);
        activeVideo.removeEventListener("playing", updateFrameGeometry);
      }
      activeVideo = video;
      activeVideo.addEventListener("loadedmetadata", updateFrameGeometry);
      activeVideo.addEventListener("resize", updateFrameGeometry);
      activeVideo.addEventListener("playing", updateFrameGeometry);

      if (resizeObserver) resizeObserver.disconnect();
      resizeObserver = new ResizeObserver(() => {
        updateFrameGeometry();
      });
      resizeObserver.observe(hostContainer);
      resizeObserver.observe(activeVideo);
    }

    updateFrameGeometry();
    return true;
  }

  function applyZoneVisualStyle(zoneEl, zone) {
    zoneEl.style.left = `${(zone.x * 100).toFixed(3)}%`;
    zoneEl.style.top = `${(zone.y * 100).toFixed(3)}%`;
    zoneEl.style.width = `${(zone.w * 100).toFixed(3)}%`;
    zoneEl.style.height = `${(zone.h * 100).toFixed(3)}%`;
    zoneEl.style.borderRadius = `${zone.radius}px`;
    zoneEl.classList.toggle("tbk-badge-inside", zone.y < 0.055);
    zoneEl.classList.toggle("tbk-zone-disabled", zone.enabled === false);

    const fill = zoneEl.querySelector(".tbk-zone-fill");
    if (fill) {
      const { r, g, b } = hexToRgb(zone.tintColor);
      fill.style.backgroundColor = `rgba(${r}, ${g}, ${b}, ${zone.tint.toFixed(3)})`;
      const blurCss = zone.blur > 0 ? `blur(${zone.blur}px)` : "none";
      fill.style.backdropFilter = blurCss;
      fill.style.webkitBackdropFilter = blurCss;
    }
  }

  function updateZoneDomInPlace(zone) {
    if (!frameBox) return;
    const el = frameBox.querySelector(`.tbk-zone[data-zone-id="${zone.id}"]`);
    if (el) applyZoneVisualStyle(el, zone);
  }

  function updateRangeFill(inputEl) {
    if (!inputEl) return;
    const min = Number(inputEl.min) || 0;
    const max = Number(inputEl.max) || 100;
    const val = Number(inputEl.value) || 0;
    const pct = max > min ? clamp(((val - min) / (max - min)) * 100, 0, 100) : 0;
    inputEl.style.setProperty("--tbk-fill", `${pct.toFixed(2)}%`);
  }

  function syncLiveSlidersFromZone(zone) {
    if (!liveSliderRefs || !zone || liveSliderRefs.zoneId !== zone.id) return;
    const setOne = (ref, val, formatted) => {
      if (!ref) return;
      ref.input.value = String(val);
      ref.valEl.textContent = formatted;
      updateRangeFill(ref.input);
    };
    const wPct = Math.round(zone.w * 1000) / 10;
    const hPct = Math.round(zone.h * 1000) / 10;
    const xPct = Math.round(zone.x * 1000) / 10;
    const yPct = Math.round(zone.y * 1000) / 10;
    setOne(liveSliderRefs.w, wPct, `${wPct.toFixed(1)}%`);
    setOne(liveSliderRefs.h, hPct, `${hPct.toFixed(1)}%`);
    setOne(liveSliderRefs.x, xPct, `${xPct.toFixed(1)}%`);
    setOne(liveSliderRefs.y, yPct, `${yPct.toFixed(1)}%`);
  }

  function renderZones() {
    const mounted = ensureOverlayMounted();
    if (mounted) {
      overlayRoot.classList.toggle("tbk-editing", isEditing);
      overlayRoot.classList.toggle("tbk-temp-hidden", tempHidden && !isEditing);

      for (const el of Array.from(frameBox.querySelectorAll(".tbk-zone"))) {
        el.remove();
      }

      const channelEntry = currentChannel ? config.channels[currentChannel] : null;
      const shouldRenderNormal =
        config.globalEnabled &&
        currentChannel &&
        channelEntry &&
        channelEntry.enabled !== false;

      const allZones = currentChannel ? getActiveZones(currentChannel, true) : [];
      if (selectedZoneId && !allZones.some((z) => z.id === selectedZoneId)) {
        selectedZoneId = allZones[0]?.id || null;
      } else if (!selectedZoneId && allZones.length > 0) {
        selectedZoneId = allZones[0].id;
      }

      const zonesToShow = isEditing
        ? allZones
        : (shouldRenderNormal ? getActiveZones(currentChannel, false) : []);

      if (!isEditing && zonesToShow.length === 0) {
        frameBox.style.display = "none";
      } else {
        frameBox.style.display = "block";
        updateFrameGeometry();

        zonesToShow.forEach((zone, index) => {
          const zoneEl = document.createElement("div");
          zoneEl.className = "tbk-zone";
          zoneEl.dataset.zoneId = zone.id;
          if (isEditing && zone.id === selectedZoneId) {
            zoneEl.classList.add("tbk-selected");
          }

          const fill = document.createElement("div");
          fill.className = "tbk-zone-fill";
          zoneEl.appendChild(fill);

          if (isEditing) {
            const badge = document.createElement("div");
            badge.className = "tbk-zone-badge";

            const titleSpan = document.createElement("span");
            titleSpan.textContent = `${zone.label || `Баннер ${index + 1}`}${zone.enabled === false ? " (выкл)" : ""}`;
            badge.appendChild(titleSpan);

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "tbk-zone-del";
            delBtn.title = "Удалить зону (Delete)";
            delBtn.textContent = "×";
            delBtn.addEventListener("pointerdown", (ev) => ev.stopPropagation());
            delBtn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              deleteZone(zone.id);
            });
            badge.appendChild(delBtn);
            zoneEl.appendChild(badge);

            const dirs = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
            for (const dir of dirs) {
              const h = document.createElement("div");
              h.className = `tbk-handle tbk-handle-${dir}`;
              h.dataset.dir = dir;
              setupZoneResizeEvent(h, zoneEl, zone, dir);
              zoneEl.appendChild(h);
            }

            setupZoneMoveEvent(zoneEl, zone);
          }

          applyZoneVisualStyle(zoneEl, zone);
          frameBox.appendChild(zoneEl);
        });
      }
    }

    updateSiteButtonState();
    if (isPanelOpen) {
      renderSitePanelBody();
    }
  }

  // --- Перетаскивание и рисование рамок на видео ---

  function setupZoneMoveEvent(zoneEl, zone) {
    zoneEl.addEventListener("pointerdown", (e) => {
      if (!isEditing || e.button !== 0) return;
      if (e.target.closest(".tbk-handle") || e.target.closest(".tbk-zone-del")) return;
      e.preventDefault();
      e.stopPropagation();

      if (selectedZoneId !== zone.id) {
        selectedZoneId = zone.id;
        for (const el of frameBox.querySelectorAll(".tbk-zone")) {
          el.classList.toggle("tbk-selected", el.dataset.zoneId === zone.id);
        }
        if (isPanelOpen) renderSitePanelBody();
      }

      const boxRect = frameBox.getBoundingClientRect();
      if (boxRect.width <= 0 || boxRect.height <= 0) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = zone.x;
      const origY = zone.y;

      zoneEl.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dx = (ev.clientX - startX) / boxRect.width;
        const dy = (ev.clientY - startY) / boxRect.height;
        zone.x = clamp(origX + dx, 0, 1 - zone.w);
        zone.y = clamp(origY + dy, 0, 1 - zone.h);
        applyZoneVisualStyle(zoneEl, zone);
        syncLiveSlidersFromZone(zone);
      };

      const onUp = (ev) => {
        zoneEl.releasePointerCapture(ev.pointerId);
        zoneEl.removeEventListener("pointermove", onMove);
        zoneEl.removeEventListener("pointerup", onUp);
        zoneEl.removeEventListener("pointercancel", onUp);
        saveConfig(true);
      };

      zoneEl.addEventListener("pointermove", onMove);
      zoneEl.addEventListener("pointerup", onUp);
      zoneEl.addEventListener("pointercancel", onUp);
    });
  }

  function setupZoneResizeEvent(handleEl, zoneEl, zone, dir) {
    handleEl.addEventListener("pointerdown", (e) => {
      if (!isEditing || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const boxRect = frameBox.getBoundingClientRect();
      if (boxRect.width <= 0 || boxRect.height <= 0) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const orig = { x: zone.x, y: zone.y, w: zone.w, h: zone.h };
      const minSize = 0.018;

      handleEl.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dx = (ev.clientX - startX) / boxRect.width;
        const dy = (ev.clientY - startY) / boxRect.height;

        let left = orig.x;
        let top = orig.y;
        let right = orig.x + orig.w;
        let bottom = orig.y + orig.h;

        if (dir.includes("w")) left = clamp(orig.x + dx, 0, right - minSize);
        if (dir.includes("e")) right = clamp(orig.x + orig.w + dx, left + minSize, 1);
        if (dir.includes("n")) top = clamp(orig.y + dy, 0, bottom - minSize);
        if (dir.includes("s")) bottom = clamp(orig.y + orig.h + dy, top + minSize, 1);

        zone.x = left;
        zone.y = top;
        zone.w = right - left;
        zone.h = bottom - top;
        applyZoneVisualStyle(zoneEl, zone);
        syncLiveSlidersFromZone(zone);
      };

      const onUp = (ev) => {
        handleEl.releasePointerCapture(ev.pointerId);
        handleEl.removeEventListener("pointermove", onMove);
        handleEl.removeEventListener("pointerup", onUp);
        handleEl.removeEventListener("pointercancel", onUp);
        saveConfig(true);
      };

      handleEl.addEventListener("pointermove", onMove);
      handleEl.addEventListener("pointerup", onUp);
      handleEl.addEventListener("pointercancel", onUp);
    });
  }

  function setupFrameDrawingEvents(box) {
    box.addEventListener("dblclick", (e) => {
      if (isEditing) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    box.addEventListener("pointerdown", (e) => {
      if (!isEditing || e.button !== 0 || !currentChannel) return;
      if (e.target !== box) return;
      e.preventDefault();
      e.stopPropagation();

      const boxRect = box.getBoundingClientRect();
      if (boxRect.width <= 0 || boxRect.height <= 0) return;

      const startNx = clamp((e.clientX - boxRect.left) / boxRect.width, 0, 1);
      const startNy = clamp((e.clientY - boxRect.top) / boxRect.height, 0, 1);
      let curNx = startNx;
      let curNy = startNy;

      drawGhost.style.display = "block";
      drawGhost.style.left = `${(startNx * 100).toFixed(2)}%`;
      drawGhost.style.top = `${(startNy * 100).toFixed(2)}%`;
      drawGhost.style.width = "0%";
      drawGhost.style.height = "0%";

      box.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        curNx = clamp((ev.clientX - boxRect.left) / boxRect.width, 0, 1);
        curNy = clamp((ev.clientY - boxRect.top) / boxRect.height, 0, 1);
        const x = Math.min(startNx, curNx);
        const y = Math.min(startNy, curNy);
        const w = Math.abs(curNx - startNx);
        const h = Math.abs(curNy - startNy);
        drawGhost.style.left = `${(x * 100).toFixed(2)}%`;
        drawGhost.style.top = `${(y * 100).toFixed(2)}%`;
        drawGhost.style.width = `${(w * 100).toFixed(2)}%`;
        drawGhost.style.height = `${(h * 100).toFixed(2)}%`;
      };

      const onUp = (ev) => {
        box.releasePointerCapture(ev.pointerId);
        box.removeEventListener("pointermove", onMove);
        box.removeEventListener("pointerup", onUp);
        box.removeEventListener("pointercancel", onUp);
        drawGhost.style.display = "none";

        const x = Math.min(startNx, curNx);
        const y = Math.min(startNy, curNy);
        const w = Math.abs(curNx - startNx);
        const h = Math.abs(curNy - startNy);

        if (w >= 0.02 && h >= 0.02) {
          addZoneToChannel(currentChannel, { x, y, w, h });
        }
      };

      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerup", onUp);
      box.addEventListener("pointercancel", onUp);
    });
  }

  function addZoneToChannel(channel, rectOverrides = null) {
    if (!channel) return;
    const entry = ensureChannelEntry(channel);
    entry.enabled = true;
    const preset = getActivePresetObj(channel);
    if (!preset) return;

    const idx = preset.zones.length;
    const newZone = normalizeZone(
      {
        id: uid(),
        label: `Баннер ${idx + 1}`,
        enabled: true,
        x: rectOverrides?.x ?? clamp(0.74 - (idx % 3) * 0.04, 0.04, 0.76),
        y: rectOverrides?.y ?? clamp(0.83 - (idx % 3) * 0.05, 0.04, 0.85),
        w: rectOverrides?.w ?? 0.23,
        h: rectOverrides?.h ?? 0.13,
        blur: 22,
        tint: 0.38,
        tintColor: "#0e0e10",
        radius: 8
      },
      idx
    );

    preset.zones.push(newZone);
    selectedZoneId = newZone.id;
    saveConfig(true);
    renderZones();
  }

  function deleteZone(zoneId) {
    if (!currentChannel) return;
    const preset = getActivePresetObj(currentChannel);
    if (!preset) return;
    preset.zones = preset.zones.filter((z) => z.id !== zoneId);
    if (selectedZoneId === zoneId) {
      selectedZoneId = preset.zones[0]?.id || null;
    }
    saveConfig(true);
    renderZones();
  }

  function setEditing(next) {
    isEditing = Boolean(next);
    if (isEditing && currentChannel) {
      const zones = getActiveZones(currentChannel, true);
      if (!selectedZoneId || !zones.some((z) => z.id === selectedZoneId)) {
        selectedZoneId = zones[0]?.id || null;
      }
    }
    renderZones();
  }

  function getPanelMountRoot() {
    const fsEl = document.fullscreenElement;
    if (fsEl && fsEl.tagName !== "VIDEO") return fsEl;
    return document.body;
  }

  function anchorPanelUnderButton() {
    if (!sitePanel || panelManuallyMoved || !siteBtn || document.fullscreenElement) return;
    const r = siteBtn.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const panelW = 360;
    const topPx = Math.max(8, Math.round(r.bottom + 8));
    const leftPx = clamp(Math.round(r.right - panelW), 8, Math.max(8, window.innerWidth - panelW - 10));
    sitePanel.style.right = "auto";
    sitePanel.style.top = `${topPx}px`;
    sitePanel.style.left = `${leftPx}px`;
  }

  function setPanelOpen(next) {
    if (!IS_MAIN_FRAME) return;
    ensureSitePanelMounted();
    const mountRoot = getPanelMountRoot();
    if (mountRoot && sitePanel.parentElement !== mountRoot) {
      mountRoot.appendChild(sitePanel);
    }
    isPanelOpen = Boolean(next);
    if (isPanelOpen) {
      anchorPanelUnderButton();
    } else if (isEditing) {
      isEditing = false;
    }
    sitePanel.classList.toggle("tbk-open", isPanelOpen);
    renderZones();
  }

  function toggleTempHidden() {
    tempHidden = !tempHidden;
    renderZones();
    showToast(tempHidden ? "Блюр БК временно скрыт (Alt+B)" : "Блюр БК включён");
  }

  // --- ПЛАВАЮЩАЯ GUI-ПАНЕЛЬ ПРЯМО НА САЙТЕ TWITCH ---

  const TBK_ICONS = {
    frame: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5H3.5a1 1 0 0 0-1 1V5M11 2.5h1.5a1 1 0 0 1 1 1V5M5 13.5H3.5a1 1 0 0 1-1-1V11M11 13.5h1.5a1 1 0 0 0 1-1V11"/><rect x="5.5" y="5.5" width="5" height="5" rx="1"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    crosshair: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="8" r="4.5"/><path d="M8 1.5v2.5M8 12v2.5M1.5 8H4M12 8h2.5"/></svg>',
    eyeOff: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l12 12M6.6 6.7a2 2 0 0 0 2.7 2.7M4.2 4.3C2.8 5.3 1.8 6.8 1.5 8c.8 2.8 3.6 4.8 6.5 4.8 1.2 0 2.4-.4 3.4-1M6.5 3.3c.5-.1 1-.1 1.5-.1 2.9 0 5.7 2 6.5 4.8-.3 1-.9 2-1.8 2.8"/></svg>',
    eye: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8c.8-2.8 3.6-4.8 6.5-4.8S13.7 5.2 14.5 8c-.8 2.8-3.6 4.8-6.5 4.8S2.3 10.8 1.5 8Z"/><circle cx="8" cy="8" r="2.1"/></svg>',
    download: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M5 7.2 8 10.2l3-3"/><path d="M2.8 12.8h10.4"/></svg>',
    upload: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V3M5 5.8 8 2.8l3 3"/><path d="M2.8 12.8h10.4"/></svg>',
    copy: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5"/><path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',
    file: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.2h5.2L12.5 5.5v8.3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z"/><path d="M9 2.3v3.3h3.3"/></svg>',
    share: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.3 2.7 7.5 8.5"/><path d="M12.5 9.5v3a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12.5v-7A1.5 1.5 0 0 1 4 4h3"/></svg>',
    trash: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.2h10M6.2 4.2V2.9a.7.7 0 0 1 .7-.7h2.2a.7.7 0 0 1 .7.7v1.3M4.3 4.2l.6 8.6a1 1 0 0 0 1 .9h4.2a1 1 0 0 0 1-.9l.6-8.6"/></svg>'
  };

  function makeToggleSwitch(checked, onChange, opts = {}) {
    const label = document.createElement("label");
    label.className = "tbk-switch" + (opts.small ? " tbk-switch-sm" : "");
    if (opts.title) label.title = opts.title;
    if (opts.id) label.id = opts.id;
    label.addEventListener("pointerdown", (e) => e.stopPropagation());
    label.addEventListener("mousedown", (e) => e.stopPropagation());
    label.addEventListener("click", (e) => e.stopPropagation());

    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.checked = Boolean(checked);
    inp.addEventListener("change", () => onChange(inp.checked));

    const track = document.createElement("span");
    track.className = "tbk-switch-track";

    label.append(inp, track);
    return { el: label, input: inp };
  }

  function ensureSitePanelMounted() {
    if (!IS_MAIN_FRAME || sitePanel || !document.body) return;

    sitePanel = document.createElement("div");
    sitePanel.id = "tbk-site-panel";
    sitePanel.addEventListener("keydown", (e) => e.stopPropagation());

    const header = document.createElement("div");
    header.className = "tbk-sp-header";

    const brand = document.createElement("div");
    brand.className = "tbk-sp-brand";
    const brandIcon = document.createElement("span");
    brandIcon.className = "tbk-sp-brand-icon";
    brandIcon.innerHTML = TBK_ICONS.frame;
    const brandTxt = document.createElement("span");
    brandTxt.textContent = "Twitch BK Blur";
    const kbdBadge = document.createElement("span");
    kbdBadge.className = "tbk-kbd-badge";
    kbdBadge.textContent = "Alt+B";
    kbdBadge.title = "Alt+B — мигнуть блюром · Alt+E — режим разметки";
    brand.append(brandIcon, brandTxt, kbdBadge);

    const headActions = document.createElement("div");
    headActions.className = "tbk-sp-head-actions";

    const globalSwitch = makeToggleSwitch(
      config.globalEnabled,
      (nextVal) => {
        config.globalEnabled = nextVal;
        if (!config.globalEnabled) {
          isEditing = false;
          tempHidden = false;
        }
        saveConfig(true);
        renderZones();
        showToast(config.globalEnabled ? "Блюр включён" : "Блюр выключен");
      },
      { id: "tbk-sp-global-switch", title: "Глобально включить или выключить блюр" }
    );
    globalSwitch.input.id = "tbk-sp-global-input";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "tbk-sp-close";
    closeBtn.title = "Закрыть панель";
    closeBtn.innerHTML = TBK_ICONS.close;
    closeBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    closeBtn.addEventListener("click", () => setPanelOpen(false));

    headActions.append(globalSwitch.el, closeBtn);
    header.append(brand, headActions);
    setupPanelDrag(header, sitePanel);

    const tabs = document.createElement("div");
    tabs.className = "tbk-sp-tabs";

    const tabCurrent = document.createElement("button");
    tabCurrent.type = "button";
    tabCurrent.dataset.tab = "current";
    tabCurrent.className = "tbk-sp-tab tbk-tab-active";
    tabCurrent.textContent = "Текущий канал";
    tabCurrent.addEventListener("click", () => {
      panelTab = "current";
      renderSitePanelBody();
    });

    const tabAll = document.createElement("button");
    tabAll.type = "button";
    tabAll.dataset.tab = "all";
    tabAll.className = "tbk-sp-tab";
    tabAll.textContent = "Все каналы";
    tabAll.addEventListener("click", () => {
      panelTab = "all";
      renderSitePanelBody();
    });

    tabs.append(tabCurrent, tabAll);

    sitePanelBody = document.createElement("div");
    sitePanelBody.className = "tbk-sp-body";

    sitePanel.append(header, tabs, sitePanelBody);
    getPanelMountRoot().appendChild(sitePanel);
  }

  function setupPanelDrag(handle, panel) {
    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const rect = panel.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = rect.left;
      const origTop = rect.top;

      handle.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          panelManuallyMoved = true;
        }
        const nextLeft = clamp(origLeft + dx, 6, window.innerWidth - rect.width - 6);
        const nextTop = clamp(origTop + dy, 6, window.innerHeight - 60);
        panel.style.right = "auto";
        panel.style.left = `${nextLeft}px`;
        panel.style.top = `${nextTop}px`;
      };

      const onUp = (ev) => {
        handle.releasePointerCapture(ev.pointerId);
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
      };

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
    });
  }

  function makeRangeControl(labelText, min, max, step, initVal, formatFn, onInput, onCommit) {
    const row = document.createElement("div");
    row.className = "tbk-range-row";

    const lbl = document.createElement("span");
    lbl.className = "tbk-range-lbl";
    lbl.textContent = labelText;

    const input = document.createElement("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(initVal);
    updateRangeFill(input);

    const valEl = document.createElement("span");
    valEl.className = "tbk-range-val";
    valEl.textContent = formatFn(initVal);

    input.addEventListener("input", () => {
      const num = Number(input.value);
      valEl.textContent = formatFn(num);
      updateRangeFill(input);
      onInput(num);
    });

    input.addEventListener("change", () => {
      if (onCommit) onCommit();
    });

    row.append(lbl, input, valEl);
    return { row, input, valEl };
  }

  function renderSitePanelBody() {
    if (!sitePanel || !sitePanelBody) return;
    liveSliderRefs = null;

    const globalInp = sitePanel.querySelector("#tbk-sp-global-input");
    if (globalInp) {
      globalInp.checked = Boolean(config.globalEnabled);
    }

    const allCount = Object.keys(config.channels).length;
    for (const t of sitePanel.querySelectorAll(".tbk-sp-tab")) {
      if (t.dataset.tab === "all") {
        t.textContent = `Все каналы (${allCount})`;
      }
      t.classList.toggle("tbk-tab-active", t.dataset.tab === panelTab);
    }

    sitePanelBody.innerHTML = "";

    if (panelTab === "all") {
      renderAllChannelsTab();
      return;
    }

    renderCurrentChannelTab();
  }

  function renderCurrentChannelTab() {
    if (!currentChannel) {
      const emptyCard = document.createElement("div");
      emptyCard.className = "tbk-sp-card";
      const info = document.createElement("div");
      info.className = "tbk-sp-sub";
      info.textContent =
        "Сейчас открыта главная или каталог Twitch. Зайди на любой стрим для живой разметки или добавь канал заранее во вкладке «Все каналы».";
      const goAllBtn = document.createElement("button");
      goAllBtn.type = "button";
      goAllBtn.className = "tbk-btn tbk-btn-primary";
      goAllBtn.textContent = "Перейти к списку каналов";
      goAllBtn.addEventListener("click", () => {
        panelTab = "all";
        renderSitePanelBody();
      });
      emptyCard.append(info, goAllBtn);
      sitePanelBody.appendChild(emptyCard);
      return;
    }

    const entry = config.channels[currentChannel] || null;
    const zones = entry ? getActiveZones(currentChannel, true) : [];
    const activeZonesCount = zones.filter((z) => z.enabled !== false).length;
    const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[0] || null;
    if (selectedZone) selectedZoneId = selectedZone.id;

    const chCard = document.createElement("div");
    chCard.className = "tbk-sp-card";

    const topRow = document.createElement("div");
    topRow.className = "tbk-sp-row";

    const nameBox = document.createElement("div");
    const titleLine = document.createElement("div");
    titleLine.className = "tbk-ch-title-line";
    const chTitle = document.createElement("div");
    chTitle.className = "tbk-sp-chname";
    chTitle.textContent = `@${currentChannel}`;
    const liveDot = document.createElement("span");
    const isChannelLive = Boolean(
      config.globalEnabled && entry && entry.enabled !== false && activeZonesCount > 0 && !tempHidden
    );
    liveDot.className = "tbk-live-dot" + (isChannelLive ? " tbk-dot-on" : "");
    titleLine.append(chTitle, liveDot);

    const chSub = document.createElement("div");
    chSub.className = "tbk-sp-sub";
    const pluralZones =
      activeZonesCount === 1
        ? "1 активная зона"
        : activeZonesCount >= 2 && activeZonesCount <= 4
          ? `${activeZonesCount} активные зоны`
          : `${activeZonesCount} активных зон`;
    chSub.textContent = !entry
      ? "Не в списке — чистый стрим"
      : entry.enabled === false
        ? "Блюр на этом канале выключен"
        : pluralZones;
    nameBox.append(titleLine, chSub);
    topRow.appendChild(nameBox);

    if (entry) {
      const chSw = makeToggleSwitch(
        entry.enabled !== false,
        (checked) => {
          entry.enabled = checked;
          saveConfig(true);
          renderZones();
        },
        { title: "Включить или выключить блюр на этом канале" }
      );
      topRow.appendChild(chSw.el);
    }

    chCard.appendChild(topRow);

    const drawBtn = document.createElement("button");
    drawBtn.type = "button";
    drawBtn.className = "tbk-btn tbk-btn-hero " + (isEditing ? "tbk-btn-active-edit" : "tbk-btn-primary");
    drawBtn.innerHTML = `${TBK_ICONS.crosshair}<span>${isEditing ? "Готово (скрыть рамки)" : "Разметить на видео"}</span>`;
    drawBtn.addEventListener("click", () => setEditing(!isEditing));
    chCard.appendChild(drawBtn);

    const subActions = document.createElement("div");
    subActions.className = "tbk-sp-grid-2";

    const addZoneBtn = document.createElement("button");
    addZoneBtn.type = "button";
    addZoneBtn.className = "tbk-btn";
    addZoneBtn.textContent = "+ Зона";
    addZoneBtn.addEventListener("click", () => addZoneToChannel(currentChannel));

    const hideBtn = document.createElement("button");
    hideBtn.type = "button";
    hideBtn.className = "tbk-btn";
    hideBtn.title = "Временно скрыть или показать блюр (Alt+B)";
    hideBtn.innerHTML = `${tempHidden ? TBK_ICONS.eye : TBK_ICONS.eyeOff}<span>${tempHidden ? "Показать" : "Скрыть"}</span>`;
    hideBtn.addEventListener("click", () => toggleTempHidden());

    subActions.append(addZoneBtn, hideBtn);
    chCard.appendChild(subActions);

    sitePanelBody.appendChild(chCard);

    if (entry) {
      const sceneRow = document.createElement("div");
      sceneRow.className = "tbk-scene-strip";

      const presetSelect = document.createElement("select");
      presetSelect.className = "tbk-select";
      presetSelect.style.flex = "1";
      for (const [pKey, pVal] of Object.entries(entry.presets)) {
        const opt = document.createElement("option");
        opt.value = pKey;
        opt.textContent = `Сцена: ${pVal.name} (${pVal.zones.length})`;
        if (pKey === entry.activePreset) opt.selected = true;
        presetSelect.appendChild(opt);
      }
      presetSelect.addEventListener("change", () => {
        entry.activePreset = presetSelect.value;
        selectedZoneId = getActiveZones(currentChannel, true)[0]?.id || null;
        saveConfig(true);
        renderZones();
      });

      const newSceneBtn = document.createElement("button");
      newSceneBtn.type = "button";
      newSceneBtn.className = "tbk-btn";
      newSceneBtn.textContent = "+ Сцена";
      newSceneBtn.addEventListener("click", () => {
        const count = Object.keys(entry.presets).length + 1;
        const name = window.prompt("Название сцены (например: Игра, Фуллкам):", `Сцена ${count}`);
        if (!name || !name.trim()) return;
        const id = "scene_" + Date.now().toString(36);
        entry.presets[id] = { name: name.trim(), zones: [] };
        entry.activePreset = id;
        selectedZoneId = null;
        saveConfig(true);
        renderZones();
      });

      const exportChBtn = document.createElement("button");
      exportChBtn.type = "button";
      exportChBtn.className = "tbk-btn";
      exportChBtn.innerHTML = `${TBK_ICONS.download}<span>Экспорт JSON</span>`;
      exportChBtn.title = `Экспортировать конфиг только для @${currentChannel}`;
      exportChBtn.addEventListener("click", () => {
        downloadPackFile(`twitch-bk-blur-${currentChannel}.json`, buildPackPayload({ [currentChannel]: entry }));
        showToast(`Экспортирован @${currentChannel}`);
      });

      sceneRow.append(presetSelect, newSceneBtn, exportChBtn);

      if (Object.keys(entry.presets).length > 1) {
        const delSceneBtn = document.createElement("button");
        delSceneBtn.type = "button";
        delSceneBtn.className = "tbk-icon-btn tbk-icon-danger";
        delSceneBtn.innerHTML = TBK_ICONS.trash;
        delSceneBtn.title = "Удалить текущую сцену";
        delSceneBtn.addEventListener("click", () => {
          delete entry.presets[entry.activePreset];
          entry.activePreset = Object.keys(entry.presets)[0];
          selectedZoneId = getActiveZones(currentChannel, true)[0]?.id || null;
          saveConfig(true);
          renderZones();
        });
        sceneRow.appendChild(delSceneBtn);
      }

      sitePanelBody.appendChild(sceneRow);
    }

    if (zones.length > 0 && selectedZone) {
      const zCard = document.createElement("div");
      zCard.className = "tbk-sp-card";

      const pillsWrap = document.createElement("div");
      pillsWrap.className = "tbk-zone-pills";
      zones.forEach((z, i) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className =
          "tbk-zone-pill" +
          (z.id === selectedZone.id ? " tbk-pill-selected" : "") +
          (z.enabled === false ? " tbk-pill-off" : "");
        pill.textContent = z.label || `Баннер ${i + 1}`;
        pill.addEventListener("click", () => {
          selectedZoneId = z.id;
          renderZones();
        });
        pillsWrap.appendChild(pill);
      });
      zCard.appendChild(pillsWrap);

      const zHead = document.createElement("div");
      zHead.className = "tbk-sp-row";

      const labelInp = document.createElement("input");
      labelInp.type = "text";
      labelInp.className = "tbk-input";
      labelInp.style.flex = "1";
      labelInp.value = selectedZone.label;
      stopTwitchHotkeys(labelInp);
      labelInp.addEventListener("change", () => {
        selectedZone.label = labelInp.value.trim() || "Баннер";
        saveConfig(true);
        renderZones();
      });

      const zSwitch = makeToggleSwitch(
        selectedZone.enabled !== false,
        (checked) => {
          selectedZone.enabled = checked;
          saveConfig(true);
          renderZones();
        },
        { title: "Включить или выключить эту зону" }
      );

      const zDeleteBtn = document.createElement("button");
      zDeleteBtn.type = "button";
      zDeleteBtn.className = "tbk-icon-btn tbk-icon-danger";
      zDeleteBtn.title = "Удалить зону";
      zDeleteBtn.innerHTML = TBK_ICONS.trash;
      zDeleteBtn.addEventListener("click", () => deleteZone(selectedZone.id));

      zHead.append(labelInp, zSwitch.el, zDeleteBtn);
      zCard.appendChild(zHead);

      const slidersStack = document.createElement("div");
      slidersStack.className = "tbk-sliders-stack";

      const commitSave = () => saveConfig(true);

      const wCtrl = makeRangeControl(
        "Ширина",
        2,
        100,
        0.2,
        Math.round(selectedZone.w * 1000) / 10,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          selectedZone.w = clamp(v / 100, 0.018, 1);
          if (selectedZone.x + selectedZone.w > 1) {
            selectedZone.x = Math.max(0, 1 - selectedZone.w);
            if (liveSliderRefs?.x) {
              const xp = Math.round(selectedZone.x * 1000) / 10;
              liveSliderRefs.x.input.value = String(xp);
              liveSliderRefs.x.valEl.textContent = `${xp.toFixed(1)}%`;
              updateRangeFill(liveSliderRefs.x.input);
            }
          }
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const hCtrl = makeRangeControl(
        "Высота",
        2,
        100,
        0.2,
        Math.round(selectedZone.h * 1000) / 10,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          selectedZone.h = clamp(v / 100, 0.018, 1);
          if (selectedZone.y + selectedZone.h > 1) {
            selectedZone.y = Math.max(0, 1 - selectedZone.h);
            if (liveSliderRefs?.y) {
              const yp = Math.round(selectedZone.y * 1000) / 10;
              liveSliderRefs.y.input.value = String(yp);
              liveSliderRefs.y.valEl.textContent = `${yp.toFixed(1)}%`;
              updateRangeFill(liveSliderRefs.y.input);
            }
          }
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const xCtrl = makeRangeControl(
        "Позиция X",
        0,
        98,
        0.2,
        Math.round(selectedZone.x * 1000) / 10,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          selectedZone.x = clamp(v / 100, 0, 1 - selectedZone.w);
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const yCtrl = makeRangeControl(
        "Позиция Y",
        0,
        98,
        0.2,
        Math.round(selectedZone.y * 1000) / 10,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          selectedZone.y = clamp(v / 100, 0, 1 - selectedZone.h);
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const blurCtrl = makeRangeControl(
        "Размытие",
        0,
        50,
        1,
        selectedZone.blur,
        (v) => `${v}px`,
        (v) => {
          selectedZone.blur = v;
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const tintCtrl = makeRangeControl(
        "Затемнение",
        0,
        100,
        2,
        Math.round(selectedZone.tint * 100),
        (v) => `${v}%`,
        (v) => {
          selectedZone.tint = v / 100;
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      const radCtrl = makeRangeControl(
        "Скругление",
        0,
        28,
        1,
        selectedZone.radius,
        (v) => `${v}px`,
        (v) => {
          selectedZone.radius = v;
          updateZoneDomInPlace(selectedZone);
          saveConfig(false);
        },
        commitSave
      );

      liveSliderRefs = {
        zoneId: selectedZone.id,
        w: wCtrl,
        h: hCtrl,
        x: xCtrl,
        y: yCtrl
      };

      slidersStack.append(
        wCtrl.row,
        hCtrl.row,
        xCtrl.row,
        yCtrl.row,
        blurCtrl.row,
        tintCtrl.row,
        radCtrl.row
      );
      zCard.appendChild(slidersStack);

      const cornersBar = document.createElement("div");
      cornersBar.className = "tbk-corners-bar";
      const quickDefs = [
        ["Прав. низ", "br"],
        ["Лев. низ", "bl"],
        ["Прав. верх", "tr"],
        ["Лев. верх", "tl"],
        ["Полоса", "bar"]
      ];
      for (const [txt, key] of quickDefs) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tbk-chip-btn";
        b.textContent = txt;
        b.addEventListener("click", () => {
          Object.assign(selectedZone, CORNER_TEMPLATES[key]);
          saveConfig(true);
          renderZones();
        });
        cornersBar.appendChild(b);
      }
      zCard.appendChild(cornersBar);

      sitePanelBody.appendChild(zCard);
    }

    if (entry) {
      const resetChBtn = document.createElement("button");
      resetChBtn.type = "button";
      resetChBtn.className = "tbk-btn tbk-btn-subtle-danger";
      resetChBtn.textContent = `Убрать @${currentChannel} из списка БК`;
      resetChBtn.addEventListener("click", () => {
        delete config.channels[currentChannel];
        selectedZoneId = null;
        isEditing = false;
        saveConfig(true);
        renderZones();
      });
      sitePanelBody.appendChild(resetChBtn);
    }
  }

  function buildPackPayload(channelsSubset = config.channels) {
    return {
      format: "twitch-bk-blur-pack",
      version: 1,
      exportedAt: new Date().toISOString(),
      globalEnabled: config.globalEnabled,
      channels: channelsSubset
    };
  }

  function downloadPackFile(filename, dataObj) {
    const payload = JSON.stringify(dataObj, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function countZonesInChannels(channelsObj) {
    let total = 0;
    for (const entry of Object.values(channelsObj)) {
      for (const preset of Object.values(entry.presets || {})) {
        total += (preset?.zones || []).length;
      }
    }
    return total;
  }

  function toRawGithubUrl(input) {
    const trimmed = String(input || "").trim();
    if (!trimmed) return null;
    let url;
    try {
      url = new URL(trimmed);
    } catch {
      return null;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.hostname === "github.com") {
      const m = url.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
      if (m) {
        return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
      }
    }
    return url.href;
  }

  function stopTwitchHotkeys(el) {
    el.addEventListener("keydown", (e) => e.stopPropagation());
    el.addEventListener("keyup", (e) => e.stopPropagation());
    el.addEventListener("keypress", (e) => e.stopPropagation());
  }

  function buildInPageIoCard() {
    const ioCard = document.createElement("div");
    ioCard.className = "tbk-sp-card";

    const statusEl = document.createElement("div");
    statusEl.className = "tbk-io-status";
    statusEl.style.display = "none";

    const setStatus = (msg, isErr = false) => {
      if (!msg) {
        statusEl.style.display = "none";
        statusEl.textContent = "";
        return;
      }
      statusEl.textContent = msg;
      statusEl.className = "tbk-io-status " + (isErr ? "tbk-io-err" : "tbk-io-ok");
      statusEl.style.display = "block";
    };

    const headRow = document.createElement("div");
    headRow.className = "tbk-io-head";
    const titleEl = document.createElement("span");
    titleEl.className = "tbk-io-title";
    titleEl.textContent = "Пак конфигов · GitHub";

    const togglePasteBtn = document.createElement("button");
    togglePasteBtn.type = "button";
    togglePasteBtn.className = "tbk-link-btn";
    togglePasteBtn.textContent = "Вставить JSON";
    headRow.append(titleEl, togglePasteBtn);

    const expRow = document.createElement("div");
    expRow.className = "tbk-sp-grid-2";

    const expFileBtn = document.createElement("button");
    expFileBtn.type = "button";
    expFileBtn.className = "tbk-btn";
    expFileBtn.innerHTML = `${TBK_ICONS.download}<span>Экспорт пака</span>`;
    expFileBtn.addEventListener("click", () => {
      const chCount = Object.keys(config.channels).length;
      downloadPackFile("twitch-bk-blur-pack.json", buildPackPayload());
      setStatus(`Скачан пак: каналов ${chCount}, зон ${countZonesInChannels(config.channels)}.`);
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "tbk-btn";
    copyBtn.innerHTML = `${TBK_ICONS.copy}<span>Копировать</span>`;
    expRow.append(expFileBtn, copyBtn);

    const impRow = document.createElement("div");
    impRow.className = "tbk-sp-row";

    const impFileBtn = document.createElement("button");
    impFileBtn.type = "button";
    impFileBtn.className = "tbk-btn";
    impFileBtn.innerHTML = `${TBK_ICONS.file}<span>Файл .json</span>`;

    const impFileInput = document.createElement("input");
    impFileInput.type = "file";
    impFileInput.accept = "application/json,.json";
    impFileInput.style.display = "none";

    const urlInput = document.createElement("input");
    urlInput.type = "text";
    urlInput.className = "tbk-input";
    urlInput.style.flex = "1";
    urlInput.placeholder = "GitHub / Raw URL";
    stopTwitchHotkeys(urlInput);

    const urlLoadBtn = document.createElement("button");
    urlLoadBtn.type = "button";
    urlLoadBtn.className = "tbk-icon-btn";
    urlLoadBtn.title = "Загрузить пак по ссылке";
    urlLoadBtn.innerHTML = TBK_ICONS.upload;

    impRow.append(impFileBtn, impFileInput, urlInput, urlLoadBtn);

    let replaceAllMode = false;
    const replaceRow = document.createElement("div");
    replaceRow.className = "tbk-io-replace-row";
    const replaceSw = makeToggleSwitch(
      false,
      (val) => {
        replaceAllMode = val;
      },
      { small: true, title: "Если включено — заменит все текущие каналы на каналы из пака" }
    );
    const replaceTxt = document.createElement("span");
    replaceTxt.textContent = "Заменить всё";
    replaceRow.append(replaceSw.el, replaceTxt);

    const textareaWrap = document.createElement("div");
    textareaWrap.className = "tbk-io-textarea-wrap";

    const textarea = document.createElement("textarea");
    textarea.className = "tbk-io-textarea";
    textarea.placeholder = "Вставь JSON пака сюда...";
    stopTwitchHotkeys(textarea);

    const textBtnRow = document.createElement("div");
    textBtnRow.className = "tbk-sp-row";
    textBtnRow.style.justifyContent = "flex-start";
    const applyTextBtn = document.createElement("button");
    applyTextBtn.type = "button";
    applyTextBtn.className = "tbk-btn tbk-btn-primary";
    applyTextBtn.textContent = "Применить JSON";
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "tbk-btn";
    clearBtn.textContent = "Очистить";
    textBtnRow.append(applyTextBtn, clearBtn);
    textareaWrap.append(textarea, textBtnRow);

    togglePasteBtn.addEventListener("click", () => {
      const open = textareaWrap.classList.toggle("tbk-show");
      togglePasteBtn.textContent = open ? "Скрыть поле" : "Вставить JSON";
    });

    const applyRawJson = (rawText) => {
      let rawObj;
      try {
        rawObj = JSON.parse(rawText);
      } catch {
        throw new Error("Некорректный JSON.");
      }
      if (!rawObj || typeof rawObj !== "object") {
        throw new Error("JSON должен быть объектом конфига.");
      }
      let source = rawObj;
      if (rawObj.channel && rawObj.entry && !rawObj.channels) {
        source = {
          globalEnabled: config.globalEnabled,
          channels: { [rawObj.channel]: rawObj.entry }
        };
      }
      const parsed = normalizeConfig(source);
      const incomingNames = Object.keys(parsed.channels);
      if (incomingNames.length === 0) {
        throw new Error("В JSON не найдено ни одного валидного канала.");
      }
      if (replaceAllMode) {
        config.channels = {};
        selectedZoneId = null;
      }
      for (const [ch, entry] of Object.entries(parsed.channels)) {
        config.channels[ch] = entry;
      }
      saveConfig(true);
      renderZones();
      const verb = replaceAllMode ? "Заменено" : "Импортировано";
      showToast(`${verb}: ${incomingNames.length} кан.`);
    };

    copyBtn.addEventListener("click", async () => {
      const payload = JSON.stringify(buildPackPayload(), null, 2);
      try {
        await navigator.clipboard.writeText(payload);
        setStatus("JSON пака скопирован в буфер обмена.");
      } catch {
        textareaWrap.classList.add("tbk-show");
        togglePasteBtn.textContent = "Скрыть поле";
        textarea.value = payload;
        textarea.focus();
        textarea.select();
        setStatus("Нет доступа к буферу — JSON вставлен в поле, нажми Ctrl+C.");
      }
    });

    impFileBtn.addEventListener("click", () => impFileInput.click());
    impFileInput.addEventListener("change", async () => {
      const file = impFileInput.files?.[0];
      impFileInput.value = "";
      if (!file) return;
      try {
        const text = await file.text();
        applyRawJson(text);
      } catch (err) {
        setStatus(err?.message || "Не удалось прочитать файл.", true);
      }
    });

    const doLoadUrl = async () => {
      const rawUrl = toRawGithubUrl(urlInput.value);
      if (!rawUrl) {
        setStatus("Введи https:// ссылку на JSON или файл на GitHub.", true);
        return;
      }
      urlLoadBtn.disabled = true;
      setStatus("Загружаю пак...");
      try {
        const resp = await fetch(rawUrl, { cache: "no-store" });
        if (!resp.ok) throw new Error(`Ошибка загрузки (HTTP ${resp.status}).`);
        const text = await resp.text();
        applyRawJson(text);
      } catch (err) {
        setStatus(err?.message || "Не удалось загрузить пак по ссылке.", true);
      } finally {
        urlLoadBtn.disabled = false;
      }
    };

    urlLoadBtn.addEventListener("click", doLoadUrl);
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doLoadUrl();
      }
    });

    applyTextBtn.addEventListener("click", () => {
      const txt = textarea.value.trim();
      if (!txt) {
        setStatus("Сначала вставь JSON в поле выше.", true);
        return;
      }
      try {
        applyRawJson(txt);
      } catch (err) {
        setStatus(err?.message || "Ошибка импорта JSON.", true);
      }
    });

    clearBtn.addEventListener("click", () => {
      textarea.value = "";
      urlInput.value = "";
      setStatus("");
    });

    ioCard.append(headRow, expRow, impRow, replaceRow, textareaWrap, statusEl);
    return ioCard;
  }

  function renderAllChannelsTab() {
    const addRow = document.createElement("div");
    addRow.className = "tbk-sp-row";

    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "tbk-input";
    inp.style.flex = "1";
    inp.style.height = "33px";
    inp.placeholder = "Логин или ссылка канала...";
    stopTwitchHotkeys(inp);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "tbk-btn tbk-btn-primary";
    addBtn.style.height = "33px";
    addBtn.textContent = "+ Добавить";

    const doAdd = () => {
      const slug = cleanChannelSlug(inp.value);
      if (!slug) return;
      addZoneToChannel(slug);
      inp.value = "";
      renderSitePanelBody();
    };

    addBtn.addEventListener("click", doAdd);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doAdd();
      }
    });

    addRow.append(inp, addBtn);
    sitePanelBody.appendChild(addRow);

    sitePanelBody.appendChild(buildInPageIoCard());

    const names = Object.keys(config.channels).sort();
    if (names.length === 0) {
      const empty = document.createElement("div");
      empty.className = "tbk-sp-sub";
      empty.style.textAlign = "center";
      empty.style.padding = "10px 4px";
      empty.textContent = "Список пуст — ни на одном канале ничего не блюрится.";
      sitePanelBody.appendChild(empty);
      return;
    }

    for (const ch of names) {
      const entry = config.channels[ch];
      const activeCount = getActiveZones(ch, false).length;
      const totalCount = getActiveZones(ch, true).length;

      const row = document.createElement("div");
      row.className = "tbk-ch-list-row";

      const info = document.createElement("div");
      info.className = "tbk-ch-list-info";
      info.title = `Перейти на twitch.tv/${ch}`;
      info.addEventListener("click", () => {
        location.href = `https://www.twitch.tv/${ch}`;
      });

      const link = document.createElement("span");
      link.className = "tbk-ch-list-name";
      link.textContent = `@${ch}`;

      const sub = document.createElement("span");
      sub.className = "tbk-ch-list-sub";
      const zWord =
        totalCount === 1 ? "1 зона" : totalCount >= 2 && totalCount <= 4 ? `${totalCount} зоны` : `${totalCount} зон`;
      sub.textContent =
        entry.enabled === false
          ? `${zWord} · выключен`
          : activeCount === totalCount
            ? zWord
            : `активно ${activeCount} из ${totalCount}`;

      info.append(link, sub);

      const actions = document.createElement("div");
      actions.className = "tbk-ch-list-actions";

      const exportBtn = document.createElement("button");
      exportBtn.type = "button";
      exportBtn.className = "tbk-icon-btn";
      exportBtn.innerHTML = TBK_ICONS.share;
      exportBtn.title = `Экспортировать конфиг @${ch}`;
      exportBtn.addEventListener("click", () => {
        downloadPackFile(`twitch-bk-blur-${ch}.json`, buildPackPayload({ [ch]: entry }));
        showToast(`Экспортирован @${ch}`);
      });

      const chSwitch = makeToggleSwitch(
        entry.enabled !== false,
        (checked) => {
          entry.enabled = checked;
          saveConfig(true);
          renderZones();
        },
        { title: `Включить или выключить блюр на @${ch}` }
      );

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "tbk-icon-btn tbk-icon-danger";
      delBtn.innerHTML = TBK_ICONS.trash;
      delBtn.title = "Удалить канал";
      delBtn.addEventListener("click", () => {
        delete config.channels[ch];
        saveConfig(true);
        renderZones();
      });

      actions.append(exportBtn, chSwitch.el, delBtn);
      row.append(info, actions);
      sitePanelBody.appendChild(row);
    }
  }

  // --- ВСТРОЕННАЯ КНОПКА-ИКОНКА В ПРАВОМ FLEX-РЯДУ ШАПКИ TWITCH (КАК CHATTERINO+) ---

  function findRightNavbarFlexRow() {
    const topNav =
      document.querySelector('[data-a-target="top-nav-container"]') ||
      document.querySelector("nav");

    const anchor =
      document.querySelector('[data-a-target="user-menu-toggle"]') ||
      document.querySelector('[data-a-target="onsite-notifications-menu-button"]') ||
      document.querySelector('[data-a-target="whispers-threads-box"]') ||
      document.querySelector('[data-a-target="login-button"]');

    if (anchor) {
      let bestRow = null;
      let cur = anchor.parentElement;
      while (cur && cur !== document.body && cur !== topNav) {
        const st = getComputedStyle(cur);
        const r = cur.getBoundingClientRect();
        if (
          st.display.includes("flex") &&
          st.flexDirection === "row" &&
          cur.children.length >= 2 &&
          r.top >= -4 &&
          r.top < 60 &&
          r.height >= 24 &&
          r.height <= 64 &&
          r.width < window.innerWidth * 0.55
        ) {
          bestRow = cur;
        }
        cur = cur.parentElement;
      }
      if (bestRow) return bestRow;
    }

    if (topNav && topNav.lastElementChild) {
      const lastCol = topNav.lastElementChild;
      const innerFlex =
        Array.from(lastCol.querySelectorAll("div")).find((el) => {
          const st = getComputedStyle(el);
          return st.display.includes("flex") && st.flexDirection === "row" && el.children.length >= 2;
        }) || lastCol;
      return innerFlex;
    }

    return null;
  }

  function ensureSiteButtonMounted() {
    if (!IS_MAIN_FRAME || !document.body) return;

    if (!topNavWrap) {
      topNavWrap = document.createElement("div");
      topNavWrap.id = "tbk-topnav-wrap";

      siteBtn = document.createElement("button");
      siteBtn.type = "button";
      siteBtn.className = "tbk-site-btn";
      siteBtn.title = "Twitch BK Blur: ЛКМ — настройки и ползунки | ПКМ (или Alt+B) — скрыть/показать блюр";

      const logoImg = document.createElement("img");
      logoImg.className = "tbk-site-logo";
      logoImg.src = LOGO_DATA_URI;
      logoImg.alt = "Twitch BK Blur";

      const dot = document.createElement("span");
      dot.className = "tbk-site-dot";

      siteBtn.append(logoImg, dot);

      siteBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        setPanelOpen(!isPanelOpen);
      });

      siteBtn.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleTempHidden();
      });

      topNavWrap.appendChild(siteBtn);
    }

    const navRow = findRightNavbarFlexRow();
    if (navRow) {
      topNavWrap.classList.remove("tbk-floating-fallback");
      // Если уже внутри этого flex-ряда — не переставляем повторно, чтобы не конфликтовать с Chatterino+/7TV/FFZ!
      if (!navRow.contains(topNavWrap)) {
        navRow.insertBefore(topNavWrap, navRow.firstElementChild);
      }
    } else if (location.hostname === "player.twitch.tv" || location.hostname === "clips.twitch.tv") {
      if (!document.body.contains(topNavWrap)) {
        topNavWrap.classList.add("tbk-floating-fallback");
        document.body.appendChild(topNavWrap);
      }
    }

    if (isPanelOpen && !panelManuallyMoved) {
      anchorPanelUnderButton();
    }
    updateSiteButtonState();
  }

  function updateSiteButtonState() {
    if (!siteBtn) return;
    const activeCount =
      config.globalEnabled &&
      currentChannel &&
      config.channels[currentChannel]?.enabled !== false
        ? getActiveZones(currentChannel, false).length
        : 0;

    siteBtn.classList.toggle("tbk-panel-open", isPanelOpen);
    siteBtn.classList.toggle("tbk-state-active", activeCount > 0 && !tempHidden);
    siteBtn.classList.toggle("tbk-state-hidden", activeCount > 0 && tempHidden);
  }

  // --- Горячие клавиши и сообщения из Popup ---

  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return true;
    if (el.isContentEditable || el.closest?.('[contenteditable="true"]')) return true;
    return false;
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        if (isEditing) {
          e.preventDefault();
          e.stopPropagation();
          setEditing(false);
          return;
        }
        if (isPanelOpen) {
          e.preventDefault();
          e.stopPropagation();
          setPanelOpen(false);
          return;
        }
      }

      if (isEditing && (e.key === "Delete" || e.key === "Backspace") && selectedZoneId && !isTypingTarget(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        deleteZone(selectedZoneId);
        return;
      }

      if (isTypingTarget(e.target)) return;

      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (e.code === "KeyB") {
          e.preventDefault();
          toggleTempHidden();
        } else if (e.code === "KeyE") {
          e.preventDefault();
          if (IS_MAIN_FRAME) {
            if (!isPanelOpen) setPanelOpen(true);
            setEditing(!isEditing);
          } else {
            setEditing(!isEditing);
          }
        }
      }
    },
    true
  );

  window.addEventListener("resize", () => {
    updateFrameGeometry();
    if (isPanelOpen && !panelManuallyMoved) {
      anchorPanelUnderButton();
    }
  });

  document.addEventListener("fullscreenchange", () => {
    setTimeout(() => {
      if (sitePanel) {
        const mountRoot = getPanelMountRoot();
        if (mountRoot && sitePanel.parentElement !== mountRoot) {
          mountRoot.appendChild(sitePanel);
        }
      }
      renderZones();
      updateFrameGeometry();
    }, 60);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY] || suppressStorageEcho) return;
    config = normalizeConfig(changes[STORAGE_KEY].newValue);
    renderZones();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "TBK_GET_STATE") {
      if (!IS_MAIN_FRAME) return false;
      currentChannel = detectCurrentChannel();
      sendResponse({
        ok: true,
        channel: currentChannel,
        isEditing,
        tempHidden,
        hasVideo: Boolean(findBestVideo())
      });
      return true;
    }

    if (msg?.type === "TBK_SET_EDITING") {
      if (!findBestVideo() && !IS_MAIN_FRAME) return false;
      currentChannel = detectCurrentChannel();
      if (IS_MAIN_FRAME) setPanelOpen(true);
      setEditing(Boolean(msg.editing));
      sendResponse({ ok: true, isEditing });
      return true;
    }

    if (msg?.type === "TBK_TOGGLE_TEMP_HIDDEN") {
      if (!findBestVideo() && !IS_MAIN_FRAME) return false;
      toggleTempHidden();
      sendResponse({ ok: true, tempHidden });
      return true;
    }

    return false;
  });

  function syncEnvironment() {
    const detected = detectCurrentChannel();
    const channelChanged = detected !== currentChannel;
    if (channelChanged) {
      currentChannel = detected;
      tempHidden = false;
      selectedZoneId = null;
      if (isEditing && !currentChannel) {
        isEditing = false;
      }
      if (isPanelOpen) {
        renderSitePanelBody();
      }
    }

    ensureSiteButtonMounted();

    const videoNow = findBestVideo();
    const safeHostNow = videoNow ? resolveSafePlayerHost(videoNow) : null;
    if (
      channelChanged ||
      videoNow !== activeVideo ||
      safeHostNow !== hostContainer ||
      (overlayRoot && !document.contains(overlayRoot))
    ) {
      renderZones();
    } else {
      updateFrameGeometry();
      updateSiteButtonState();
    }
  }

  loadConfig(() => {
    currentChannel = detectCurrentChannel();
    ensureSiteButtonMounted();
    renderZones();
    setInterval(syncEnvironment, 650);
  });
})();
