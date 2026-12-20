(() => {
  "use strict";

  const STORAGE_KEY = "tbk_config_v1";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const HOSTNAME = location.hostname.toLowerCase();
  const PLATFORM =
    HOSTNAME === "youtube.com" || HOSTNAME.endsWith(".youtube.com") || HOSTNAME === "youtu.be"
      ? "youtube"
      : "twitch";
  const IS_YOUTUBE = PLATFORM === "youtube";

  // Не запускаемся в служебных фреймах чата и виджетов YouTube
  if (
    IS_YOUTUBE &&
    (location.pathname.startsWith("/live_chat") ||
      location.pathname.startsWith("/subscribe_embed") ||
      HOSTNAME.startsWith("accounts."))
  ) {
    return;
  }

  const BRAND_TITLE = IS_YOUTUBE ? "YouTube Sponsor Blur" : "Twitch Sponsor Blur";
  const PACK_FORMAT = IS_YOUTUBE ? "youtube-sponsor-blur-pack" : "twitch-sponsor-blur-pack";
  const FILE_PREFIX = IS_YOUTUBE ? "youtube-sponsor-blur" : "twitch-sponsor-blur";

  const TWITCH_RESERVED_ROUTES = new Set([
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

  const YOUTUBE_RESERVED_ROUTES = new Set([
    "watch",
    "results",
    "feed",
    "shorts",
    "playlist",
    "gaming",
    "live",
    "premium",
    "account",
    "account_notifications",
    "account_playback",
    "account_privacy",
    "account_sharing",
    "account_advanced",
    "reporthistory",
    "hashtag",
    "channel",
    "c",
    "user",
    "embed",
    "clip",
    "podcasts",
    "courses",
    "paid_memberships",
    "ads",
    "about",
    "howyoutubeworks",
    "new",
    "t",
    "logout",
    "signin",
    "post"
  ]);

  const CORNER_TEMPLATES = {
    br: { x: 0.74, y: 0.83, w: 0.23, h: 0.13 },
    bl: { x: 0.03, y: 0.83, w: 0.23, h: 0.13 },
    tr: { x: 0.74, y: 0.04, w: 0.23, h: 0.13 },
    tl: { x: 0.03, y: 0.04, w: 0.23, h: 0.13 },
    bar: { x: 0.2, y: 0.9, w: 0.6, h: 0.08 }
  };

  const IS_MAIN_FRAME =
    window === window.top ||
    HOSTNAME === "player.twitch.tv" ||
    HOSTNAME === "clips.twitch.tv" ||
    (IS_YOUTUBE && location.pathname.startsWith("/embed/"));

  let rootConfig = {
    schemaVersion: 2,
    uiMode: PLATFORM,
    twitch: { globalEnabled: true, channels: {} },
    youtube: { globalEnabled: true, channels: {} }
  };
  let config = rootConfig[PLATFORM];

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
  let hostClassObserver = null;
  let saveTimer = null;
  let suppressStorageEcho = false;

  // --- Чистый конструктор векторных SVG (без innerHTML — 100% совместимо с YouTube Trusted Types CSP) ---

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  function createVectorIcon(name) {
    switch (name) {
      case "siteNav": {
        // Монохромный контурный вектор под нативные кнопки шапки Twitch (20px, 2px stroke) и YouTube (24px, 1.8px stroke)
        const sw = IS_YOUTUBE ? 1.8 : 2;
        const svg = svgEl("svg", {
          viewBox: "0 0 24 24",
          width: IS_YOUTUBE ? 24 : 20,
          height: IS_YOUTUBE ? 24 : 20,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": sw,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          class: "tbk-site-svg",
          "aria-hidden": "true"
        });
        svg.append(
          svgEl("path", {
            d: "M3.5 8.2V6a2 2 0 0 1 2-2h2.2M16.3 4h2.2a2 2 0 0 1 2 2v2.2M3.5 15.8V18a2 2 0 0 0 2 2h2.2M16.3 20h2.2a2 2 0 0 0 2-2v-2.2"
          }),
          svgEl("rect", { x: 7.5, y: 8.8, width: 9, height: 6.4, rx: 1.5 }),
          svgEl("path", { d: "M12 8.8v6.4" })
        );
        return svg;
      }

      case "brandBadge": {
        const svg = svgEl("svg", {
          viewBox: "0 0 24 24",
          width: 18,
          height: 18,
          fill: "none",
          "aria-hidden": "true"
        });
        svg.append(
          svgEl("path", {
            d: "M3.5 8.2V6a2 2 0 0 1 2-2h2.2M16.3 4h2.2a2 2 0 0 1 2 2v2.2M3.5 15.8V18a2 2 0 0 0 2 2h2.2M16.3 20h2.2a2 2 0 0 0 2-2v-2.2",
            stroke: "currentColor",
            "stroke-width": 2.1,
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          }),
          svgEl("rect", {
            x: 7.2,
            y: 8.6,
            width: 9.6,
            height: 6.8,
            rx: 1.7,
            stroke: "currentColor",
            "stroke-width": 1.6
          }),
          svgEl("path", {
            d: "M8.9 8.6H12v6.8H8.9a1.7 1.7 0 0 1-1.7-1.7v-3.4a1.7 1.7 0 0 1 1.7-1.7Z",
            fill: "currentColor"
          }),
          svgEl("circle", {
            cx: 20,
            cy: 4,
            r: 1.7,
            fill: IS_YOUTUBE ? "#ff5266" : "#10f5c8"
          })
        );
        return svg;
      }

      case "close": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 14,
          height: 14,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.7,
          "stroke-linecap": "round"
        });
        svg.append(svgEl("path", { d: "M4 4l8 8M12 4l-8 8" }));
        return svg;
      }

      case "crosshair": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 14,
          height: 14,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.6,
          "stroke-linecap": "round"
        });
        svg.append(
          svgEl("circle", { cx: 8, cy: 8, r: 4.5 }),
          svgEl("path", { d: "M8 1.5v2.5M8 12v2.5M1.5 8H4M12 8h2.5" })
        );
        return svg;
      }

      case "eyeOff": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 14,
          height: 14,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", {
            d: "M2 2l12 12M6.6 6.7a2 2 0 0 0 2.7 2.7M4.2 4.3C2.8 5.3 1.8 6.8 1.5 8c.8 2.8 3.6 4.8 6.5 4.8 1.2 0 2.4-.4 3.4-1M6.5 3.3c.5-.1 1-.1 1.5-.1 2.9 0 5.7 2 6.5 4.8-.3 1-.9 2-1.8 2.8"
          })
        );
        return svg;
      }

      case "eye": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 14,
          height: 14,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", { d: "M1.5 8c.8-2.8 3.6-4.8 6.5-4.8S13.7 5.2 14.5 8c-.8 2.8-3.6 4.8-6.5 4.8S2.3 10.8 1.5 8Z" }),
          svgEl("circle", { cx: 8, cy: 8, r: 2.1 })
        );
        return svg;
      }

      case "download": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", { d: "M8 2.5v7.5M5 7.2 8 10.2l3-3" }),
          svgEl("path", { d: "M2.8 12.8h10.4" })
        );
        return svg;
      }

      case "upload": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", { d: "M8 10.5V3M5 5.8 8 2.8l3 3" }),
          svgEl("path", { d: "M2.8 12.8h10.4" })
        );
        return svg;
      }

      case "copy": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("rect", { x: 5.5, y: 5.5, width: 7.5, height: 7.5, rx: 1.5 }),
          svgEl("path", { d: "M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" })
        );
        return svg;
      }

      case "file": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", { d: "M4 2.2h5.2L12.5 5.5v8.3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" }),
          svgEl("path", { d: "M9 2.3v3.3h3.3" })
        );
        return svg;
      }

      case "share": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", { d: "M9.5 2.5h4v4M13.3 2.7 7.5 8.5" }),
          svgEl("path", { d: "M12.5 9.5v3a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12.5v-7A1.5 1.5 0 0 1 4 4h3" })
        );
        return svg;
      }

      case "trash": {
        const svg = svgEl("svg", {
          viewBox: "0 0 16 16",
          width: 13.5,
          height: 13.5,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.55,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        });
        svg.append(
          svgEl("path", {
            d: "M3 4.2h10M6.2 4.2V2.9a.7.7 0 0 1 .7-.7h2.2a.7.7 0 0 1 .7.7v1.3M4.3 4.2l.6 8.6a1 1 0 0 0 1 .9h4.2a1 1 0 0 0 1-.9l.6-8.6"
          })
        );
        return svg;
      }
    }
    return svgEl("svg", { viewBox: "0 0 16 16", width: 14, height: 14 });
  }

  function setBtnIconAndLabel(btn, iconName, text) {
    btn.replaceChildren();
    if (iconName) {
      btn.appendChild(createVectorIcon(iconName));
    }
    if (text) {
      const span = document.createElement("span");
      span.textContent = text;
      btn.appendChild(span);
    }
  }

  // --- Утилиты конфигурации и парсинга каналов Twitch / YouTube ---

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

  function isYoutubeChannelId(slug) {
    return /^UC[A-Za-z0-9_-]{22}$/.test(String(slug || ""));
  }

  function formatChannelDisplay(slug, targetPlatform = PLATFORM) {
    if (!slug) return "";
    if (targetPlatform === "youtube" && isYoutubeChannelId(slug)) {
      return slug;
    }
    return `@${slug}`;
  }

  function buildChannelUrl(slug, targetPlatform = PLATFORM) {
    if (targetPlatform === "youtube") {
      if (isYoutubeChannelId(slug)) {
        return `https://www.youtube.com/channel/${slug}`;
      }
      return `https://www.youtube.com/@${encodeURIComponent(slug)}`;
    }
    return `https://www.twitch.tv/${slug}`;
  }

  function cleanTwitchSlug(raw) {
    if (!raw) return null;
    let s = String(raw).trim().toLowerCase();
    if (!s) return null;
    if (s.includes("twitch.tv")) {
      try {
        const withProto = /^https?:\/\//.test(s) ? s : `https://${s}`;
        const u = new URL(withProto);
        if (u.hostname === "player.twitch.tv") {
          s = (u.searchParams.get("channel") || "").toLowerCase();
        } else {
          const parts = u.pathname.split("/").filter(Boolean);
          s = parts[0] === "moderator" || parts[0] === "popout" ? parts[1] || "" : parts[0] || "";
        }
      } catch {
        return null;
      }
    }
    s = s.replace(/^@+/, "").split(/[/?#]/)[0];
    if (!/^[a-z0-9_]{2,26}$/.test(s)) return null;
    if (TWITCH_RESERVED_ROUTES.has(s)) return null;
    return s;
  }

  function cleanYoutubeSlug(raw) {
    if (!raw) return null;
    let s = String(raw).trim();
    if (!s) return null;

    if (/youtube\.com|youtu\.be/i.test(s) || /^https?:\/\//i.test(s)) {
      try {
        const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
        const u = new URL(withProto);
        const host = u.hostname.toLowerCase();
        if (!host.endsWith("youtube.com")) return null;
        const parts = u.pathname.split("/").filter(Boolean);
        if (parts.length === 0) return null;

        const first = decodeURIComponent(parts[0]);
        if (first.startsWith("@")) {
          s = first.slice(1);
        } else if (first.toLowerCase() === "channel" && parts[1]) {
          const cid = decodeURIComponent(parts[1]).trim();
          if (isYoutubeChannelId(cid)) return cid;
          return null;
        } else if ((first.toLowerCase() === "c" || first.toLowerCase() === "user") && parts[1]) {
          s = decodeURIComponent(parts[1]);
        } else if (!YOUTUBE_RESERVED_ROUTES.has(first.toLowerCase())) {
          s = first;
        } else {
          return null;
        }
      } catch {
        return null;
      }
    }

    try {
      s = decodeURIComponent(s);
    } catch {}

    s = s.trim();
    if (s.startsWith("channel/")) {
      const cid = s.slice("channel/".length).split(/[/?#]/)[0];
      if (isYoutubeChannelId(cid)) return cid;
    }

    const rawNoAt = s.replace(/^@+/, "").split(/[/?#]/)[0].trim();
    if (!rawNoAt) return null;
    if (isYoutubeChannelId(rawNoAt)) return rawNoAt;

    const lower = rawNoAt.toLowerCase();
    if (YOUTUBE_RESERVED_ROUTES.has(lower)) return null;
    if (!/^[\p{L}\p{N}._-]{2,45}$/u.test(lower)) return null;
    return lower;
  }

  function cleanChannelSlug(raw, targetPlatform = PLATFORM) {
    return targetPlatform === "youtube" ? cleanYoutubeSlug(raw) : cleanTwitchSlug(raw);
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

  function normalizePlatformConfig(raw, targetPlatform) {
    const out = {
      globalEnabled: raw?.globalEnabled !== false,
      channels: {}
    };
    if (raw?.channels && typeof raw.channels === "object") {
      for (const [rawName, entry] of Object.entries(raw.channels)) {
        const name = cleanChannelSlug(rawName, targetPlatform);
        if (name && entry && typeof entry === "object") {
          out.channels[name] = normalizeChannelEntry(entry);
        }
      }
    }
    return out;
  }

  function normalizeRootConfig(raw) {
    const out = {
      schemaVersion: 2,
      uiMode: raw?.uiMode === "youtube" ? "youtube" : "twitch",
      twitch: { globalEnabled: true, channels: {} },
      youtube: { globalEnabled: true, channels: {} }
    };

    if (!raw || typeof raw !== "object") {
      return out;
    }

    if (raw.twitch || raw.youtube) {
      out.twitch = normalizePlatformConfig(raw.twitch, "twitch");
      out.youtube = normalizePlatformConfig(raw.youtube, "youtube");
    } else if (raw.channels || typeof raw.globalEnabled === "boolean") {
      // Автоматическая миграция старого конфига Twitch BK Blur v1.1.0 без потери каналов
      out.twitch = normalizePlatformConfig(raw, "twitch");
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

  let undoStack = [];
  let redoStack = [];
  let lastSnapshot = null;

  function recordSnapshot() {
    const cur = JSON.stringify(config);
    if (lastSnapshot !== null && cur !== lastSnapshot) {
      undoStack.push(lastSnapshot);
      if (undoStack.length > 60) undoStack.shift();
      redoStack = [];
    }
    lastSnapshot = cur;
  }

  function applyHistory(fromStack, toStack, label) {
    if (fromStack.length === 0) {
      showToast("Больше нечего " + label);
      return;
    }
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    recordSnapshot();
    toStack.push(lastSnapshot);
    const snap = fromStack.pop();
    config = normalizePlatformConfig(JSON.parse(snap), PLATFORM);
    rootConfig[PLATFORM] = config;
    lastSnapshot = JSON.stringify(config);
    isEditing = isEditing && Boolean(currentChannel);
    selectedZoneId = null;
    saveConfigRaw();
    renderZones();
    showToast(label === "отменять" ? "Отменено (Ctrl+Z)" : "Повторено (Ctrl+Y)");
  }

  function saveConfigRaw() {
    suppressStorageEcho = true;
    try {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        void chrome.runtime.lastError;
        const latest = normalizeRootConfig(res?.[STORAGE_KEY]);
        latest[PLATFORM] = config;
        rootConfig = latest;
        chrome.storage.local.set({ [STORAGE_KEY]: latest }, () => {
          void chrome.runtime.lastError;
          setTimeout(() => {
            suppressStorageEcho = false;
          }, 90);
        });
      });
    } catch {
      suppressStorageEcho = false;
    }
  }

  function saveConfig(immediate = false) {
    const writeNow = () => {
      recordSnapshot();
      suppressStorageEcho = true;
      try {
        chrome.storage.local.get([STORAGE_KEY], (res) => {
          void chrome.runtime.lastError;
          const latest = normalizeRootConfig(res?.[STORAGE_KEY]);
          latest[PLATFORM] = config;
          rootConfig = latest;
          chrome.storage.local.set({ [STORAGE_KEY]: latest }, () => {
            void chrome.runtime.lastError;
            setTimeout(() => {
              suppressStorageEcho = false;
            }, 90);
          });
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
      rootConfig = normalizeRootConfig(res?.[STORAGE_KEY]);
      config = rootConfig[PLATFORM];
      lastSnapshot = JSON.stringify(config);
      if (cb) cb();
    });
  }

  // --- Определение текущего канала на Twitch SPA и YouTube SPA ---

  function extractTwitchSlugFromHref(href) {
    if (!href) return null;
    try {
      const u = new URL(href, location.origin);
      if (!u.hostname.endsWith("twitch.tv")) return null;
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts.length === 0) return null;
      if ((parts[0] === "moderator" || parts[0] === "popout") && parts[1]) {
        return cleanTwitchSlug(parts[1]);
      }
      return cleanTwitchSlug(parts[0]);
    } catch {
      return null;
    }
  }

  function detectCurrentTwitchChannel() {
    if (HOSTNAME === "player.twitch.tv") {
      const params = new URLSearchParams(location.search);
      const ch = cleanTwitchSlug(params.get("channel"));
      if (ch) return ch;
    }

    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length > 0) {
      const first = parts[0].toLowerCase();
      if ((first === "moderator" || first === "popout") && parts[1]) {
        const modCh = cleanTwitchSlug(parts[1]);
        if (modCh) return modCh;
      }
      if (!TWITCH_RESERVED_ROUTES.has(first)) {
        const direct = cleanTwitchSlug(first);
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
        const slug = extractTwitchSlugFromHref(el.getAttribute("href"));
        if (slug) return slug;
      } else {
        const parentLink = el.closest('a[href^="/"]');
        if (parentLink) {
          const slug = extractTwitchSlugFromHref(parentLink.getAttribute("href"));
          if (slug) return slug;
        }
      }
    }

    return null;
  }

  function extractYoutubeSlugFromHref(href) {
    if (!href) return null;
    try {
      const u = new URL(href, location.origin);
      if (!u.hostname.toLowerCase().endsWith("youtube.com")) return null;
      return cleanYoutubeSlug(u.href);
    } catch {
      return null;
    }
  }

  function getYoutubeUrlVideoId() {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length === 0) return null;
    const first = parts[0].toLowerCase();
    if (first === "watch") {
      return new URLSearchParams(location.search).get("v") || null;
    }
    if ((first === "live" || first === "shorts" || first === "embed") && parts[1]) {
      return parts[1];
    }
    return null;
  }

  function detectCurrentYoutubeChannel() {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length === 0) return null;

    const first = parts[0];
    const firstLower = first.toLowerCase();

    // 1. Обычный просмотр видео или прямого эфира (/watch?v=... или /live/...)
    if (firstLower === "watch" || firstLower === "live") {
      const urlVideoId = getYoutubeUrlVideoId();
      const watchFlexy = document.querySelector("ytd-watch-flexy");
      if (watchFlexy) {
        const flexyVid = watchFlexy.getAttribute("video-id");
        // Если YouTube прямо сейчас переключает видео в SPA и метаданные ещё от прошлого ролика — ждём обновления
        if (urlVideoId && flexyVid && flexyVid !== urlVideoId) {
          return null;
        }
      }

      const root = watchFlexy || document;
      const ownerSelectors = [
        "ytd-watch-metadata ytd-video-owner-renderer ytd-channel-name a[href]",
        'ytd-watch-metadata ytd-video-owner-renderer a[href^="/@"]',
        'ytd-watch-metadata ytd-video-owner-renderer a[href^="/channel/"]',
        "ytd-watch-metadata #owner a[href]",
        "#above-the-fold ytd-video-owner-renderer a[href]",
        "#owner ytd-channel-name a[href]",
        "#upload-info ytd-channel-name a[href]",
        "ytd-video-secondary-info-renderer ytd-video-owner-renderer a[href]"
      ];

      for (const sel of ownerSelectors) {
        const links = root.querySelectorAll(sel);
        for (const link of links) {
          const slug = extractYoutubeSlugFromHref(link.getAttribute("href"));
          if (slug) return slug;
        }
      }

      if (watchFlexy && (!urlVideoId || watchFlexy.getAttribute("video-id") === urlVideoId)) {
        const microLink = watchFlexy.querySelector('span[itemprop="author"] link[itemprop="url"][href]');
        if (microLink) {
          const slug = extractYoutubeSlugFromHref(microLink.getAttribute("href"));
          if (slug) return slug;
        }
      }

      return null;
    }

    // 2. YouTube Shorts (/shorts/...)
    if (firstLower === "shorts") {
      const shortSelectors = [
        "ytd-reel-video-renderer[is-active] ytd-channel-name a[href]",
        'ytd-reel-video-renderer[is-active] a[href^="/@"]',
        'ytd-reel-video-renderer[is-active] a[href^="/channel/"]',
        'ytd-shorts ytd-reel-player-overlay-renderer a[href^="/@"]',
        'ytd-shorts ytd-reel-player-overlay-renderer a[href^="/channel/"]'
      ];
      for (const sel of shortSelectors) {
        const link = document.querySelector(sel);
        if (link) {
          const slug = extractYoutubeSlugFromHref(link.getAttribute("href"));
          if (slug) return slug;
        }
      }
      return null;
    }

    // 3. Встроенный плеер (/embed/...)
    if (firstLower === "embed") {
      const embedSelectors = [
        ".ytp-title-channel a[href]",
        "a.ytp-ce-channel-title[href]"
      ];
      for (const sel of embedSelectors) {
        const link = document.querySelector(sel);
        if (link) {
          const slug = extractYoutubeSlugFromHref(link.getAttribute("href"));
          if (slug) return slug;
        }
      }
      return null;
    }

    // 4. Страница самого канала (/@handle, /channel/UC..., /c/..., /user/...)
    if (
      first.startsWith("@") ||
      firstLower === "channel" ||
      firstLower === "c" ||
      firstLower === "user" ||
      !YOUTUBE_RESERVED_ROUTES.has(firstLower)
    ) {
      return extractYoutubeSlugFromHref(location.href);
    }

    return null;
  }

  function detectCurrentChannel() {
    return IS_YOUTUBE ? detectCurrentYoutubeChannel() : detectCurrentTwitchChannel();
  }

  // --- Поиск <video> и выбор позиционированного контейнера плеера ---

  function findBestVideo() {
    const selector = IS_YOUTUBE
      ? "#movie_player video.html5-main-video, .html5-video-player video, video"
      : '[data-a-target="video-player"] video, .video-player__container video, video';

    const candidates = Array.from(document.querySelectorAll(selector));
    let best = null;
    let bestArea = 0;

    for (const v of candidates) {
      if (IS_YOUTUBE && v.closest("ytd-video-preview, #inline-preview-player")) {
        continue;
      }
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

    if (IS_YOUTUBE) {
      const ytCandidates = [
        video.closest("#movie_player"),
        video.closest(".html5-video-player"),
        video.closest("#player-container-inner")
      ];
      for (const c of ytCandidates) {
        if (c && isUsablePositionedHost(c, vidRect)) {
          return c;
        }
      }
    }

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

  function isYoutubeAdPlaying() {
    if (!IS_YOUTUBE || !hostContainer) return false;
    return (
      hostContainer.classList.contains("ad-showing") ||
      hostContainer.classList.contains("ad-interrupting")
    );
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
      if (IS_YOUTUBE) {
        overlayRoot.classList.add("tbk-theme-youtube");
      }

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

      if (hostClassObserver) {
        hostClassObserver.disconnect();
        hostClassObserver = null;
      }
      if (IS_YOUTUBE) {
        hostClassObserver = new MutationObserver(() => {
          renderZones();
        });
        hostClassObserver.observe(hostContainer, { attributes: true, attributeFilter: ["class"] });
      }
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

    if (isEditing && frameBox) {
      let sz = zoneEl.querySelector(".tbk-zone-size");
      if (!sz) {
        sz = document.createElement("div");
        sz.className = "tbk-zone-size";
        zoneEl.appendChild(sz);
      }
      sz.textContent = `${Math.round(zone.w * frameBox.offsetWidth)} × ${Math.round(zone.h * frameBox.offsetHeight)} px`;
    }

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
        channelEntry.enabled !== false &&
        !isYoutubeAdPlaying();

      const allZones = currentChannel ? getActiveZones(currentChannel, true) : [];
      if (selectedZoneId && !allZones.some((z) => z.id === selectedZoneId)) {
        selectedZoneId = allZones[0]?.id || null;
      } else if (!selectedZoneId && allZones.length > 0) {
        selectedZoneId = allZones[0].id;
      }

      const zonesToShow = isEditing
        ? allZones
        : shouldRenderNormal
          ? getActiveZones(currentChannel, false)
          : [];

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

            if (zone.id === selectedZoneId) {
              const tb = document.createElement("div");
              tb.className = "tbk-zone-toolbar";
              if (zone.y * (frameBox.offsetHeight || 400) < 44) tb.classList.add("tbk-tb-below");
              const mk = (icon, title, fn) => {
                const b = document.createElement("button");
                b.type = "button";
                b.title = title;
                b.appendChild(createVectorIcon(icon));
                b.addEventListener("pointerdown", (ev) => ev.stopPropagation());
                b.addEventListener("click", (ev) => {
                  ev.stopPropagation();
                  fn();
                });
                return b;
              };
              tb.append(
                mk("copy", "Дублировать зону", () => {
                  const pr = getActivePresetObj(currentChannel);
                  if (!pr) return;
                  const copy = normalizeZone(
                    { ...zone, id: uid(), label: `${zone.label} копия`, x: Math.min(zone.x + 0.03, 1 - zone.w), y: Math.min(zone.y + 0.03, 1 - zone.h) },
                    pr.zones.length
                  );
                  pr.zones.push(copy);
                  selectedZoneId = copy.id;
                  saveConfig(true);
                  renderZones();
                }),
                mk(zone.enabled === false ? "eyeOff" : "eye", "Включить / выключить блюр зоны", () => {
                  zone.enabled = zone.enabled === false;
                  saveConfig(true);
                  renderZones();
                }),
                mk("trash", "Удалить зону (Delete)", () => deleteZone(zone.id))
              );
              zoneEl.appendChild(tb);
            }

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

    box.addEventListener("click", (e) => {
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
    const panelW = 378;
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
    showToast(tempHidden ? "Блюр временно скрыт (Alt+B)" : "Блюр включён");
  }

  // --- ПЛАВАЮЩАЯ GUI-ПАНЕЛЬ ПРЯМО НА САЙТЕ (TWITCH — ФИОЛЕТОВАЯ, YOUTUBE — КРАСНАЯ) ---

  function stopHostHotkeys(el) {
    el.addEventListener("keydown", (e) => e.stopPropagation());
    el.addEventListener("keyup", (e) => e.stopPropagation());
    el.addEventListener("keypress", (e) => e.stopPropagation());
  }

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
    if (IS_YOUTUBE) {
      sitePanel.classList.add("tbk-theme-youtube");
    }
    stopHostHotkeys(sitePanel);

    const header = document.createElement("div");
    header.className = "tbk-sp-header";

    const brand = document.createElement("div");
    brand.className = "tbk-sp-brand";
    const brandBadge = document.createElement("span");
    brandBadge.className = "tbk-sp-brand-badge";
    brandBadge.appendChild(createVectorIcon("brandBadge"));
    const brandTxt = document.createElement("span");
    brandTxt.textContent = BRAND_TITLE;
    const kbdBadge = document.createElement("span");
    kbdBadge.className = "tbk-kbd-badge";
    kbdBadge.textContent = "Alt+B";
    kbdBadge.title = "Alt+B — мигнуть блюром · Alt+E — режим разметки";
    brand.append(brandBadge, brandTxt, kbdBadge);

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
      {
        id: "tbk-sp-global-switch",
        title: IS_YOUTUBE
          ? "Глобально включить или выключить блюр на YouTube"
          : "Глобально включить или выключить блюр на Twitch"
      }
    );
    globalSwitch.input.id = "tbk-sp-global-input";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "tbk-sp-close";
    closeBtn.title = "Закрыть панель";
    closeBtn.appendChild(createVectorIcon("close"));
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

    const resizer = document.createElement("div");
    resizer.className = "tbk-sp-resizer";
    resizer.title = "Потяни, чтобы изменить высоту окна";
    resizer.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const startY = e.clientY;
      const startH = sitePanel.getBoundingClientRect().height;
      const top = sitePanel.getBoundingClientRect().top;
      resizer.setPointerCapture(e.pointerId);
      const onMove = (ev) => {
        const h = clamp(startH + ev.clientY - startY, 220, window.innerHeight - top - 8);
        sitePanel.style.height = `${h}px`;
        sitePanel.style.maxHeight = "none";
      };
      const onUp = (ev) => {
        resizer.releasePointerCapture(ev.pointerId);
        resizer.removeEventListener("pointermove", onMove);
        resizer.removeEventListener("pointerup", onUp);
        resizer.removeEventListener("pointercancel", onUp);
        try {
          chrome.storage.local.set({ tbk_panel_h: Math.round(sitePanel.getBoundingClientRect().height) });
        } catch {}
      };
      resizer.addEventListener("pointermove", onMove);
      resizer.addEventListener("pointerup", onUp);
      resizer.addEventListener("pointercancel", onUp);
    });
    resizer.addEventListener("dblclick", () => {
      sitePanel.style.height = "";
      sitePanel.style.maxHeight = "";
      try {
        chrome.storage.local.remove("tbk_panel_h");
      } catch {}
    });
    chrome.storage.local.get(["tbk_panel_h"], (r) => {
      void chrome.runtime.lastError;
      const h = Number(r?.tbk_panel_h);
      if (h >= 220 && sitePanel) {
        sitePanel.style.height = `${Math.min(h, window.innerHeight - 20)}px`;
        sitePanel.style.maxHeight = "none";
      }
    });
    sitePanel.appendChild(resizer);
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

    sitePanelBody.replaceChildren();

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
      info.textContent = IS_YOUTUBE
        ? "Сейчас не открыто видео или страница канала YouTube. Открой любой ролик или стрим для живой разметки либо добавь канал заранее во вкладке «Все каналы»."
        : "Сейчас открыта главная или каталог Twitch. Зайди на любой стрим для живой разметки или добавь канал заранее во вкладке «Все каналы».";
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

    const displayCh = formatChannelDisplay(currentChannel);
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
    chTitle.textContent = displayCh;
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
      ? IS_YOUTUBE
        ? "Не в списке — чистое видео"
        : "Не в списке — чистый стрим"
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
    setBtnIconAndLabel(drawBtn, "crosshair", isEditing ? "Готово (скрыть рамки)" : "Разметить на видео");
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
    setBtnIconAndLabel(hideBtn, tempHidden ? "eye" : "eyeOff", tempHidden ? "Показать" : "Скрыть");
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
        const name = window.prompt("Название сцены (например: Игра, Вебка, Стрим):", `Сцена ${count}`);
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
      setBtnIconAndLabel(exportChBtn, "download", "Экспорт JSON");
      exportChBtn.title = `Экспортировать конфиг только для ${displayCh}`;
      exportChBtn.addEventListener("click", () => {
        downloadPackFile(`${FILE_PREFIX}-${currentChannel}.json`, buildPackPayload({ [currentChannel]: entry }));
        showToast(`Экспортирован ${displayCh}`);
      });

      sceneRow.append(presetSelect, newSceneBtn, exportChBtn);

      if (Object.keys(entry.presets).length > 1) {
        const delSceneBtn = document.createElement("button");
        delSceneBtn.type = "button";
        delSceneBtn.className = "tbk-icon-btn tbk-icon-danger";
        delSceneBtn.appendChild(createVectorIcon("trash"));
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
      stopHostHotkeys(labelInp);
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
      zDeleteBtn.appendChild(createVectorIcon("trash"));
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
      resetChBtn.textContent = `Убрать ${displayCh} из списка`;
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
      format: PACK_FORMAT,
      platform: PLATFORM,
      version: 2,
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
    setBtnIconAndLabel(expFileBtn, "download", "Экспорт пака");
    expFileBtn.addEventListener("click", () => {
      const chCount = Object.keys(config.channels).length;
      downloadPackFile(`${FILE_PREFIX}-pack.json`, buildPackPayload());
      setStatus(`Скачан пак: каналов ${chCount}, зон ${countZonesInChannels(config.channels)}.`);
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "tbk-btn";
    setBtnIconAndLabel(copyBtn, "copy", "Копировать");
    expRow.append(expFileBtn, copyBtn);

    const impRow = document.createElement("div");
    impRow.className = "tbk-sp-row";

    const impFileBtn = document.createElement("button");
    impFileBtn.type = "button";
    impFileBtn.className = "tbk-btn";
    setBtnIconAndLabel(impFileBtn, "file", "Файл .json");

    const impFileInput = document.createElement("input");
    impFileInput.type = "file";
    impFileInput.accept = "application/json,.json";
    impFileInput.style.display = "none";

    const urlInput = document.createElement("input");
    urlInput.type = "text";
    urlInput.className = "tbk-input";
    urlInput.style.flex = "1";
    urlInput.placeholder = "GitHub / Raw URL";
    stopHostHotkeys(urlInput);

    const urlLoadBtn = document.createElement("button");
    urlLoadBtn.type = "button";
    urlLoadBtn.className = "tbk-icon-btn";
    urlLoadBtn.title = "Загрузить пак по ссылке";
    urlLoadBtn.appendChild(createVectorIcon("upload"));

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
    stopHostHotkeys(textarea);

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
      if (rawObj[PLATFORM] && typeof rawObj[PLATFORM] === "object") {
        source = rawObj[PLATFORM];
      } else if (rawObj.channel && rawObj.entry && !rawObj.channels) {
        source = {
          globalEnabled: config.globalEnabled,
          channels: { [rawObj.channel]: rawObj.entry }
        };
      }
      const parsed = normalizePlatformConfig(source, PLATFORM);
      const incomingNames = Object.keys(parsed.channels);
      if (incomingNames.length === 0) {
        throw new Error("В JSON не найдено ни одного валидного канала для этой площадки.");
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
    inp.placeholder = IS_YOUTUBE ? "@хэндл или ссылка на канал..." : "Логин или ссылка канала...";
    stopHostHotkeys(inp);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "tbk-btn tbk-btn-primary";
    addBtn.style.height = "33px";
    addBtn.textContent = "+ Добавить";

    const doAdd = () => {
      const slug = cleanChannelSlug(inp.value, PLATFORM);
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
      const displayCh = formatChannelDisplay(ch);
      const entry = config.channels[ch];
      const activeCount = getActiveZones(ch, false).length;
      const totalCount = getActiveZones(ch, true).length;

      const row = document.createElement("div");
      row.className = "tbk-ch-list-row";

      const info = document.createElement("div");
      info.className = "tbk-ch-list-info";
      info.title = `Перейти на канал ${displayCh}`;
      info.addEventListener("click", () => {
        location.href = buildChannelUrl(ch);
      });

      const link = document.createElement("span");
      link.className = "tbk-ch-list-name";
      link.textContent = displayCh;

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
      exportBtn.appendChild(createVectorIcon("download"));
      exportBtn.title = `Экспортировать конфиг ${displayCh}`;
      exportBtn.addEventListener("click", () => {
        downloadPackFile(`${FILE_PREFIX}-${ch}.json`, buildPackPayload({ [ch]: entry }));
        showToast(`Экспортирован ${displayCh}`);
      });

      const chSwitch = makeToggleSwitch(
        entry.enabled !== false,
        (checked) => {
          entry.enabled = checked;
          saveConfig(true);
          renderZones();
        },
        { title: `Включить или выключить блюр на ${displayCh}` }
      );

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "tbk-icon-btn tbk-icon-danger";
      delBtn.appendChild(createVectorIcon("trash"));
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

  // --- ВСТРОЕННАЯ ВЕКТОРНАЯ КНОПКА В ШАПКЕ TWITCH И YOUTUBE ---

  function findTwitchRightNavbarFlexRow() {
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

  function findYoutubeMastheadButtons() {
    return (
      document.querySelector("ytd-masthead #end #buttons") ||
      document.querySelector("#masthead-container #end #buttons") ||
      document.querySelector("#masthead #end #buttons")
    );
  }

  function ensureSiteButtonMounted() {
    if (!IS_MAIN_FRAME || !document.body) return;

    if (!topNavWrap) {
      topNavWrap = document.createElement("div");
      topNavWrap.id = "tbk-topnav-wrap";
      if (IS_YOUTUBE) {
        topNavWrap.classList.add("tbk-theme-youtube");
      }

      siteBtn = document.createElement("button");
      siteBtn.type = "button";
      siteBtn.className = "tbk-site-btn";
      siteBtn.title = `${BRAND_TITLE}: ЛКМ — настройки и ползунки | ПКМ (или Alt+B) — скрыть/показать блюр`;

      const navSvg = createVectorIcon("siteNav");
      const dot = document.createElement("span");
      dot.className = "tbk-site-dot";

      siteBtn.append(navSvg, dot);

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

    if (IS_YOUTUBE) {
      const ytButtons = findYoutubeMastheadButtons();
      if (ytButtons) {
        topNavWrap.classList.remove("tbk-floating-fallback");
        if (!ytButtons.contains(topNavWrap)) {
          const notifBtn = ytButtons.querySelector("ytd-notification-topbar-button-renderer");
          if (notifBtn && notifBtn.parentElement === ytButtons) {
            ytButtons.insertBefore(topNavWrap, notifBtn);
          } else {
            ytButtons.insertBefore(topNavWrap, ytButtons.firstElementChild);
          }
        }
      } else if (location.pathname.startsWith("/embed/")) {
        if (!document.body.contains(topNavWrap)) {
          topNavWrap.classList.add("tbk-floating-fallback");
          document.body.appendChild(topNavWrap);
        }
      }
    } else {
      const navRow = findTwitchRightNavbarFlexRow();
      if (navRow) {
        topNavWrap.classList.remove("tbk-floating-fallback");
        if (!navRow.contains(topNavWrap)) {
          navRow.insertBefore(topNavWrap, navRow.firstElementChild);
        }
      } else if (HOSTNAME === "player.twitch.tv" || HOSTNAME === "clips.twitch.tv") {
        if (!document.body.contains(topNavWrap)) {
          topNavWrap.classList.add("tbk-floating-fallback");
          document.body.appendChild(topNavWrap);
        }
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

      if (
        isEditing &&
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedZoneId &&
        !isTypingTarget(e.target)
      ) {
        e.preventDefault();
        e.stopPropagation();
        deleteZone(selectedZoneId);
        return;
      }

      if (isTypingTarget(e.target)) return;

      if ((isEditing || isPanelOpen) && (e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.code === "KeyZ" && !e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          applyHistory(undoStack, redoStack, "отменять");
          return;
        }
        if (e.code === "KeyY" || (e.code === "KeyZ" && e.shiftKey)) {
          e.preventDefault();
          e.stopPropagation();
          applyHistory(redoStack, undoStack, "повторять");
          return;
        }
      }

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

  if (IS_YOUTUBE) {
    const scheduleYtSync = () => {
      syncEnvironment();
      setTimeout(syncEnvironment, 160);
      setTimeout(syncEnvironment, 450);
    };
    window.addEventListener("yt-navigate-start", syncEnvironment);
    window.addEventListener("yt-navigate-finish", scheduleYtSync);
    window.addEventListener("yt-page-data-updated", scheduleYtSync);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[STORAGE_KEY] || suppressStorageEcho) return;
    rootConfig = normalizeRootConfig(changes[STORAGE_KEY].newValue);
    config = rootConfig[PLATFORM];
    lastSnapshot = JSON.stringify(config);
    renderZones();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "TBK_GET_STATE") {
      if (!IS_MAIN_FRAME) return false;
      currentChannel = detectCurrentChannel();
      sendResponse({
        ok: true,
        platform: PLATFORM,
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
