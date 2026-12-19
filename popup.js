(() => {
  "use strict";

  const STORAGE_KEY = "tbk_config_v1";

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

  let config = { globalEnabled: true, channels: {} };
  let activeTabId = null;
  let activeTabChannel = null;
  const expandedChannels = new Set();
  let suppressStorageEcho = false;
  let saveTimer = null;

  const globalToggle = document.getElementById("globalToggle");
  const activeTabCard = document.getElementById("activeTabCard");
  const activeChannelName = document.getElementById("activeChannelName");
  const activeLiveDot = document.getElementById("activeLiveDot");
  const activeStatusBadge = document.getElementById("activeStatusBadge");
  const openStreamEditorBtn = document.getElementById("openStreamEditorBtn");
  const quickAddActiveZoneBtn = document.getElementById("quickAddActiveZoneBtn");
  const quickHideBtn = document.getElementById("quickHideBtn");

  const addChannelForm = document.getElementById("addChannelForm");
  const channelInput = document.getElementById("channelInput");
  const cornerPresetSelect = document.getElementById("cornerPresetSelect");
  const formError = document.getElementById("formError");

  const channelCount = document.getElementById("channelCount");
  const emptyState = document.getElementById("emptyState");
  const channelsList = document.getElementById("channelsList");
  const toggleIoBtn = document.getElementById("toggleIoBtn");
  const ioPanel = document.getElementById("ioPanel");
  const ioPasteDrawer = document.getElementById("ioPasteDrawer");
  const exportFileBtn = document.getElementById("exportFileBtn");
  const copyJsonBtn = document.getElementById("copyJsonBtn");
  const importReplaceToggle = document.getElementById("importReplaceToggle");
  const importFileBtn = document.getElementById("importFileBtn");
  const importFileInput = document.getElementById("importFileInput");
  const importUrlInput = document.getElementById("importUrlInput");
  const importUrlBtn = document.getElementById("importUrlBtn");
  const importTextInput = document.getElementById("importTextInput");
  const importTextBtn = document.getElementById("importTextBtn");
  const clearIoTextBtn = document.getElementById("clearIoTextBtn");
  const ioStatus = document.getElementById("ioStatus");

  const SVG_ICONS = {
    share: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.3 2.7 7.5 8.5"/><path d="M12.5 9.5v3a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 12.5v-7A1.5 1.5 0 0 1 4 4h3"/></svg>',
    download: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M5 7.2 8 10.2l3-3"/><path d="M2.8 12.8h10.4"/></svg>',
    trash: '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.2h10M6.2 4.2V2.9a.7.7 0 0 1 .7-.7h2.2a.7.7 0 0 1 .7.7v1.3M4.3 4.2l.6 8.6a1 1 0 0 0 1 .9h4.2a1 1 0 0 0 1-.9l.6-8.6"/></svg>'
  };

  function updateSliderFill(inp) {
    if (!inp) return;
    const min = Number(inp.min) || 0;
    const max = Number(inp.max) || 100;
    const val = Number(inp.value) || 0;
    const pct = max > min ? clamp(((val - min) / (max - min)) * 100, 0, 100) : 0;
    inp.style.setProperty("--fill", `${pct.toFixed(2)}%`);
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function uid() {
    return "z_" + Math.random().toString(36).slice(2, 9);
  }

  function parseChannelInput(raw) {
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

  function normalizeConfig(raw) {
    const out = {
      globalEnabled: raw?.globalEnabled !== false,
      channels: {}
    };
    if (raw?.channels && typeof raw.channels === "object") {
      for (const [k, entry] of Object.entries(raw.channels)) {
        const slug = parseChannelInput(k);
        if (!slug || !entry || typeof entry !== "object") continue;
        const presets = {};
        if (entry.presets && typeof entry.presets === "object" && Object.keys(entry.presets).length > 0) {
          for (const [pk, pv] of Object.entries(entry.presets)) {
            presets[pk] = {
              name: String(pv?.name || (pk === "default" ? "Основная" : pk)),
              zones: Array.isArray(pv?.zones) ? pv.zones.map((z, i) => normalizeZone(z, i)) : []
            };
          }
        } else {
          presets.default = {
            name: "Основная",
            zones: Array.isArray(entry.zones) ? entry.zones.map((z, i) => normalizeZone(z, i)) : []
          };
        }
        const activePreset = presets[entry.activePreset] ? entry.activePreset : Object.keys(presets)[0];
        out.channels[slug] = {
          enabled: entry.enabled !== false,
          activePreset,
          presets
        };
      }
    }
    return out;
  }

  function saveConfig(cb, immediate = true) {
    const writeNow = () => {
      suppressStorageEcho = true;
      chrome.storage.local.set({ [STORAGE_KEY]: config }, () => {
        setTimeout(() => {
          suppressStorageEcho = false;
        }, 80);
        if (cb) cb();
      });
    };
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (immediate) {
      writeNow();
    } else {
      saveTimer = setTimeout(writeNow, 80);
    }
  }

  function showError(msg) {
    if (!msg) {
      formError.classList.add("hidden");
      formError.textContent = "";
      return;
    }
    formError.textContent = msg;
    formError.classList.remove("hidden");
  }

  function getActivePreset(entry) {
    return entry.presets[entry.activePreset] || Object.values(entry.presets)[0];
  }

  function renderActiveTabCard() {
    if (!activeTabChannel) {
      activeTabCard.classList.add("hidden");
      return;
    }
    activeTabCard.classList.remove("hidden");
    activeChannelName.textContent = `@${activeTabChannel}`;

    const entry = config.channels[activeTabChannel];
    const activeZones =
      entry && entry.enabled !== false
        ? (getActivePreset(entry)?.zones || []).filter((z) => z.enabled !== false).length
        : 0;

    if (!entry) {
      activeStatusBadge.textContent = "Не в списке — чистый стрим";
      activeLiveDot?.classList.remove("dot-on");
    } else if (entry.enabled === false || !config.globalEnabled) {
      activeStatusBadge.textContent = "Блюр выключен";
      activeLiveDot?.classList.remove("dot-on");
    } else if (activeZones === 0) {
      activeStatusBadge.textContent = "0 активных зон";
      activeLiveDot?.classList.remove("dot-on");
    } else {
      const zWord =
        activeZones === 1
          ? "1 активная зона"
          : activeZones >= 2 && activeZones <= 4
            ? `${activeZones} активные зоны`
            : `${activeZones} активных зон`;
      activeStatusBadge.textContent = zWord;
      activeLiveDot?.classList.add("dot-on");
    }
  }

  function renderChannels() {
    globalToggle.checked = config.globalEnabled;
    renderActiveTabCard();

    const names = Object.keys(config.channels).sort((a, b) => {
      if (a === activeTabChannel) return -1;
      if (b === activeTabChannel) return 1;
      return a.localeCompare(b);
    });

    channelCount.textContent = String(names.length);
    emptyState.classList.toggle("hidden", names.length > 0);
    channelsList.innerHTML = "";

    for (const ch of names) {
      const entry = config.channels[ch];
      const preset = getActivePreset(entry);
      const zones = preset?.zones || [];
      const activeZonesCount = zones.filter((z) => z.enabled !== false).length;
      const isExpanded = expandedChannels.has(ch);

      const card = document.createElement("div");
      card.className = "ch-item" + (ch === activeTabChannel ? " ch-current" : "");

      const head = document.createElement("div");
      head.className = "ch-head";

      const titleGroup = document.createElement("div");
      titleGroup.className = "ch-title-group";
      const nameEl = document.createElement("span");
      nameEl.className = "ch-name";
      nameEl.textContent = `@${ch}`;
      const metaEl = document.createElement("span");
      metaEl.className = "ch-meta";
      metaEl.textContent = `${preset?.name || "Основная"} · зон: ${activeZonesCount}/${zones.length}`;
      titleGroup.append(nameEl, metaEl);

      const controls = document.createElement("div");
      controls.className = "ch-controls";

      const quickExportBtn = document.createElement("button");
      quickExportBtn.type = "button";
      quickExportBtn.className = "icon-btn";
      quickExportBtn.title = `Экспортировать конфиг @${ch}`;
      quickExportBtn.innerHTML = SVG_ICONS.download;
      quickExportBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pack = buildPackPayload({ [ch]: entry });
        downloadJsonFile(`twitch-bk-blur-${ch}.json`, pack);
        showIoStatus(`Экспортирован @${ch}.`, false);
      });

      const openLinkBtn = document.createElement("button");
      openLinkBtn.type = "button";
      openLinkBtn.className = "icon-btn";
      openLinkBtn.title = `Открыть twitch.tv/${ch}`;
      openLinkBtn.innerHTML = SVG_ICONS.share;
      openLinkBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        chrome.tabs.create({ url: `https://www.twitch.tv/${ch}` });
      });

      const swLabel = document.createElement("label");
      swLabel.className = "switch";
      swLabel.addEventListener("click", (e) => e.stopPropagation());
      const swInput = document.createElement("input");
      swInput.type = "checkbox";
      swInput.checked = entry.enabled !== false;
      swInput.addEventListener("change", () => {
        entry.enabled = swInput.checked;
        saveConfig(renderChannels);
      });
      const swSlider = document.createElement("span");
      swSlider.className = "slider";
      swLabel.append(swInput, swSlider);

      const quickDelBtn = document.createElement("button");
      quickDelBtn.type = "button";
      quickDelBtn.className = "icon-btn icon-danger";
      quickDelBtn.title = `Удалить @${ch}`;
      quickDelBtn.innerHTML = SVG_ICONS.trash;
      quickDelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        delete config.channels[ch];
        expandedChannels.delete(ch);
        saveConfig(renderChannels);
      });

      controls.append(quickExportBtn, openLinkBtn, swLabel, quickDelBtn);
      head.append(titleGroup, controls);

      head.addEventListener("click", () => {
        if (expandedChannels.has(ch)) {
          expandedChannels.delete(ch);
        } else {
          expandedChannels.add(ch);
        }
        renderChannels();
      });

      card.appendChild(head);

      if (isExpanded) {
        card.appendChild(buildChannelEditorBody(ch, entry, preset));
      }

      channelsList.appendChild(card);
    }
  }

  function buildChannelEditorBody(ch, entry, preset) {
    const body = document.createElement("div");
    body.className = "ch-body";

    const sceneBar = document.createElement("div");
    sceneBar.className = "scene-bar";

    const sceneSelect = document.createElement("select");
    for (const [pk, pv] of Object.entries(entry.presets)) {
      const opt = document.createElement("option");
      opt.value = pk;
      opt.textContent = `Сцена: ${pv.name} (${pv.zones.length})`;
      if (pk === entry.activePreset) opt.selected = true;
      sceneSelect.appendChild(opt);
    }
    sceneSelect.addEventListener("change", () => {
      entry.activePreset = sceneSelect.value;
      saveConfig(renderChannels);
    });

    const addZoneBtn = document.createElement("button");
    addZoneBtn.type = "button";
    addZoneBtn.className = "btn btn-sm btn-primary";
    addZoneBtn.textContent = "+ Зона";
    addZoneBtn.addEventListener("click", () => {
      const tpl = CORNER_TEMPLATES[cornerPresetSelect.value] || CORNER_TEMPLATES.br;
      preset.zones.push(
        normalizeZone(
          {
            id: uid(),
            label: `Баннер ${preset.zones.length + 1}`,
            ...tpl
          },
          preset.zones.length
        )
      );
      saveConfig(renderChannels);
    });

    const exportChannelBtn = document.createElement("button");
    exportChannelBtn.type = "button";
    exportChannelBtn.className = "btn btn-sm";
    exportChannelBtn.title = `Экспортировать конфиг только для @${ch}`;
    exportChannelBtn.innerHTML = `${SVG_ICONS.download}<span>JSON</span>`;
    exportChannelBtn.addEventListener("click", () => {
      const pack = buildPackPayload({ [ch]: entry });
      downloadJsonFile(`twitch-bk-blur-${ch}.json`, pack);
      showIoStatus(`Экспортирован @${ch} (сцен: ${Object.keys(entry.presets).length}).`, false);
    });

    sceneBar.append(sceneSelect, addZoneBtn, exportChannelBtn);
    body.appendChild(sceneBar);

    preset.zones.forEach((zone, idx) => {
      const zCard = document.createElement("div");
      zCard.className = "zone-card";

      const zTop = document.createElement("div");
      zTop.className = "zone-top";

      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.className = "zone-name-input";
      nameInput.value = zone.label || `Баннер ${idx + 1}`;
      nameInput.addEventListener("change", () => {
        zone.label = nameInput.value.trim() || `Баннер ${idx + 1}`;
        saveConfig();
      });

      const zSw = document.createElement("label");
      zSw.className = "switch";
      const zSwInp = document.createElement("input");
      zSwInp.type = "checkbox";
      zSwInp.checked = zone.enabled !== false;
      zSwInp.addEventListener("change", () => {
        zone.enabled = zSwInp.checked;
        saveConfig(renderChannels);
      });
      const zSwTrack = document.createElement("span");
      zSwTrack.className = "slider";
      zSw.append(zSwInp, zSwTrack);

      const zDel = document.createElement("button");
      zDel.type = "button";
      zDel.className = "icon-btn icon-danger";
      zDel.innerHTML = SVG_ICONS.trash;
      zDel.title = "Удалить зону";
      zDel.addEventListener("click", () => {
        preset.zones = preset.zones.filter((item) => item.id !== zone.id);
        saveConfig(renderChannels);
      });

      zTop.append(nameInput, zSw, zDel);
      zCard.appendChild(zTop);

      const slidersWrap = document.createElement("div");
      slidersWrap.className = "zone-sliders";

      const makeSliderRow = (lblText, val, min, max, step, formatFn, onInput) => {
        const row = document.createElement("div");
        row.className = "slider-row";
        const lbl = document.createElement("span");
        lbl.className = "lbl";
        lbl.textContent = lblText;
        const inp = document.createElement("input");
        inp.type = "range";
        inp.min = String(min);
        inp.max = String(max);
        inp.step = String(step);
        inp.value = String(val);
        updateSliderFill(inp);
        const valSpan = document.createElement("span");
        valSpan.className = "val";
        valSpan.textContent = formatFn(val);
        inp.addEventListener("input", () => {
          const parsed = Number(inp.value);
          valSpan.textContent = formatFn(parsed);
          updateSliderFill(inp);
          onInput(parsed);
          saveConfig(null, false);
        });
        inp.addEventListener("change", () => saveConfig(null, true));
        row.append(lbl, inp, valSpan);
        return { row, inp, valSpan };
      };

      let xRowRef = null;
      let yRowRef = null;

      const wRow = makeSliderRow(
        "Ширина",
        Math.round(zone.w * 1000) / 10,
        2,
        100,
        0.2,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          zone.w = clamp(v / 100, 0.015, 1);
          if (zone.x + zone.w > 1) {
            zone.x = Math.max(0, 1 - zone.w);
            if (xRowRef) {
              const xp = Math.round(zone.x * 1000) / 10;
              xRowRef.inp.value = String(xp);
              xRowRef.valSpan.textContent = `${xp.toFixed(1)}%`;
              updateSliderFill(xRowRef.inp);
            }
          }
        }
      );

      const hRow = makeSliderRow(
        "Высота",
        Math.round(zone.h * 1000) / 10,
        2,
        100,
        0.2,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          zone.h = clamp(v / 100, 0.015, 1);
          if (zone.y + zone.h > 1) {
            zone.y = Math.max(0, 1 - zone.h);
            if (yRowRef) {
              const yp = Math.round(zone.y * 1000) / 10;
              yRowRef.inp.value = String(yp);
              yRowRef.valSpan.textContent = `${yp.toFixed(1)}%`;
              updateSliderFill(yRowRef.inp);
            }
          }
        }
      );

      xRowRef = makeSliderRow(
        "Позиция X",
        Math.round(zone.x * 1000) / 10,
        0,
        98,
        0.2,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          zone.x = clamp(v / 100, 0, 1 - zone.w);
        }
      );

      yRowRef = makeSliderRow(
        "Позиция Y",
        Math.round(zone.y * 1000) / 10,
        0,
        98,
        0.2,
        (v) => `${v.toFixed(1)}%`,
        (v) => {
          zone.y = clamp(v / 100, 0, 1 - zone.h);
        }
      );

      const blurRow = makeSliderRow(
        "Размытие",
        zone.blur,
        0,
        60,
        1,
        (v) => `${v}px`,
        (v) => {
          zone.blur = v;
        }
      );

      const tintRow = makeSliderRow(
        "Затемнение",
        Math.round(zone.tint * 100),
        0,
        100,
        2,
        (v) => `${v}%`,
        (v) => {
          zone.tint = v / 100;
        }
      );

      slidersWrap.append(
        wRow.row,
        hRow.row,
        xRowRef.row,
        yRowRef.row,
        blurRow.row,
        tintRow.row
      );
      zCard.appendChild(slidersWrap);

      const cornersRow = document.createElement("div");
      cornersRow.className = "quick-corners";
      const quickDefs = [
        ["Прав. низ", "br"],
        ["Лев. низ", "bl"],
        ["Прав. верх", "tr"],
        ["Лев. верх", "tl"],
        ["Полоса", "bar"]
      ];
      for (const [title, key] of quickDefs) {
        const qb = document.createElement("button");
        qb.type = "button";
        qb.className = "chip-btn";
        qb.textContent = title;
        qb.addEventListener("click", () => {
          Object.assign(zone, CORNER_TEMPLATES[key]);
          saveConfig(renderChannels);
        });
        cornersRow.appendChild(qb);
      }
      zCard.appendChild(cornersRow);

      body.appendChild(zCard);
    });

    return body;
  }

  globalToggle.addEventListener("change", () => {
    config.globalEnabled = globalToggle.checked;
    saveConfig(renderChannels);
  });

  addChannelForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showError("");
    const slug = parseChannelInput(channelInput.value);
    if (!slug) {
      showError("Введи корректный логин канала или ссылку twitch.tv/...");
      return;
    }

    const tpl = CORNER_TEMPLATES[cornerPresetSelect.value] || CORNER_TEMPLATES.br;
    if (!config.channels[slug]) {
      config.channels[slug] = {
        enabled: true,
        activePreset: "default",
        presets: {
          default: {
            name: "Основная",
            zones: [normalizeZone({ id: uid(), label: "Баннер 1", ...tpl }, 0)]
          }
        }
      };
    } else {
      const preset = getActivePreset(config.channels[slug]);
      preset.zones.push(
        normalizeZone(
          { id: uid(), label: `Баннер ${preset.zones.length + 1}`, ...tpl },
          preset.zones.length
        )
      );
    }

    channelInput.value = "";
    expandedChannels.add(slug);
    saveConfig(renderChannels);
  });

  openStreamEditorBtn.addEventListener("click", () => {
    if (!activeTabId) return;
    chrome.tabs.sendMessage(activeTabId, { type: "TBK_SET_EDITING", editing: true }, () => {
      void chrome.runtime.lastError;
      window.close();
    });
  });

  quickAddActiveZoneBtn?.addEventListener("click", () => {
    if (!activeTabChannel) return;
    const tpl = CORNER_TEMPLATES[cornerPresetSelect.value] || CORNER_TEMPLATES.br;
    if (!config.channels[activeTabChannel]) {
      config.channels[activeTabChannel] = {
        enabled: true,
        activePreset: "default",
        presets: {
          default: {
            name: "Основная",
            zones: [normalizeZone({ id: uid(), label: "Баннер 1", ...tpl }, 0)]
          }
        }
      };
    } else {
      const preset = getActivePreset(config.channels[activeTabChannel]);
      preset.zones.push(
        normalizeZone(
          { id: uid(), label: `Баннер ${preset.zones.length + 1}`, ...tpl },
          preset.zones.length
        )
      );
    }
    expandedChannels.add(activeTabChannel);
    saveConfig(renderChannels);
  });

  quickHideBtn.addEventListener("click", () => {
    if (!activeTabId) return;
    chrome.tabs.sendMessage(activeTabId, { type: "TBK_TOGGLE_TEMP_HIDDEN" }, () => {
      void chrome.runtime.lastError;
    });
  });

  function showIoStatus(msg, isError = false) {
    if (!msg) {
      ioStatus.classList.add("hidden");
      ioStatus.textContent = "";
      ioStatus.classList.remove("ok", "err");
      return;
    }
    ioStatus.textContent = msg;
    ioStatus.classList.remove("hidden", "ok", "err");
    ioStatus.classList.add(isError ? "err" : "ok");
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

  function downloadJsonFile(filename, dataObj) {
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

  function applyImportedJsonText(rawText) {
    let rawObj;
    try {
      rawObj = JSON.parse(rawText);
    } catch {
      throw new Error("Некорректный JSON.");
    }
    if (!rawObj || typeof rawObj !== "object") {
      throw new Error("JSON должен быть объектом конфига.");
    }

    // Поддержка формата { channel: "name", entry: { ... } }
    let normalizedSource = rawObj;
    if (rawObj.channel && rawObj.entry && !rawObj.channels) {
      normalizedSource = {
        globalEnabled: config.globalEnabled,
        channels: { [rawObj.channel]: rawObj.entry }
      };
    }

    const parsed = normalizeConfig(normalizedSource);
    const incomingNames = Object.keys(parsed.channels);
    if (incomingNames.length === 0) {
      throw new Error("В JSON не найдено ни одного валидного канала.");
    }

    const replaceAll = importReplaceToggle.checked;
    if (replaceAll) {
      config.channels = {};
      expandedChannels.clear();
    }
    for (const [ch, entry] of Object.entries(parsed.channels)) {
      config.channels[ch] = entry;
    }
    if (activeTabChannel && config.channels[activeTabChannel]) {
      expandedChannels.add(activeTabChannel);
    }

    const zonesCount = countZonesInChannels(parsed.channels);
    saveConfig(renderChannels);
    showError("");
    const modeLabel = replaceAll ? "Заменено" : "Импортировано";
    showIoStatus(`${modeLabel}: каналов ${incomingNames.length}, зон ${zonesCount}.`, false);
  }

  toggleIoBtn.addEventListener("click", () => {
    const isHidden = ioPasteDrawer.classList.toggle("hidden");
    toggleIoBtn.textContent = isHidden ? "Вставить JSON" : "Скрыть поле";
  });

  exportFileBtn.addEventListener("click", () => {
    const chCount = Object.keys(config.channels).length;
    downloadJsonFile("twitch-bk-blur-pack.json", buildPackPayload());
    showIoStatus(`Скачан пак: каналов ${chCount}, зон ${countZonesInChannels(config.channels)}.`, false);
  });

  copyJsonBtn.addEventListener("click", async () => {
    const payload = JSON.stringify(buildPackPayload(), null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      showIoStatus("JSON пака скопирован в буфер обмена.", false);
    } catch {
      ioPasteDrawer.classList.remove("hidden");
      toggleIoBtn.textContent = "Скрыть поле";
      importTextInput.value = payload;
      importTextInput.select();
      showIoStatus("Нет доступа к буферу — JSON вставлен в поле ниже, нажми Ctrl+C.", false);
    }
  });

  importFileBtn.addEventListener("click", () => {
    importFileInput.click();
  });

  importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files?.[0];
    importFileInput.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      applyImportedJsonText(text);
    } catch (err) {
      showIoStatus(err?.message || "Не удалось прочитать JSON-файл с паком.", true);
    }
  });

  importTextBtn.addEventListener("click", () => {
    const text = importTextInput.value.trim();
    if (!text) {
      showIoStatus("Сначала вставь JSON в поле выше.", true);
      return;
    }
    try {
      applyImportedJsonText(text);
      importTextInput.value = "";
    } catch (err) {
      showIoStatus(err?.message || "Ошибка импорта JSON.", true);
    }
  });

  clearIoTextBtn.addEventListener("click", () => {
    importTextInput.value = "";
    importUrlInput.value = "";
    showIoStatus("");
  });

  const doLoadFromUrl = async () => {
    const rawUrl = toRawGithubUrl(importUrlInput.value);
    if (!rawUrl) {
      showIoStatus("Введи корректную https:// ссылку на JSON или файл на GitHub.", true);
      return;
    }
    importUrlBtn.disabled = true;
    showIoStatus("Загружаю пак...", false);
    try {
      const resp = await fetch(rawUrl, { cache: "no-store" });
      if (!resp.ok) {
        throw new Error(`Ошибка загрузки (HTTP ${resp.status}).`);
      }
      const text = await resp.text();
      applyImportedJsonText(text);
    } catch (err) {
      showIoStatus(err?.message || "Не удалось загрузить пак по ссылке.", true);
    } finally {
      importUrlBtn.disabled = false;
    }
  };

  importUrlBtn.addEventListener("click", doLoadFromUrl);
  importUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      doLoadFromUrl();
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY] && !suppressStorageEcho) {
      config = normalizeConfig(changes[STORAGE_KEY].newValue);
      renderChannels();
    }
  });

  chrome.storage.local.get([STORAGE_KEY], (res) => {
    config = normalizeConfig(res?.[STORAGE_KEY]);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0];
      if (tab?.id && tab.url && tab.url.includes("twitch.tv")) {
        activeTabId = tab.id;
        activeTabChannel = parseChannelInput(tab.url);
        chrome.tabs.sendMessage(tab.id, { type: "TBK_GET_STATE" }, (resp) => {
          void chrome.runtime.lastError;
          if (resp?.ok && resp.channel) {
            activeTabChannel = resp.channel;
          }
          if (activeTabChannel && config.channels[activeTabChannel]) {
            expandedChannels.add(activeTabChannel);
          }
          renderChannels();
        });
      } else {
        renderChannels();
      }
    });
  });
})();
