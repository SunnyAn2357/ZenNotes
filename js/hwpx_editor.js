// ============================================================================
// [V1.14.2] ZenHwpxEditor — rhwp-studio(WASM) 기반 한글 문서 편집기 & MD↔한글 양방향 변환 엔진
// ============================================================================
(function () {
  "use strict";

  const HWPX_DATA_PREFIX = "data:application/vnd.hancom.hwpx;base64,";
  const RHWP_FRAME_SRC = "./lib/rhwp/index.html?v=1.14.7";
  const RHWP_TEXT_COLOR_RECENT_KEY = "zen_hwpx_recent_text_colors";
  const RHWP_TEXT_COLOR_PALETTE = [
    "#111827", "#475569", "#dc2626", "#c2410c", "#b45309", "#15803d",
    "#0f766e", "#1d4ed8", "#4338ca", "#7e22ce", "#be185d", "#000000"
  ];

  let _frameEl = null;
  let _enginePromise = null;
  let _engineReady = false;
  let _autosaveCleared = false;
  let _active = false;
  let _isLoadingDoc = false;
  let _dirty = false;
  let _hooksAttached = false;
  let _cachedBlankBytes = null;
  let _lastSaveToastAt = 0;
  let _blankInitialParaLen = 0;
  let _mobileCurrentBytes = null;
  let _mobileCurrentTitle = "";
  const _pendingHwpxMyPdfEdits = new Map();

  function isHwpxMemoRecord(m) {
    if (!m || m.type === "folder") return false;
    if (m.docType === "hwpx") return true;
    const content = typeof m.content === "string" ? m.content : "";
    return content.startsWith(HWPX_DATA_PREFIX);
  }

  function isHwpxEditorSupportedOnDevice() {
    if (typeof window !== "undefined" && window.ZEN_DESKTOP_ONLY) return true;
    return typeof window === "undefined" ? true : window.innerWidth > 768;
  }

  function stripHwpxPrefix(content) {
    const s = String(content || "").trim();
    if (!s) return "";
    if (s.startsWith(HWPX_DATA_PREFIX)) {
      return s.slice(HWPX_DATA_PREFIX.length);
    }
    const idx = s.indexOf(";base64,");
    if (s.startsWith("data:") && idx !== -1) {
      return s.slice(idx + 8);
    }
    return s;
  }

  function wrapHwpxPrefix(b64) {
    const clean = String(b64 || "").trim();
    if (!clean) return "";
    return clean.startsWith(HWPX_DATA_PREFIX) ? clean : HWPX_DATA_PREFIX + clean;
  }

  function base64ToUint8Array(b64) {
    const clean = stripHwpxPrefix(b64);
    if (!clean) return new Uint8Array(0);
    const bin = atob(clean);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function uint8ArrayToBase64(u8) {
    if (!u8 || !u8.byteLength) return "";
    const bytes = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8);
    const CHUNK = 0x8000;
    const parts = [];
    for (let i = 0; i < bytes.length; i += CHUNK) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK)));
    }
    return btoa(parts.join(""));
  }

  function getParentThemeName() {
    return document.body.classList.contains("light-theme") ? "light" : "dark";
  }

  function writeRhwpThemeSettings(themeName) {
    try {
      const mode = themeName === "dark" ? "dark" : "light";
      let settings = {};
      try {
        settings = JSON.parse(localStorage.getItem("rhwp-settings") || "{}") || {};
      } catch {
        settings = {};
      }
      settings.version = settings.version || 1;
      settings.theme = {
        ...(settings.theme || {}),
        mode,
        skin: "flat",
        skinChosen: true,
      };
      // MY 노트 자체 IndexedDB 자동 저장을 사용하므로 rhwp 내부 복구용 자동 저장은 비활성화
      settings.autosave = {
        ...(settings.autosave || {}),
        recoveryEnabled: false,
        idleSaveEnabled: false,
      };
      localStorage.setItem("rhwp-settings", JSON.stringify(settings));
    } catch {}
  }

  function clearRhwpAutosaveDbOnce() {
    if (_autosaveCleared || typeof indexedDB === "undefined") {
      return Promise.resolve();
    }
    _autosaveCleared = true;
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const timer = setTimeout(finish, 600);
      try {
        const req = indexedDB.deleteDatabase("rhwpStudioAutosave");
        req.onsuccess = () => {
          clearTimeout(timer);
          finish();
        };
        req.onerror = () => {
          clearTimeout(timer);
          finish();
        };
        req.onblocked = () => {
          clearTimeout(timer);
          finish();
        };
      } catch {
        clearTimeout(timer);
        finish();
      }
    });
  }

  function getFrameDeps() {
    if (!_frameEl || !_frameEl.contentWindow) return null;
    const studio = _frameEl.contentWindow.rhwpStudio;
    return studio && studio.plugins && studio.plugins.deps ? studio.plugins.deps : null;
  }

  function syncTheme(themeName) {
    const mode = themeName === "dark" ? "dark" : themeName === "light" ? "light" : getParentThemeName();
    writeRhwpThemeSettings(mode);
    if (!_frameEl || !_frameEl.contentWindow) return;
    try {
      const win = _frameEl.contentWindow;
      const doc = win.document;
      if (!doc) return;

      const deps = getFrameDeps();
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      if (ih && ih.dispatcher && typeof ih.dispatcher.dispatch === "function") {
        try {
          ih.dispatcher.dispatch(mode === "dark" ? "view:theme-dark" : "view:theme-light");
          ih.dispatcher.dispatch("view:skin-flat");
        } catch {}
      } else {
        const themeCmd = doc.querySelector(`[data-cmd="view:theme-${mode}"]`);
        if (themeCmd) themeCmd.click();
        const skinCmd = doc.querySelector('[data-cmd="view:skin-flat"]');
        if (skinCmd) skinCmd.click();
      }
      if (doc.documentElement) {
        doc.documentElement.dataset.themeMode = mode;
        doc.documentElement.dataset.themeEffective = mode;
        doc.documentElement.dataset.themeSkin = "flat";
        doc.documentElement.style.colorScheme = `only ${mode}`;
      }
    } catch {}
  }

  function applyDefaultHangulFont(deps) {
    try {
      if (!deps || !deps.wasm || !deps.wasm.doc) return;
      const wasm = deps.wasm;
      const DEFAULT_FONT = "함초롱바탕";
      const fid = typeof wasm.findOrCreateFontId === "function" ? wasm.findOrCreateFontId(DEFAULT_FONT) : -1;
      if (fid !== undefined && fid !== null && fid >= 0 && typeof wasm.updateStyleShapes === "function") {
        const charMods = {
          fontId: fid,
          fontSize: 1000,
          fontFamilies: [
            DEFAULT_FONT,
            DEFAULT_FONT,
            DEFAULT_FONT,
            DEFAULT_FONT,
            DEFAULT_FONT,
            DEFAULT_FONT,
            DEFAULT_FONT,
          ],
        };
        try {
          wasm.updateStyleShapes(0, JSON.stringify(charMods), "{}");
        } catch {}
      }
      if (deps.eventBus && typeof wasm.getCharPropertiesAt === "function") {
        try {
          deps.eventBus.emit("cursor-format-changed", wasm.getCharPropertiesAt(0, 0, 0));
        } catch {}
      }
      if (_frameEl && _frameEl.contentDocument) {
        const fontSelect = _frameEl.contentDocument.getElementById("font-name");
        if (fontSelect) {
          let opt = fontSelect.querySelector(`option[value="${DEFAULT_FONT}"]`);
          if (!opt) {
            opt = _frameEl.contentDocument.createElement("option");
            opt.value = DEFAULT_FONT;
            opt.textContent = DEFAULT_FONT;
            fontSelect.insertBefore(opt, fontSelect.firstChild);
          }
          fontSelect.value = DEFAULT_FONT;
        }
        const sizeInput = _frameEl.contentDocument.getElementById("font-size");
        if (sizeInput) sizeInput.value = "10.0";
      }
    } catch {}
  }

  function resetZoomTo100(deps) {
    try {
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      const vm = ih && ih.viewportManager;
      if (vm && typeof vm.setZoom === "function") {
        vm.setZoom(1.0);
        return;
      }
      if (_frameEl && _frameEl.contentDocument) {
        const z = _frameEl.contentDocument.querySelector('[data-cmd="view:zoom-100"]');
        if (z) z.click();
      }
    } catch {}
  }

  function extractPictureDataFromRef(deps, ref) {
    if (!deps || !deps.wasm || !ref) return null;
    const wasm = deps.wasm;
    if (typeof wasm.getControlImageData !== "function") return null;
    const cellPath =
      Array.isArray(ref.cellPath) && ref.cellPath.length > 0 ? JSON.stringify(ref.cellPath) : "";
    try {
      const raw = wasm.getControlImageData(ref.sec, ref.ppi, ref.ci, cellPath);
      if (!raw || !raw.length) return null;
      const bytes = raw instanceof Uint8Array ? raw : new Uint8Array(raw);
      let mime = "image/png";
      try {
        if (typeof wasm.getControlImageMime === "function") {
          mime = wasm.getControlImageMime(ref.sec, ref.ppi, ref.ci, cellPath) || "image/png";
        }
      } catch {}
      const b64 = uint8ArrayToBase64(bytes);
      return {
        bytes,
        mime,
        cellPath,
        dataUrl: `data:${mime};base64,${b64}`,
      };
    } catch (err) {
      console.warn("[ZenHwpxEditor] extractPictureDataFromRef failed:", err);
      return null;
    }
  }

  function convertDataUrlToPngBase64(dataUrl) {
    return new Promise((resolve, reject) => {
      if (!dataUrl || typeof dataUrl !== "string") {
        reject(new Error("이미지 데이터가 없습니다."));
        return;
      }
      if (dataUrl.startsWith("data:image/png;base64,")) {
        resolve(dataUrl.slice("data:image/png;base64,".length));
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width || 1;
          canvas.height = img.naturalHeight || img.height || 1;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          const pngUrl = canvas.toDataURL("image/png");
          resolve(pngUrl.split(",")[1] || "");
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("PNG 변환에 실패했습니다."));
      img.src = dataUrl;
    });
  }

  function zoomSelectedHwpxPicture() {
    const deps = getFrameDeps();
    const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
    const ref = ih && ih.cursor && typeof ih.cursor.getSelectedPictureRef === "function" ? ih.cursor.getSelectedPictureRef() : null;
    if (!ref) return false;
    const info = extractPictureDataFromRef(deps, ref);
    if (!info || !info.dataUrl) {
      if (typeof showToast === "function") showToast("선택된 그림 데이터를 불러오지 못했습니다.");
      return false;
    }
    if (typeof window.openZenImageLightbox === "function") {
      window.openZenImageLightbox(info.dataUrl);
      return true;
    }
    return false;
  }

  async function editSelectedHwpxPictureInMyPdf() {
    if (!window.chrome || !window.chrome.webview) {
      if (typeof showToast === "function") showToast("데스크톱 MY 노트 앱에서만 지원됩니다.");
      return false;
    }
    const deps = getFrameDeps();
    const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
    const ref = ih && ih.cursor && typeof ih.cursor.getSelectedPictureRef === "function" ? ih.cursor.getSelectedPictureRef() : null;
    if (!ref || ref.type !== "image") {
      if (typeof showToast === "function") showToast("편집할 그림 개체를 먼저 선택해 주세요.");
      return false;
    }
    const info = extractPictureDataFromRef(deps, ref);
    if (!info || !info.dataUrl) {
      if (typeof showToast === "function") showToast("선택된 그림 데이터를 추출하지 못했습니다.");
      return false;
    }
    try {
      const pngBase64 = await convertDataUrlToPngBase64(info.dataUrl);
      const editId = `hwpx_edit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      _pendingHwpxMyPdfEdits.set(editId, {
        memoId: typeof currentMemoId !== "undefined" ? currentMemoId : null,
        sec: ref.sec,
        ppi: ref.ppi,
        ci: ref.ci,
        cellPath: info.cellPath || "",
      });
      window.chrome.webview.postMessage(
        JSON.stringify({
          type: "editImageInMyPdf",
          editId,
          dataBase64: pngBase64,
        })
      );
      if (typeof showToast === "function") showToast("MY PDF에서 그림을 여는 중...");
      return true;
    } catch (err) {
      console.error("[ZenHwpxEditor] editSelectedHwpxPictureInMyPdf failed:", err);
      if (typeof showToast === "function") showToast("그림을 MY PDF로 전달하지 못했습니다.");
      return false;
    }
  }

  function hasPendingMyPdfEdit(editId) {
    return Boolean(editId && _pendingHwpxMyPdfEdits.has(editId));
  }

  async function applyMyPdfEditedImage(data) {
    if (!data || !data.dataBase64 || !data.editId) return false;
    const meta = _pendingHwpxMyPdfEdits.get(data.editId);
    if (!meta) return false;

    const curDocType = typeof currentMemoDocType !== "undefined" ? currentMemoDocType : "quill";
    const curMemoId = typeof currentMemoId !== "undefined" ? currentMemoId : null;
    if (!_active || curDocType !== "hwpx" || (meta.memoId != null && meta.memoId !== curMemoId)) {
      if (typeof showToast === "function") {
        showToast("원본 한글 문서가 열려 있지 않아 편집 이미지를 반영할 수 없습니다. 원본 문서를 연 뒤 다시 [MY 노트에 반영]을 눌러 주세요.");
      }
      return false;
    }

    const deps = getFrameDeps();
    const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
    if (!deps || !deps.wasm || !deps.wasm.doc) return false;

    try {
      const mime = data.mimeType || "image/png";
      const dataUrl = `data:${mime};base64,${data.dataBase64}`;
      const pngBase64 = await convertDataUrlToPngBase64(dataUrl);
      const pngBytes = base64ToUint8Array(pngBase64);
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("반영할 이미지 크기를 확인하지 못했습니다."));
        im.src = `data:image/png;base64,${pngBase64}`;
      });

      const cellPathStr = meta.cellPath || "";
      if (ih && typeof ih.executeOperation === "function") {
        ih.executeOperation({
          kind: "snapshot",
          operationType: "assignPictureImage",
          operation: (n) => {
            n.assignPictureImage(
              meta.sec,
              meta.ppi,
              cellPathStr,
              meta.ci,
              pngBytes,
              img.naturalWidth || img.width || 100,
              img.naturalHeight || img.height || 100,
              "png"
            );
            return ih.cursor ? ih.cursor.getPosition() : undefined;
          },
        });
      } else if (typeof deps.wasm.assignPictureImage === "function") {
        deps.wasm.assignPictureImage(
          meta.sec,
          meta.ppi,
          cellPathStr,
          meta.ci,
          pngBytes,
          img.naturalWidth || img.width || 100,
          img.naturalHeight || img.height || 100,
          "png"
        );
      } else {
        throw new Error("한글 그림 교체 API를 사용할 수 없습니다.");
      }

      try {
        const eb = deps.eventBus || (ih && ih.eventBus);
        if (eb && typeof eb.emit === "function") {
          eb.emit("document-changed");
        }
      } catch {}

      _dirty = true;
      if (typeof forceSaveImmediate === "function") {
        try {
          forceSaveImmediate();
        } catch {}
      } else if (typeof triggerAutoSave === "function") {
        triggerAutoSave();
      }
      if (typeof showToast === "function") {
        showToast("MY PDF 편집 이미지가 한글 문서에 반영되었습니다.");
      }
      return true;
    } catch (err) {
      console.error("[ZenHwpxEditor] applyMyPdfEditedImage failed:", err);
      if (typeof showToast === "function") {
        showToast(`한글 문서 그림 반영 중 오류가 발생했습니다: ${err.message || err}`);
      }
      return false;
    }
  }

  function installPictureContextMenuExtension(deps) {
    try {
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      if (!ih || ih.__zenPicMenuPatched) return;
      ih.__zenPicMenuPatched = true;

      const reg = ih.contextMenu && ih.contextMenu.registry;
      if (reg && typeof reg.register === "function") {
        if (typeof reg.has !== "function" || !reg.has("zen:picture-edit-mypdf")) {
          reg.register({
            id: "zen:picture-edit-mypdf",
            label: "MY PDF에서 편집",
            canExecute: (ctx) => {
              const isDesktopApp = Boolean(typeof window !== "undefined" && window.chrome && window.chrome.webview);
              const ref = ih.cursor && typeof ih.cursor.getSelectedPictureRef === "function" ? ih.cursor.getSelectedPictureRef() : null;
              return Boolean(isDesktopApp && ref && ref.type === "image" && (!ctx || !ctx.isMultiPictureSelection));
            },
            execute: () => {
              editSelectedHwpxPictureInMyPdf();
            },
          });
        }
        if (typeof reg.has !== "function" || !reg.has("zen:picture-zoom")) {
          reg.register({
            id: "zen:picture-zoom",
            label: "확대 보기",
            canExecute: () => {
              const ref = ih.cursor && typeof ih.cursor.getSelectedPictureRef === "function" ? ih.cursor.getSelectedPictureRef() : null;
              return Boolean(ref && ref.type === "image");
            },
            execute: () => {
              zoomSelectedHwpxPicture();
            },
          });
        }
      }

      if (typeof ih.getPictureObjectContextMenuItems === "function") {
        const origGetItems = ih.getPictureObjectContextMenuItems.bind(ih);
        ih.getPictureObjectContextMenuItems = function () {
          const items = origGetItems() || [];
          const ref = ih.cursor && typeof ih.cursor.getSelectedPictureRef === "function" ? ih.cursor.getSelectedPictureRef() : null;
          const isMulti = ih.cursor && typeof ih.cursor.isMultiPictureSelection === "function" ? ih.cursor.isMultiPictureSelection() : false;
          if (!isMulti && ref && ref.type === "image") {
            const prefix = [];
            if (typeof window !== "undefined" && window.chrome && window.chrome.webview) {
              prefix.push({ type: "command", commandId: "zen:picture-edit-mypdf", label: "MY PDF에서 편집" });
            }
            if (typeof window !== "undefined" && typeof window.openZenImageLightbox === "function") {
              prefix.push({ type: "command", commandId: "zen:picture-zoom", label: "확대 보기" });
            }
            if (prefix.length > 0) {
              prefix.push({ type: "separator" });
              return [...prefix, ...items];
            }
          }
          return items;
        };
      }

      // 그림을 미리 좌클릭 선택하지 않고 곧장 우클릭해도 즉시 선택 후 그림 전용 메뉴를 띄운다.
      if (ih.container && typeof ih.findPictureAtClick === "function" && !ih.__zenPicContextCaptureAttached) {
        ih.__zenPicContextCaptureAttached = true;
        ih.container.addEventListener(
          "contextmenu",
          (e) => {
            try {
              if (!ih.active || !ih.cursor || !ih.viewportManager || !ih.virtualScroll) return;
              if (typeof ih.cursor.isInPictureObjectSelection === "function" && ih.cursor.isInPictureObjectSelection()) {
                return;
              }
              const sc = ih.container.querySelector("#scroll-content");
              if (!sc) return;
              const zoom = ih.viewportManager.getZoom();
              const rect = sc.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              const pageIdx = ih.virtualScroll.getPageAtPoint(x, y);
              if (typeof pageIdx !== "number" || pageIdx < 0) return;
              const pageTop = ih.virtualScroll.getPageOffset(pageIdx);
              const pageLeft = ih.virtualScroll.getPageLeftResolved(pageIdx, sc.clientWidth);
              const pageX = (x - pageLeft) / zoom;
              const pageY = (y - pageTop) / zoom;
              const s = ih.findPictureAtClick(pageIdx, pageX, pageY);
              if (s && s.type === "image" && typeof ih.cursor.enterPictureObjectSelectionDirect === "function") {
                ih.cursor.clearSelection && ih.cursor.clearSelection();
                ih.cursor.enterPictureObjectSelectionDirect(
                  s.sec,
                  s.ppi,
                  s.ci,
                  s.type,
                  s.cellIdx,
                  s.cellParaIdx,
                  s.headerFooter,
                  s.outerTableControlIdx,
                  s.cellPath,
                  undefined,
                  s.missing
                );
                ih.active = true;
                ih.caret && ih.caret.hide && ih.caret.hide();
                ih.selectionRenderer && ih.selectionRenderer.clear && ih.selectionRenderer.clear();
                ih.renderPictureObjectSelection && ih.renderPictureObjectSelection();
                deps.eventBus && deps.eventBus.emit && deps.eventBus.emit("picture-object-selection-changed", true);
              }
            } catch {}
          },
          true
        );
      }
    } catch (err) {
      console.warn("[ZenHwpxEditor] installPictureContextMenuExtension warning:", err);
    }
  }

  function markDocChanged() {
    if (_isLoadingDoc || !_active) return;
    _dirty = true;
    if (typeof triggerAutoSave === "function") {
      triggerAutoSave();
    }
  }

  function loadRecentTextColors() {
    try {
      const raw = localStorage.getItem(RHWP_TEXT_COLOR_RECENT_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr)
        ? arr.filter((c) => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)).slice(0, 6)
        : [];
    } catch {
      return [];
    }
  }

  function recordRecentTextColor(hex) {
    const clean = String(hex || "").trim().toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(clean)) return;
    try {
      const prev = loadRecentTextColors().filter((c) => c.toLowerCase() !== clean);
      prev.unshift(clean);
      localStorage.setItem(RHWP_TEXT_COLOR_RECENT_KEY, JSON.stringify(prev.slice(0, 6)));
    } catch {}
  }

  function installTextColorPaletteExtension(deps) {
    try {
      const win = _frameEl && _frameEl.contentWindow;
      const doc = _frameEl && _frameEl.contentDocument;
      if (!win || !doc || !deps) return;

      const btn = doc.getElementById("btn-text-color");
      const picker = doc.getElementById("text-color-picker");
      const colorBar = doc.getElementById("color-bar");
      const wrap = btn ? btn.closest(".sb-color-wrap") || btn.parentElement : null;
      if (!btn || !picker || !wrap || btn._zenColorPaletteInstalled) return;
      btn._zenColorPaletteInstalled = true;

      if (!doc.getElementById("zen-rhwp-text-color-style")) {
        const st = doc.createElement("style");
        st.id = "zen-rhwp-text-color-style";
        st.textContent = `
          .zen-rhwp-color-palette {
            position: absolute;
            top: calc(100% + 2px);
            left: 0;
            z-index: 320;
            min-width: 174px;
            padding: 8px;
            border-radius: 10px;
            background: var(--color-surface-raised, #ffffff);
            color: var(--color-text, #111827);
            border: 1px solid var(--ui-border-strong, #cbd5e1);
            box-shadow: var(--shadow-light, 0 8px 24px rgba(15, 23, 42, 0.18));
            display: none;
            user-select: none;
          }
          .zen-rhwp-color-palette.is-open { display: block; }
          .zen-rhwp-color-section-label {
            font-size: 10.5px;
            font-weight: 600;
            opacity: 0.7;
            margin: 0 0 5px 1px;
          }
          .zen-rhwp-color-grid {
            display: grid;
            grid-template-columns: repeat(6, 22px);
            gap: 5px;
            margin-bottom: 7px;
          }
          .zen-rhwp-color-swatch {
            width: 22px;
            height: 22px;
            padding: 0;
            border-radius: 5px;
            border: 1px solid rgba(128, 128, 128, 0.35);
            cursor: pointer;
            transition: transform 0.1s ease;
          }
          .zen-rhwp-color-swatch:hover {
            transform: scale(1.12);
            border-color: var(--color-accent, #2b82c9);
          }
          .zen-rhwp-color-actions {
            display: flex;
            gap: 5px;
            padding-top: 6px;
            border-top: 1px solid var(--ui-border-light, #e2e8f0);
          }
          .zen-rhwp-color-act-btn {
            flex: 1;
            padding: 4px 6px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 500;
            border: 1px solid var(--ui-border-strong, #cbd5e1);
            background: var(--color-surface, #f8fafc);
            color: var(--color-text, #111827);
            cursor: pointer;
            white-space: nowrap;
          }
          .zen-rhwp-color-act-btn:hover {
            border-color: var(--color-accent, #2b82c9);
          }
        `;
        (doc.head || doc.documentElement).appendChild(st);
      }

      let palette = doc.getElementById("zen-rhwp-text-color-palette");
      if (!palette) {
        palette = doc.createElement("div");
        palette.id = "zen-rhwp-text-color-palette";
        palette.className = "zen-rhwp-color-palette";
        wrap.appendChild(palette);
      }

      const applyTextColor = (hex) => {
        const clean = String(hex || "#111827").trim();
        try {
          picker.value = clean;
        } catch {}
        if (colorBar) colorBar.style.background = clean;
        if (deps.eventBus && typeof deps.eventBus.emit === "function") {
          deps.eventBus.emit("format-char", { textColor: clean });
        }
        recordRecentTextColor(clean);
        palette.classList.remove("is-open");
        markDocChanged();
        try {
          const ih = deps.getInputHandler && deps.getInputHandler();
          if (ih && typeof ih.focusTextarea === "function") ih.focusTextarea();
        } catch {}
      };

      const renderPalette = () => {
        palette.innerHTML = "";

        const baseLabel = doc.createElement("div");
        baseLabel.className = "zen-rhwp-color-section-label";
        baseLabel.textContent = "글자 색상 (12색)";
        palette.appendChild(baseLabel);

        const grid = doc.createElement("div");
        grid.className = "zen-rhwp-color-grid";
        RHWP_TEXT_COLOR_PALETTE.forEach((hex) => {
          const sw = doc.createElement("button");
          sw.type = "button";
          sw.className = "zen-rhwp-color-swatch";
          sw.style.background = hex;
          sw.title = hex;
          sw.setAttribute("data-color", hex);
          sw.addEventListener("mousedown", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            applyTextColor(hex);
          });
          grid.appendChild(sw);
        });
        palette.appendChild(grid);

        const recents = loadRecentTextColors();
        if (recents.length > 0) {
          const recLabel = doc.createElement("div");
          recLabel.className = "zen-rhwp-color-section-label";
          recLabel.textContent = "최근 사용 색";
          palette.appendChild(recLabel);

          const recGrid = doc.createElement("div");
          recGrid.className = "zen-rhwp-color-grid";
          recents.forEach((hex) => {
            const sw = doc.createElement("button");
            sw.type = "button";
            sw.className = "zen-rhwp-color-swatch";
            sw.style.background = hex;
            sw.title = hex;
            sw.setAttribute("data-recent-color", hex);
            sw.addEventListener("mousedown", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              applyTextColor(hex);
            });
            recGrid.appendChild(sw);
          });
          palette.appendChild(recGrid);
        }

        const actions = doc.createElement("div");
        actions.className = "zen-rhwp-color-actions";

        const defaultBtn = doc.createElement("button");
        defaultBtn.type = "button";
        defaultBtn.className = "zen-rhwp-color-act-btn";
        defaultBtn.textContent = "기본 검정";
        defaultBtn.addEventListener("mousedown", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          applyTextColor("#000000");
        });

        const customBtn = doc.createElement("button");
        customBtn.type = "button";
        customBtn.className = "zen-rhwp-color-act-btn";
        customBtn.textContent = "다른 색...";
        customBtn.addEventListener("mousedown", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          palette.classList.remove("is-open");
          picker.click();
        });

        actions.appendChild(defaultBtn);
        actions.appendChild(customBtn);
        palette.appendChild(actions);
      };

      btn.addEventListener(
        "mousedown",
        (ev) => {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          ev.stopPropagation();
          const willOpen = !palette.classList.contains("is-open");
          if (willOpen) {
            renderPalette();
            palette.classList.add("is-open");
          } else {
            palette.classList.remove("is-open");
          }
        },
        true
      );

      picker.addEventListener("change", () => {
        if (picker.value) {
          recordRecentTextColor(picker.value);
          markDocChanged();
        }
        palette.classList.remove("is-open");
      });

      doc.addEventListener(
        "mousedown",
        (ev) => {
          if (palette.classList.contains("is-open") && !wrap.contains(ev.target)) {
            palette.classList.remove("is-open");
          }
        },
        true
      );
      doc.addEventListener(
        "keydown",
        (ev) => {
          if (ev.key === "Escape" && palette.classList.contains("is-open")) {
            palette.classList.remove("is-open");
          }
        },
        true
      );
    } catch (err) {
      console.warn("[ZenHwpxEditor] installTextColorPaletteExtension warning:", err);
    }
  }

  function extractPartialCellSelectionText(deps, ctx, range) {
    try {
      if (!deps || !deps.wasm || typeof deps.wasm.exportControlHtml !== "function" || !ctx || !range) {
        return "";
      }
      const ctrlHtml = deps.wasm.exportControlHtml(ctx.sec, ctx.ppi, ctx.ci, "") || "";
      if (!ctrlHtml) return "";
      const parser = new DOMParser();
      const hdoc = parser.parseFromString(ctrlHtml, "text/html");
      const rows = Array.from(hdoc.querySelectorAll("tr"));
      if (rows.length === 0) return "";
      const outLines = [];
      for (let r = range.startRow; r <= Math.min(range.endRow, rows.length - 1); r++) {
        const cells = Array.from(rows[r].querySelectorAll("td, th"));
        const rowVals = [];
        for (let c = range.startCol; c <= Math.min(range.endCol, cells.length - 1); c++) {
          rowVals.push((cells[c].textContent || "").replace(/\s+/g, " ").trim());
        }
        outLines.push(rowVals.join("\t"));
      }
      return outLines.join("\n");
    } catch {
      return "";
    }
  }

  function attachFrameHooks() {
    if (_hooksAttached || !_frameEl || !_frameEl.contentWindow) return;
    const win = _frameEl.contentWindow;
    const doc = win.document;
    const deps = getFrameDeps();
    if (!doc || !deps) return;

    _hooksAttached = true;
    installPictureContextMenuExtension(deps);
    installTextColorPaletteExtension(deps);

    try {
      const eb = deps.eventBus || (deps.getInputHandler && deps.getInputHandler()?.eventBus);
      if (eb && typeof eb.on === "function") {
        eb.on("document-changed", markDocChanged);
        eb.on("document-dirty-changed", markDocChanged);
        eb.on("document-mutated", markDocChanged);
        eb.on("table-object-selection-changed", (selected) => {
          if (!selected) return;
          const runRender = () => {
            try {
              const ih = deps.getInputHandler && deps.getInputHandler();
              if (ih && typeof ih.renderTableObjectSelection === "function") {
                ih.renderTableObjectSelection();
              }
            } catch {}
          };
          runRender();
          requestAnimationFrame(runRender);
        });
      }
    } catch {}

    try {
      const arrowKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]);
      let pendingImeArrowCode = "";
      let pendingImeArrowAt = 0;
      let lastConsumedImeArrowCode = "";
      let lastConsumedImeArrowAt = 0;

      win.addEventListener("input", markDocChanged, true);
      win.addEventListener(
        "compositionend",
        () => {
          try {
            const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
            const imeCode =
              (ih && ih._pendingNavAfterIME && ih._pendingNavAfterIME.code) ||
              (pendingImeArrowCode && performance.now() - pendingImeArrowAt < 250 ? pendingImeArrowCode : "");
            if (arrowKeys.has(imeCode)) {
              lastConsumedImeArrowCode = imeCode;
              lastConsumedImeArrowAt = performance.now();
            }
          } catch {}
          pendingImeArrowCode = "";
          markDocChanged();
        },
        true
      );
      win.addEventListener("paste", markDocChanged, true);
      win.addEventListener("cut", markDocChanged, true);

      win.addEventListener(
        "keydown",
        (e) => {
          const isCtrl = e.ctrlKey || e.metaKey;
          // Windows WebView2 한글 IME 조합 중 방향키 2회 이동(compositionend + 후속 keydown) 방지
          if (arrowKeys.has(e.code)) {
            if (e.isComposing || e.keyCode === 229) {
              pendingImeArrowCode = e.code;
              pendingImeArrowAt = performance.now();
            } else if (
              !e.repeat &&
              lastConsumedImeArrowCode === e.code &&
              performance.now() - lastConsumedImeArrowAt < 120
            ) {
              lastConsumedImeArrowCode = "";
              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();
              return;
            }
          }

          // [V1.14.7] Ctrl+F10 -> 문자표 열기 (정품 한글 단축키 연동)
          if (isCtrl && !e.altKey && !e.shiftKey && (e.code === "F10" || e.key === "F10")) {
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            try {
              const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
              if (ih && ih.dispatcher && typeof ih.dispatcher.dispatch === "function") {
                ih.dispatcher.dispatch("insert:symbols");
              }
            } catch {}
            return;
          }

          // [V1.14.7] 한글 자판(IME) 상태 포함 Ctrl+C / Ctrl+X 표 선택 및 셀 블록 복사 보강
          if (isCtrl && !e.altKey && !e.shiftKey && (e.code === "KeyC" || e.code === "KeyX")) {
            try {
              const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
              if (ih && typeof ih.isInTableObjectSelection === "function" && ih.isInTableObjectSelection()) {
                e.preventDefault();
                e.stopImmediatePropagation();
                e.stopPropagation();
                if (ih.dispatcher && typeof ih.dispatcher.dispatch === "function") {
                  ih.dispatcher.dispatch(e.code === "KeyC" ? "edit:copy" : "edit:cut");
                }
                return;
              }
              if (
                e.code === "KeyC" &&
                ih &&
                ih.cursor &&
                typeof ih.cursor.isInCellSelectionMode === "function" &&
                ih.cursor.isInCellSelectionMode()
              ) {
                const ctx = typeof ih.getCellTableContext === "function" ? ih.getCellTableContext() : null;
                const range = typeof ih.getSelectedCellRange === "function" ? ih.getSelectedCellRange() : null;
                const dims =
                  ctx && deps.wasm && typeof deps.wasm.getTableDimensions === "function"
                    ? deps.wasm.getTableDimensions(ctx.sec, ctx.ppi, ctx.ci)
                    : null;
                const totalRows = Number((ctx && ctx.rowCount) || (dims && (dims.rowCount ?? dims.rows)) || 0);
                const totalCols = Number((ctx && ctx.colCount) || (dims && (dims.colCount ?? dims.cols)) || 0);
                const isFullTableSelected = Boolean(
                  range &&
                    totalRows > 0 &&
                    totalCols > 0 &&
                    range.startRow === 0 &&
                    range.startCol === 0 &&
                    range.endRow >= totalRows - 1 &&
                    range.endCol >= totalCols - 1
                );
                if (isFullTableSelected) {
                  e.preventDefault();
                  e.stopImmediatePropagation();
                  e.stopPropagation();
                  ih.cursor.exitCellSelectionMode();
                  if (ih.cellSelectionRenderer && typeof ih.cellSelectionRenderer.clear === "function") {
                    ih.cellSelectionRenderer.clear();
                  }
                  ih.cursor.enterTableObjectSelectionDirect(ctx.sec, ctx.ppi, ctx.ci);
                  if (typeof ih.renderTableObjectSelection === "function") ih.renderTableObjectSelection();
                  if (deps.eventBus && typeof deps.eventBus.emit === "function") {
                    deps.eventBus.emit("table-object-selection-changed", true);
                  }
                  if (typeof ih.performCopy === "function") ih.performCopy();
                  return;
                }
                const partialText = extractPartialCellSelectionText(deps, ctx, range);
                if (partialText) {
                  e.preventDefault();
                  e.stopImmediatePropagation();
                  e.stopPropagation();
                  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                    navigator.clipboard.writeText(partialText).catch(() => {});
                  }
                  if (typeof showToast === "function") {
                    showToast("선택한 셀의 텍스트를 복사했습니다.");
                  }
                  return;
                }
              }
            } catch {}
          }

          // 한글 IME 상태에서도 Ctrl+S 가로채기 -> 앱 내부 즉시 저장 (브라우저 다운로드 창 차단)
          if (
            (isCtrl || e.altKey) &&
            !e.shiftKey &&
            (e.code === "KeyS" || e.key === "s" || e.key === "S" || e.key === "ㄴ" || e.keyCode === 83)
          ) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.ZenTemplates !== "undefined" && window.ZenTemplates.isEditingTemplate()) {
              window.ZenTemplates.saveActiveTemplateEdit();
              return;
            }
            const curId = typeof currentMemoId !== "undefined" ? currentMemoId : null;
            const titleEl = document.getElementById("memo-title-input");
            const hasRawTitle = Boolean(titleEl && titleEl.value.trim());
            if (!curId && !hasRawTitle && !hasMeaningfulContent()) {
              if (typeof showToast === "function") {
                showToast("저장할 내용이 없습니다.");
              }
              return;
            }
            if (typeof forceSaveImmediate === "function") {
              _dirty = true;
              forceSaveImmediate();
            }
            const now = Date.now();
            if (now - _lastSaveToastAt > 1200 && typeof showToast === "function") {
              _lastSaveToastAt = now;
              showToast("한글 문서를 저장했습니다.");
            }
            return;
          }

          if (!isCtrl && !e.altKey && (e.key === "Backspace" || e.key === "Delete" || e.key === "Enter")) {
            markDocChanged();
          }
        },
        true
      );
    } catch {}
  }

  function setLoadingVisible(visible, labelText) {
    const el = document.getElementById("zen-hwpx-loading");
    if (!el) return;
    if (labelText) {
      const lbl = el.querySelector(".zen-hwpx-loading-title");
      if (lbl) lbl.textContent = labelText;
    }
    el.style.display = visible ? "flex" : "none";
  }

  function cleanupBrokenFrame() {
    _engineReady = false;
    _hooksAttached = false;
    if (_frameEl) {
      try {
        _frameEl.remove();
      } catch {}
      _frameEl = null;
    }
  }

  function bootEngineAttempt(srcUrl, timeoutMs) {
    return new Promise((resolve, reject) => {
      const stage = document.getElementById("zen-hwpx-stage");
      const needBgMeasure = stage && getComputedStyle(stage).display === "none";
      if (needBgMeasure) {
        stage.classList.add("is-hwpx-bg-measuring");
      }

      const mount = document.getElementById("zen-hwpx-frame-mount");
      if (!mount) {
        if (needBgMeasure && stage) stage.classList.remove("is-hwpx-bg-measuring");
        reject(new Error("한글 편집기 마운트 영역을 찾을 수 없습니다."));
        return;
      }

      writeRhwpThemeSettings(getParentThemeName());
      if (!needBgMeasure) {
        setLoadingVisible(true, "한글 문서 편집기를 준비하고 있습니다...");
      }

      if (!_frameEl) {
        _frameEl = document.createElement("iframe");
        _frameEl.id = "zen-hwpx-frame";
        _frameEl.className = "zen-hwpx-frame";
        _frameEl.setAttribute("title", "한글 문서 편집기");
        _frameEl.src = srcUrl;
        mount.innerHTML = "";
        mount.appendChild(_frameEl);
      }

      const startedAt = Date.now();
      let settled = false;

      const finishErr = (msg) => {
        if (settled) return;
        settled = true;
        clearInterval(checkTimer);
        cleanupBrokenFrame();
        setLoadingVisible(false);
        if (needBgMeasure && stage) stage.classList.remove("is-hwpx-bg-measuring");
        reject(new Error(msg));
      };

      _frameEl.addEventListener("error", () => finishErr("한글 편집기 프레임을 불러오지 못했습니다."), { once: true });

      const checkTimer = setInterval(() => {
        if (settled) return;
        try {
          const deps = getFrameDeps();
          const wasm = deps && deps.wasm;
          const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
          if (
            deps &&
            typeof deps.loadDocument === "function" &&
            wasm &&
            wasm.initialized === true &&
            ih &&
            typeof wasm.findOrCreateFontId === "function"
          ) {
            settled = true;
            clearInterval(checkTimer);
            _engineReady = true;
            syncTheme(getParentThemeName());
            attachFrameHooks();
            applyDefaultHangulFont(deps);
            resetZoomTo100(deps);
            setLoadingVisible(false);
            if (needBgMeasure && stage) stage.classList.remove("is-hwpx-bg-measuring");
            resolve(deps);
            return;
          }
        } catch {}

        if (Date.now() - startedAt > timeoutMs) {
          finishErr("한글 문서 엔진 초기화 시간이 초과되었습니다.");
        }
      }, 50);
    });
  }

  async function ensureEngineReady() {
    if (_engineReady && getFrameDeps()?.wasm?.initialized) {
      return getFrameDeps();
    }
    if (_enginePromise) {
      return await _enginePromise;
    }

    _enginePromise = (async () => {
      await clearRhwpAutosaveDbOnce();
      try {
        return await bootEngineAttempt(RHWP_FRAME_SRC, 30000);
      } catch (firstErr) {
        console.warn("[ZenHwpxEditor] 1차 초기화 실패, 프레임 재생성 후 재시도:", firstErr);
        cleanupBrokenFrame();
        await new Promise((r) => setTimeout(r, 150));
        return await bootEngineAttempt(`${RHWP_FRAME_SRC}&retry=1`, 30000);
      }
    })();

    try {
      return await _enginePromise;
    } catch (err) {
      _enginePromise = null;
      cleanupBrokenFrame();
      throw err;
    }
  }

  async function ensureBlankDocumentCreated(deps) {
    if (!deps) return;
    if (typeof deps.createBlankDocument === "function") {
      try {
        await deps.createBlankDocument();
      } catch {}
    }
    const deadline = Date.now() + 2000;
    while (!(deps.wasm && deps.wasm.doc) && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 30));
    }
    if (!(deps.wasm && deps.wasm.doc) && deps.wasm && typeof deps.wasm.createNewDocument === "function") {
      try {
        deps.wasm.createNewDocument();
      } catch {}
    }
  }

  function syncModeUI(isHwpx) {
    const colCenter = document.querySelector(".col-center");
    if (colCenter) {
      colCenter.classList.toggle("is-hwpx-mode", !!isHwpx);
    }
    const titleInput = document.getElementById("memo-title-input");
    if (titleInput) {
      titleInput.placeholder = isHwpx ? "제목 없는 한글 문서" : "제목 없는 노트";
    }
    if (typeof syncRightPaneForDocType === "function") {
      syncRightPaneForDocType(isHwpx ? "hwpx" : "quill");
    }
  }

  function renderMobileReadView(memoRecord, decryptedContent, decryptedPlainText) {
    const stage = document.getElementById("zen-hwpx-stage");
    const mobileView = document.getElementById("zen-hwpx-mobile-view");
    if (stage) stage.style.display = "none";
    if (!mobileView) return;

    mobileView.style.display = "flex";
    _mobileCurrentBytes = decryptedContent ? base64ToUint8Array(decryptedContent) : null;
    _mobileCurrentTitle = (memoRecord && memoRecord.title) || "제목 없는 한글 문서";

    const previewEl = document.getElementById("zen-hwpx-mobile-preview");
    if (previewEl) {
      const txt = String(decryptedPlainText || "").trim();
      previewEl.textContent = txt || "(추출된 본문 텍스트가 없습니다. PC에서 편집하거나 파일을 내려받아 확인하세요.)";
    }
    const dlBtn = document.getElementById("zen-hwpx-mobile-download-btn");
    if (dlBtn) {
      dlBtn.disabled = !(_mobileCurrentBytes && _mobileCurrentBytes.byteLength > 0);
    }
  }

  async function enterHwpxMode(memoRecord, decryptedContent, decryptedPlainText) {
    _active = true;
    _dirty = false;
    _isLoadingDoc = true;
    if (typeof currentMemoDocType !== "undefined") {
      currentMemoDocType = "hwpx";
    }
    if (typeof window !== "undefined") {
      window.currentMemoDocType = "hwpx";
    }
    syncModeUI(true);

    if (!isHwpxEditorSupportedOnDevice()) {
      renderMobileReadView(memoRecord, decryptedContent, decryptedPlainText);
      _isLoadingDoc = false;
      return;
    }

    const mobileView = document.getElementById("zen-hwpx-mobile-view");
    if (mobileView) mobileView.style.display = "none";
    const stage = document.getElementById("zen-hwpx-stage");
    if (stage) stage.style.display = "flex";

    try {
      const deps = await ensureEngineReady();
      const rawBytes = decryptedContent ? base64ToUint8Array(decryptedContent) : new Uint8Array(0);
      const safeName =
        ((memoRecord && memoRecord.title) || "문서").replace(/[\\/:*?"<>|]+/g, "_").trim() || "문서";

      if (rawBytes && rawBytes.byteLength > 0) {
        _blankInitialParaLen = 0;
        await deps.loadDocument(rawBytes, `${safeName}.hwpx`);
        // [V1.13.3] 재로딩 없이 문단 레이아웃 캐시만 강제 재계산해 그림-표 겹침을 방지하고 즉시 리페인트
        const touched = repairAndRelayoutPictureParagraphs(deps, true);
        if (touched > 0) {
          try {
            const eb = deps.eventBus || (deps.getInputHandler && deps.getInputHandler()?.eventBus);
            if (eb && typeof eb.emit === "function") {
              eb.emit("document-changed");
            }
          } catch {}
        }
      } else {
        await ensureBlankDocumentCreated(deps);
        applyDefaultHangulFont(deps);
        _blankInitialParaLen =
          deps.wasm && typeof deps.wasm.getParagraphLength === "function"
            ? Number(deps.wasm.getParagraphLength(0, 0) || 0)
            : 0;
      }

      syncTheme(getParentThemeName());
      attachFrameHooks();
      setTimeout(() => resetZoomTo100(deps), 80);
    } catch (err) {
      console.error("[ZenHwpxEditor] 문서 열기 실패:", err);
      if (typeof showToast === "function") {
        showToast("한글 문서를 여는 중 오류가 발생했습니다.");
      }
    } finally {
      setTimeout(() => {
        _isLoadingDoc = false;
        _dirty = false;
        if (typeof pendingSave !== "undefined" && pendingSave && typeof executeSave === "function") {
          pendingSave = false;
          executeSave();
        }
      }, 220);
    }
  }

  function exitHwpxMode() {
    _active = false;
    _dirty = false;
    _isLoadingDoc = false;
    _mobileCurrentBytes = null;
    if (typeof currentMemoDocType !== "undefined") {
      currentMemoDocType = "quill";
    }
    if (typeof window !== "undefined") {
      window.currentMemoDocType = "quill";
    }
    const stage = document.getElementById("zen-hwpx-stage");
    if (stage) stage.style.display = "none";
    const mobileView = document.getElementById("zen-hwpx-mobile-view");
    if (mobileView) mobileView.style.display = "none";
    syncModeUI(false);
  }

  function extractPlainTextFromWasmDoc(doc) {
    if (!doc || typeof doc.getTextFileText !== "function") return "";
    try {
      const raw = doc.getTextFileText();
      if (!raw) return "";
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === "string") return parsed;
      } catch {}
      return String(raw);
    } catch {
      return "";
    }
  }

  function hasMeaningfulContent() {
    if (!_active || _isLoadingDoc) return false;
    try {
      const deps = getFrameDeps();
      const wasm = deps && deps.wasm;
      const doc = wasm && wasm.doc;
      if (!doc) return false;

      const text = extractPlainTextFromWasmDoc(doc).replace(/[\s\u200B\uFEFF\u00A0]+/g, "");
      if (text !== "") return true;

      const secCount = typeof wasm.getSectionCount === "function" ? Math.max(1, wasm.getSectionCount()) : 1;
      if (secCount > 1) return true;

      for (let s = 0; s < secCount; s++) {
        const paraCount =
          typeof wasm.getParagraphCount === "function"
            ? wasm.getParagraphCount(s)
            : typeof doc.getParagraphCount === "function"
              ? doc.getParagraphCount(s)
              : 1;
        if (paraCount > 1) return true;
        for (let p = 0; p < paraCount; p++) {
          for (let ci = 0; ci < 16; ci++) {
            try {
              if (typeof wasm.getTableDimensions === "function" && wasm.getTableDimensions(s, p, ci)) {
                return true;
              }
            } catch {}
            try {
              if (typeof doc.getPictureProperties === "function" && doc.getPictureProperties(s, p, ci)) {
                return true;
              }
            } catch {}
          }
        }
      }

      if (typeof wasm.getParagraphLength === "function") {
        const curLen = Number(wasm.getParagraphLength(0, 0) || 0);
        if (curLen > _blankInitialParaLen) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function exportCurrentSnapshotSync() {
    if (!_active || _isLoadingDoc) return { ok: false, reason: "inactive" };
    if (!isHwpxEditorSupportedOnDevice()) {
      return { ok: false, reason: "mobile_readonly" };
    }
    try {
      const deps = getFrameDeps();
      const doc = deps && deps.wasm && deps.wasm.doc;
      if (!doc || typeof doc.exportHwpx !== "function") {
        return { ok: false, reason: "not_ready" };
      }
      const bytes = doc.exportHwpx();
      if (!bytes || !bytes.byteLength) {
        return { ok: false, reason: "empty_bytes" };
      }
      const plainText = extractPlainTextFromWasmDoc(doc);
      const b64 = uint8ArrayToBase64(bytes);
      return {
        ok: true,
        bytes,
        plainText,
        content: wrapHwpxPrefix(b64),
      };
    } catch (err) {
      console.warn("[ZenHwpxEditor] exportCurrentSnapshotSync error:", err);
      return { ok: false, reason: "error", error: err };
    }
  }

  function cleanFragmentHtml(raw) {
    if (!raw) return "";
    const match = String(raw).match(/<!--StartFragment-->([\s\S]*?)<!--EndFragment-->/i);
    const body = match ? match[1] : String(raw);
    return body
      .replace(/<!--StartFragment-->/gi, "")
      .replace(/<!--EndFragment-->/gi, "")
      .trim();
  }

  function exportCurrentHtml() {
    const deps = getFrameDeps();
    const wasm = deps && deps.wasm;
    if (!wasm || !wasm.doc) return "";
    try {
      if (typeof wasm.getSectionCount === "function" && typeof wasm.exportSelectionHtml === "function") {
        const secCount = Math.max(0, wasm.getSectionCount());
        const parts = [];
        for (let s = 0; s < secCount; s++) {
          const paraCount = wasm.getParagraphCount(s);
          for (let p = 0; p < paraCount; p++) {
            // exportSelectionHtml은 문단 글자만 내보내고 표 컨트롤은 빠뜨리므로,
            // 문단에 앵커된 표를 exportControlHtml로 따로 꺼내 해당 문단 앞에 붙인다.
            if (typeof wasm.exportControlHtml === "function" && typeof wasm.getTableDimensions === "function") {
              for (let ci = 0; ci < 12; ci++) {
                let isTable = false;
                try {
                  isTable = Boolean(wasm.getTableDimensions(s, p, ci));
                } catch {
                  isTable = false;
                }
                if (!isTable) continue;
                try {
                  const tFrag = cleanFragmentHtml(wasm.exportControlHtml(s, p, ci) || "");
                  if (tFrag) parts.push(tFrag);
                } catch {}
              }
            }
            const plen = wasm.getParagraphLength(s, p);
            const frag = cleanFragmentHtml(wasm.exportSelectionHtml(s, p, 0, p, plen) || "");
            if (frag) parts.push(frag);
          }
        }
        if (parts.length > 0) return parts.join("\n");
      }
    } catch (err) {
      console.warn("[ZenHwpxEditor] exportSelectionHtml fallback:", err);
    }
    const text = extractPlainTextFromWasmDoc(wasm.doc);
    if (!text) return "<p><br></p>";
    return text
      .split(/\r?\n/)
      .map((line) => {
        const esc = line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<p>${esc || "<br>"}</p>`;
      })
      .join("");
  }

  function getCurrentPlainText() {
    const deps = getFrameDeps();
    const doc = deps && deps.wasm && deps.wasm.doc;
    if (doc) return extractPlainTextFromWasmDoc(doc);
    const mobilePreview = document.getElementById("zen-hwpx-mobile-preview");
    return mobilePreview ? mobilePreview.textContent || "" : "";
  }

  function triggerPrint() {
    if (!_frameEl || !_frameEl.contentDocument) return false;
    try {
      const deps = getFrameDeps();
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      if (ih && ih.dispatcher && typeof ih.dispatcher.dispatch === "function") {
        ih.dispatcher.dispatch("file:print");
        return true;
      }
      const btn = _frameEl.contentDocument.querySelector('[data-cmd="file:print"]');
      if (btn) {
        btn.click();
        return true;
      }
    } catch {}
    return false;
  }

  async function insertImageFile(file) {
    if (!file || !_active) return false;
    try {
      const deps = await ensureEngineReady();
      const studio = _frameEl && _frameEl.contentWindow && _frameEl.contentWindow.rhwpStudio;
      const ext = (file.name || "image.png").split(".").pop().toLowerCase() || "png";
      if (studio && typeof studio.insertImageAtCursor === "function") {
        const ok = await studio.insertImageAtCursor(file, ext);
        if (ok) {
          markDocChanged();
          return true;
        }
      }
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      if (ih && ih.textarea) {
        ih.active = true;
        if (typeof ih.focusTextarea === "function") ih.focusTextarea();
        const dt = new DataTransfer();
        dt.items.add(file);
        const ev = new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true });
        ih.textarea.dispatchEvent(ev);
        markDocChanged();
        return true;
      }
    } catch (err) {
      console.warn("[ZenHwpxEditor] insertImageFile error:", err);
    }
    return false;
  }

  // --------------------------------------------------------------------------
  // DB 레코드 저장 공용 헬퍼 (암호화 + syncId + 사이드바 + 백그라운드 동기화)
  // --------------------------------------------------------------------------
  async function insertHwpxOrQuillRecord({ title, docType, content, plainText, parentId }) {
    if (typeof db === "undefined" || !db) {
      throw new Error("데이터베이스가 아직 준비되지 않았습니다.");
    }
    const targetParent =
      parentId !== null && parentId !== undefined
        ? parentId
        : typeof globalDesktopFolderId !== "undefined"
          ? globalDesktopFolderId
          : null;

    const isSecure =
      targetParent !== null && typeof checkIsUnderSecurity === "function"
        ? await checkIsUnderSecurity(targetParent)
        : false;

    if (isSecure && (typeof currentSecKey === "undefined" || !currentSecKey)) {
      throw new Error("보안 폴더 잠금을 먼저 해제한 후 다시 시도해 주세요.");
    }

    let finalContent = String(content || "");
    let finalPlainText = String(plainText || "");
    if (isSecure) {
      finalContent = await encryptData(finalContent, currentSecKey);
      finalPlainText = await encryptData(finalPlainText, currentSecKey);
    }

    const now = Date.now();
    const record = {
      title: String(title || "제목 없는 노트").trim() || "제목 없는 노트",
      docType: docType === "hwpx" ? "hwpx" : "quill",
      content: finalContent,
      plainText: finalPlainText,
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
      type: "file",
      syncId: typeof generateSyncId === "function" ? generateSyncId() : now.toString(36),
      parentId: targetParent,
    };

    const newId = await new Promise((resolve, reject) => {
      const tx = db.transaction(["memos"], "readwrite");
      const store = tx.objectStore("memos");
      let addedId = null;
      store.add(record).onsuccess = (ev) => {
        addedId = ev.target.result;
      };
      tx.oncomplete = () => resolve(addedId);
      tx.onerror = (ev) => reject(ev.target.error || new Error("DB 저장 실패"));
      tx.onabort = (ev) => reject(ev.target.error || new Error("DB 저장 중단"));
    });

    if (typeof loadMemoList === "function") loadMemoList(true);
    if (typeof updateUnsyncedCount === "function") updateUnsyncedCount();
    if (typeof triggerBackgroundSync === "function") triggerBackgroundSync();

    return { newId, isSecure };
  }

  async function buildBlankHwpxBytes() {
    if (_cachedBlankBytes && _cachedBlankBytes.byteLength > 0) {
      return _cachedBlankBytes;
    }
    const deps = await ensureEngineReady();
    await ensureBlankDocumentCreated(deps);
    applyDefaultHangulFont(deps);
    const bytes = deps.wasm && deps.wasm.doc && deps.wasm.doc.exportHwpx ? deps.wasm.doc.exportHwpx() : null;
    if (!bytes || !bytes.byteLength) {
      throw new Error("빈 한글 문서를 생성하지 못했습니다.");
    }
    _cachedBlankBytes = new Uint8Array(bytes);
    return _cachedBlankBytes;
  }

  async function createNewHwpxMemo(folderId = null) {
    if (!isHwpxEditorSupportedOnDevice()) {
      if (typeof showToast === "function") {
        showToast("모바일에서는 한글 문서 편집을 지원하지 않습니다.");
      }
      return null;
    }
    if (typeof window.ZenTemplates !== "undefined" && window.ZenTemplates.isEditingTemplate()) {
      window.ZenTemplates.cancelTemplateEdit(true);
    }
    if (typeof guardSecurityCrudAutoLock === "function") {
      guardSecurityCrudAutoLock(800);
    }
    if (typeof forceSaveImmediate === "function") forceSaveImmediate();

    const waitDeadline = Date.now() + 600;
    while (typeof isSaving !== "undefined" && isSaving && Date.now() < waitDeadline) {
      await new Promise((r) => setTimeout(r, 20));
    }

    const targetFolderId =
      folderId !== null && folderId !== undefined
        ? folderId
        : typeof globalDesktopFolderId !== "undefined"
          ? globalDesktopFolderId
          : null;

    try {
      let isSec = false;
      if (targetFolderId !== null && typeof checkIsUnderSecurity === "function") {
        isSec = !!(await checkIsUnderSecurity(targetFolderId));
        if (isSec && (typeof currentSecKey === "undefined" || !currentSecKey)) {
          if (typeof showToast === "function") showToast("보안 폴더 잠금을 먼저 해제해 주세요.");
          return null;
        }
      }

      if (typeof closeFileManager === "function") closeFileManager();

      const previousMemoId = typeof currentMemoId !== "undefined" ? currentMemoId : null;
      if (previousMemoId && typeof purgeMemoIfEmpty === "function") {
        purgeMemoIfEmpty(previousMemoId);
      }

      if (typeof targetNewMemoFolderId !== "undefined") targetNewMemoFolderId = targetFolderId;
      if (typeof isEditingSecureMemo !== "undefined") isEditingSecureMemo = isSec;
      if (typeof currentMemoId !== "undefined") currentMemoId = null;
      if (typeof selectedMemos !== "undefined" && selectedMemos && typeof selectedMemos.clear === "function") {
        selectedMemos.clear();
      }
      if (typeof lastSelectedId !== "undefined") lastSelectedId = null;

      const titleInput = document.getElementById("memo-title-input");
      if (titleInput) titleInput.value = "";
      document.title = "새 한글 문서";

      if (targetFolderId !== null && targetFolderId !== undefined) {
        if (typeof sidebarDriveCollapsed !== "undefined") sidebarDriveCollapsed = false;
        try {
          if (typeof SIDEBAR_DRIVE_COLLAPSED_KEY !== "undefined") {
            localStorage.setItem(SIDEBAR_DRIVE_COLLAPSED_KEY, "false");
          }
        } catch {}
        if (typeof window.expandSidebarFolderInMemory === "function") {
          window.expandSidebarFolderInMemory(targetFolderId);
        }
        if (typeof window.saveSidebarExpandedState === "function") {
          window.saveSidebarExpandedState();
        }
      }

      if (typeof checkAuthState === "function") checkAuthState();
      if (typeof loadMemoList === "function") loadMemoList(false);
      if (typeof updateLeftMenuCurrentFolderPath === "function") {
        updateLeftMenuCurrentFolderPath();
      }
      if (typeof closeAllPanelsMobile === "function") closeAllPanelsMobile();

      if (!_engineReady && typeof showToast === "function") {
        showToast("한글 문서 편집기를 준비하고 있습니다...");
      }

      // [V1.14.5] 빈 한글 문서는 화면에만 열고 제목·본문 입력 시점에 DB 저장
      await enterHwpxMode({ title: "" }, "", "");

      setTimeout(() => {
        if (typeof window.isAppScreenLocked === "function" && window.isAppScreenLocked()) return;
        const tInput = document.getElementById("memo-title-input");
        if (tInput && window.innerWidth > 768) {
          tInput.focus();
        }
      }, 120);
      return null;
    } catch (err) {
      console.error("[ZenHwpxEditor] createNewHwpxMemo failed:", err);
      if (typeof showToast === "function") {
        showToast(err.message || "새 한글 문서를 만들지 못했습니다.");
      }
      return null;
    }
  }

  function detectDrmSignature(bytes, fileName) {
    if (!bytes || bytes.byteLength < 8) return { isDrm: false, reason: "" };
    const sampleLen = Math.min(1024, bytes.byteLength);
    let ascii = "";
    for (let i = 0; i < sampleLen; i++) {
      const ch = bytes[i];
      ascii += ch >= 32 && ch <= 126 ? String.fromCharCode(ch).toLowerCase() : " ";
    }
    if (ascii.includes("fs_packet") || ascii.includes("fsdn") || ascii.includes("fasoo")) {
      return { isDrm: true, reason: "Fasoo DRM 암호화 문서" };
    }
    if (
      ascii.includes("scdoc") ||
      ascii.includes("scpkg") ||
      ascii.includes("documentsafer") ||
      ascii.includes("softcamp")
    ) {
      return { isDrm: true, reason: "SoftCamp DRM 암호화 문서" };
    }
    if (ascii.includes("markany") || ascii.slice(0, 64).includes("drm")) {
      return { isDrm: true, reason: "MarkAny DRM 암호화 문서" };
    }
    const lower = String(fileName || "").toLowerCase();
    if (lower.endsWith(".hwpx")) {
      if (!(bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04)) {
        return { isDrm: true, reason: "문서보안(DRM) 또는 손상된 HWPX 파일" };
      }
    } else if (lower.endsWith(".hwp")) {
      const isOle =
        bytes[0] === 0xd0 &&
        bytes[1] === 0xcf &&
        bytes[2] === 0x11 &&
        bytes[3] === 0xe0 &&
        bytes[4] === 0xa1 &&
        bytes[5] === 0xb1 &&
        bytes[6] === 0x1a &&
        bytes[7] === 0xe1;
      const isHwp3 = ascii.startsWith("hwp document file");
      const isHml = ascii.trimStart().startsWith("<?xml") || ascii.includes("<hwpml");
      if (!isOle && !isHwp3 && !isHml) {
        return { isDrm: true, reason: "문서보안(DRM) 또는 지원하지 않는 HWP 파일" };
      }
    }
    return { isDrm: false, reason: "" };
  }

  // --------------------------------------------------------------------------
  // [V1.13.2 / V1.13.3] 단독 이미지 문단 복원 & 그림 문단 레이아웃 캐시 재계산:
  // 1) 글자 없이 그림만 있는 문단(start === end)은 공백 1칸 보정으로 렌더링 누락 복원
  // 2) 그림이 있는 문단에 오래된 1줄 높이 캐시(<hp:linesegarray>)가 남아 아래 표와 겹치는 현상은
  //    forceRelayout=true 시 공백 1칸 삽입 후 즉시 삭제(0글자 변경)하여 그림 실제 높이로 강제 재계산한다.
  // --------------------------------------------------------------------------
  function repairAndRelayoutPictureParagraphs(deps, forceRelayout = false) {
    const wasm = deps && deps.wasm;
    const doc = wasm && wasm.doc;
    if (!doc || typeof doc.getParagraphCount !== "function" || typeof doc.getParaBounds !== "function") {
      return 0;
    }
    let touched = 0;
    try {
      const secCount = typeof wasm.getSectionCount === "function" ? Math.max(1, wasm.getSectionCount()) : 1;
      for (let s = 0; s < secCount; s++) {
        const paraCount = doc.getParagraphCount(s);
        for (let p = 0; p < paraCount; p++) {
          let hasPic = false;
          for (let ci = 0; ci < 16; ci++) {
            try {
              if (doc.getPictureProperties(s, p, ci)) {
                hasPic = true;
                break;
              }
            } catch {}
          }
          if (!hasPic) continue;
          try {
            const boundsRaw = doc.getParaBounds(s, p);
            const bounds = typeof boundsRaw === "string" ? JSON.parse(boundsRaw) : boundsRaw;
            if (!bounds || typeof bounds.start !== "number" || typeof bounds.end !== "number") continue;
            if (bounds.start === bounds.end) {
              doc.insertText(s, p, bounds.end, " ");
              touched++;
            } else if (forceRelayout) {
              doc.insertText(s, p, bounds.end, " ");
              if (typeof doc.deleteText === "function") {
                doc.deleteText(s, p, bounds.end, 1);
              }
              touched++;
            }
          } catch {}
        }
      }
    } catch (err) {
      console.warn("[ZenHwpxEditor] repairAndRelayoutPictureParagraphs warning:", err);
    }
    return touched;
  }

  function repairStandalonePictureParagraphs(deps) {
    return repairAndRelayoutPictureParagraphs(deps, false);
  }

  async function importHwpxOrHwpFiles(files, targetFolderId = null) {
    const list = Array.from(files || []).filter((f) => /\.(hwpx|hwp)$/i.test((f && f.name) || ""));
    if (list.length === 0) return [];

    if (!isHwpxEditorSupportedOnDevice()) {
      if (typeof zenAlert === "function") {
        await zenAlert("모바일에서는 한글 문서 불러오기 및 편집을 지원하지 않습니다.\nPC 환경에서 열어 주세요.", {
          title: "PC 전용 기능 안내",
        });
      }
      return [];
    }

    if (typeof forceSaveImmediate === "function") forceSaveImmediate();

    const destFolderId =
      targetFolderId !== null && targetFolderId !== undefined
        ? targetFolderId
        : typeof globalDesktopFolderId !== "undefined"
          ? globalDesktopFolderId
          : null;

    const createdIds = [];
    if (!_engineReady && typeof showToast === "function") {
      showToast("한글 문서 편집기를 준비하고 있습니다...");
    }
    const deps = await ensureEngineReady();

    for (const file of list) {
      try {
        const buf = await file.arrayBuffer();
        const rawBytes = new Uint8Array(buf);
        const drmCheck = detectDrmSignature(rawBytes, file.name);
        if (drmCheck.isDrm) {
          if (typeof zenAlert === "function") {
            await zenAlert(
              `[${file.name}] 파일은 ${drmCheck.reason}로 보호되어 있어 직접 열 수 없습니다.\n한컴오피스에서 일반 문서로 저장한 뒤 다시 불러와 주세요.`,
              { title: "보안 문서 안내", warning: true }
            );
          }
          continue;
        }

        _isLoadingDoc = true;
        await deps.loadDocument(rawBytes, file.name);
        const repaired = repairStandalonePictureParagraphs(deps);
        const doc = deps.wasm && deps.wasm.doc;
        if (!doc || typeof doc.exportHwpx !== "function") {
          throw new Error("문서를 HWPX 표준 형식으로 변환하지 못했습니다.");
        }
        const isOrigHwpx = String(file.name || "").toLowerCase().endsWith(".hwpx");
        const hwpxBytes = isOrigHwpx && repaired === 0 ? rawBytes : doc.exportHwpx();
        const plainText = extractPlainTextFromWasmDoc(doc);
        const title = file.name.replace(/\.(hwpx|hwp)$/i, "").trim() || "제목 없는 한글 문서";

        const { newId } = await insertHwpxOrQuillRecord({
          title,
          docType: "hwpx",
          content: wrapHwpxPrefix(uint8ArrayToBase64(hwpxBytes)),
          plainText,
          parentId: destFolderId,
        });
        if (newId) createdIds.push(newId);
      } catch (err) {
        console.error(`[ZenHwpxEditor] import failed (${file.name}):`, err);
        if (typeof zenAlert === "function") {
          await zenAlert(`[${file.name}] 파일을 여는 중 오류가 발생했습니다.\n(${err.message || err})`, {
            title: "한글 파일 불러오기 오류",
            warning: true,
          });
        }
      } finally {
        _isLoadingDoc = false;
      }
    }

    if (createdIds.length > 0 && typeof loadMemo === "function") {
      await loadMemo(createdIds[0]);
      if (typeof showToast === "function") {
        showToast(
          createdIds.length === 1
            ? "한글 문서를 불러왔습니다."
            : `${createdIds.length}개의 한글 문서를 불러왔습니다.`
        );
      }
    }
    return createdIds;
  }

  async function importHwpxOrHwpFile(file, targetFolderId = null) {
    if (!file) return null;
    const ids = await importHwpxOrHwpFiles([file], targetFolderId);
    return ids.length > 0 ? ids[0] : null;
  }

  // --------------------------------------------------------------------------
  // 양방향 복제 변환: Quill(MD) ↔ 한글 문서 (원본 100% 보존)
  // --------------------------------------------------------------------------
  function dataUrlToUint8Info(dataUrl) {
    const m = String(dataUrl || "").match(/^data:([^;]+);base64,([\s\S]+)$/);
    if (!m) return null;
    const mime = m[1] || "image/png";
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return {
      bytes,
      blob: new Blob([bytes], { type: mime }),
      ext: (mime.split("/")[1] || "png").replace("jpeg", "jpg").split("+")[0],
    };
  }

  async function measureImageDimensions(blob) {
    try {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      try {
        img.src = url;
        await img.decode();
        return { width: img.naturalWidth || 400, height: img.naturalHeight || 300 };
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch {
      return { width: 400, height: 300 };
    }
  }

  function extractCellLines(cellEl) {
    if (!cellEl) return [];
    const blockChildren = Array.from(cellEl.children || []).filter((c) =>
      /^(P|DIV|LI|H[1-6]|BLOCKQUOTE|PRE)$/i.test(c.tagName)
    );
    let rawText = "";
    if (blockChildren.length > 0) {
      rawText = blockChildren
        .map((c) => (c.innerText || c.textContent || "").replace(/\r?\n$/, ""))
        .join("\n");
    } else {
      const clone = cellEl.cloneNode(true);
      clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
      rawText = clone.textContent || "";
    }
    rawText = rawText.replace(/\u200B/g, "").replace(/\r\n/g, "\n").trim();
    if (!rawText) return [];
    return rawText.split("\n");
  }

  function insertNativeTableFromElement(wasm, paraIdx, tableEl) {
    const doc = wasm && wasm.doc;
    if (!doc || typeof doc.createTable !== "function" || !tableEl) {
      return { ok: false, nextPara: paraIdx };
    }
    const rowEls = Array.from(tableEl.querySelectorAll("tr")).filter((tr) =>
      tr.querySelector("td, th")
    );
    const rowCount = rowEls.length;
    let colCount = 0;
    rowEls.forEach((tr) => {
      const count = tr.querySelectorAll("td, th").length;
      if (count > colCount) colCount = count;
    });
    if (rowCount <= 0 || colCount <= 0) {
      return { ok: false, nextPara: paraIdx };
    }

    const ctRaw = doc.createTable(0, paraIdx, 0, rowCount, colCount);
    const ct = typeof ctRaw === "string" ? JSON.parse(ctRaw) : ctRaw;
    const tblParaIdx = ct && ct.paraIdx !== undefined ? ct.paraIdx : paraIdx;
    const tblCtrlIdx =
      ct && ct.controlIdx !== undefined
        ? ct.controlIdx
        : ct && ct.ctrlIdx !== undefined
          ? ct.ctrlIdx
          : undefined;
    if (!ct || !ct.ok || tblCtrlIdx === undefined) {
      return { ok: false, nextPara: paraIdx };
    }

    for (let r = 0; r < rowCount; r++) {
      const cellEls = Array.from(rowEls[r].querySelectorAll("td, th"));
      const isHeaderRow =
        rowEls[r].parentElement?.tagName === "THEAD" ||
        cellEls.some((c) => c.tagName === "TH");

      for (let c = 0; c < colCount; c++) {
        const cellEl = cellEls[c];
        if (!cellEl) continue;
        const cellIdx = r * colCount + c;
        const lines = extractCellLines(cellEl);
        if (lines.length === 0) continue;

        for (let li = 0; li < lines.length; li++) {
          const lineTxt = lines[li];
          if (li > 0 && typeof doc.splitParagraphInCell === "function") {
            const prevLen =
              typeof doc.getCellParagraphLength === "function"
                ? doc.getCellParagraphLength(0, tblParaIdx, tblCtrlIdx, cellIdx, li - 1)
                : 0;
            try {
              doc.splitParagraphInCell(0, tblParaIdx, tblCtrlIdx, cellIdx, li - 1, prevLen, null);
            } catch {}
          }
          if (lineTxt) {
            try {
              doc.insertTextInCell(0, tblParaIdx, tblCtrlIdx, cellIdx, li, 0, lineTxt);
              if (isHeaderRow && typeof doc.applyCharFormatInCell === "function") {
                doc.applyCharFormatInCell(
                  0,
                  tblParaIdx,
                  tblCtrlIdx,
                  cellIdx,
                  li,
                  0,
                  lineTxt.length,
                  JSON.stringify({ bold: true })
                );
              }
            } catch {}
          }
        }
      }
    }

    // createTable()는 이미 tblParaIdx 뒤에 다음 빈 문단(tblParaIdx + 1)을 자동 생성하므로
    // splitParagraph(offset=0)을 호출하지 않고 바로 다음 문단 인덱스로 이동한다.
    const nextPara = tblParaIdx + 1;
    const totalParas = typeof doc.getParagraphCount === "function" ? doc.getParagraphCount(0) : nextPara + 1;
    if (nextPara >= totalParas && typeof doc.splitParagraph === "function") {
      try {
        const pLen = wasm.getParagraphLength ? wasm.getParagraphLength(0, tblParaIdx) : 0;
        const spRaw = doc.splitParagraph(0, tblParaIdx, pLen, null);
        const sp = typeof spRaw === "string" ? JSON.parse(spRaw) : spRaw;
        if (sp && sp.ok && sp.paraIdx !== undefined) {
          return { ok: true, nextPara: sp.paraIdx };
        }
      } catch {}
    }

    return { ok: true, nextPara };
  }

  async function insertImageIntoWasmDoc(wasm, paraIdx, charOff, dataUrl) {
    const doc = wasm && wasm.doc;
    if (!doc || typeof doc.insertPicture !== "function") return null;
    const info = dataUrlToUint8Info(dataUrl);
    if (!info) return null;
    const { width: natW, height: natH } = await measureImageDimensions(info.blob);
    let hwpW = Math.round(natW * 75);
    let hwpH = Math.round(natH * 75);
    try {
      const pageDef = wasm.getPageDef ? wasm.getPageDef(0) : null;
      if (pageDef && pageDef.width) {
        const maxW = Math.max(7500, pageDef.width - (pageDef.marginLeft || 0) - (pageDef.marginRight || 0));
        if (hwpW > maxW) {
          const ratio = maxW / hwpW;
          hwpW = Math.round(maxW);
          hwpH = Math.round(hwpH * ratio);
        }
      }
    } catch {}
    const resRaw = doc.insertPicture(0, paraIdx, charOff, "", info.bytes, hwpW, hwpH, natW, natH, info.ext, "");
    const res = typeof resRaw === "string" ? JSON.parse(resRaw) : resRaw;
    // 단독 이미지 문단 렌더링 보정(공백 1칸)
    try {
      const targetPara = res && typeof res.paraIdx === "number" ? res.paraIdx : paraIdx;
      const bRaw = doc.getParaBounds(0, targetPara);
      const b = typeof bRaw === "string" ? JSON.parse(bRaw) : bRaw;
      if (b && typeof b.start === "number" && b.start === b.end) {
        doc.insertText(0, targetPara, b.end, " ");
      }
    } catch {}
    return res;
  }

  function prepareQuillHtmlForHwpx(title, rawHtml) {
    const container = document.createElement("div");
    container.innerHTML = String(rawHtml || "");

    // Quill 내부 UI 요소(<select class="ql-ui">, <span class="ql-ui">, 표 컨트롤 툴) 제거
    container.querySelectorAll(".ql-ui, .ql-table-menus-container, .ql-table-col-tool, .ql-table-row-tool").forEach((el) => el.remove());

    // [V1.13.2] Quill 표 래퍼(.ql-table-wrapper / .ql-table-better) 언래핑 -> 최상위 <table> 직접 노출
    container.querySelectorAll("div.ql-table-wrapper, div.ql-table-better, .ql-table-temporary").forEach((wrap) => {
      const tbl = wrap.querySelector("table");
      if (tbl) {
        wrap.replaceWith(tbl);
      }
    });

    // 체크리스트 li[data-list="checked"|"unchecked"]를 명확한 기호 문단으로 변환
    container.querySelectorAll("li[data-list]").forEach((li) => {
      const type = li.getAttribute("data-list");
      if (type === "checked" || type === "unchecked" || type === "check") {
        const mark = type === "checked" ? "☑ " : "☐ ";
        const p = document.createElement("p");
        p.innerHTML = mark + li.innerHTML;
        const listParent = li.parentElement;
        if (listParent && (listParent.tagName === "UL" || listParent.tagName === "OL")) {
          listParent.parentNode.insertBefore(p, listParent);
          li.remove();
          if (listParent.children.length === 0) listParent.remove();
        } else {
          li.replaceWith(p);
        }
      }
    });

    // 코드블록 컨테이너(.ql-code-block-container) -> 단정한 <pre> 문단 블록으로 정규화
    container.querySelectorAll(".ql-code-block-container").forEach((box) => {
      const lines = Array.from(box.querySelectorAll(".ql-code-block")).map((row) => row.textContent || "");
      const pre = document.createElement("pre");
      pre.style.backgroundColor = "#f1f5f9";
      pre.style.padding = "8px";
      pre.style.fontFamily = "D2Coding, Consolas, monospace";
      pre.textContent = lines.join("\n");
      box.replaceWith(pre);
    });

    // 이미지 추출(img 단독 문단/인라인 포함)
    const imageUrls = Array.from(container.querySelectorAll("img"))
      .map((img) => img.getAttribute("src") || "")
      .filter((src) => src.startsWith("data:image/"));

    const cleanTitle = String(title || "").trim();
    const firstText = (container.textContent || "").trim().split(/\r?\n/)[0] || "";
    const shouldPrependTitle =
      cleanTitle &&
      cleanTitle !== "제목 없는 노트" &&
      cleanTitle !== "Untitled" &&
      firstText.trim() !== cleanTitle;

    const titleHtml = shouldPrependTitle
      ? `<h1>${cleanTitle.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</h1>`
      : "";

    return {
      html: `${titleHtml}${container.innerHTML}`,
      imageUrls,
    };
  }

  function extractHwpxSegmentsFromHolder(holder) {
    const segments = [];
    const pushNode = (node) => {
      if (!node) return;
      if (node.nodeType === 3) {
        const txt = node.textContent;
        if (txt && txt.trim()) {
          const esc = txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          segments.push({ kind: "html", html: `<p>${esc}</p>`, text: txt });
        }
        return;
      }
      if (node.nodeType !== 1) return;

      if (node.tagName === "TABLE") {
        segments.push({ kind: "table", el: node });
        return;
      }

      // div 등 일반 컨테이너 안에 TABLE이 섞여 있는 경우 재귀 분해
      if (node.tagName === "DIV" && node.querySelector("table")) {
        Array.from(node.childNodes).forEach(pushNode);
        return;
      }

      const imgs = Array.from(node.querySelectorAll("img")).filter((im) =>
        (im.getAttribute("src") || "").startsWith("data:image/")
      );
      if (node.tagName === "IMG") {
        const src = node.getAttribute("src") || "";
        if (src.startsWith("data:image/")) segments.push({ kind: "image", src });
        return;
      }
      if (imgs.length > 0 && !(node.textContent || "").replace(/\u200B/g, "").trim()) {
        imgs.forEach((im) => segments.push({ kind: "image", src: im.getAttribute("src") || "" }));
        return;
      }

      segments.push({
        kind: "html",
        html: node.outerHTML,
        text: (node.textContent || "").replace(/\u200B/g, "").trim(),
      });
    };
    Array.from(holder.childNodes).forEach(pushNode);
    return segments;
  }

  async function buildHwpxFromQuillHtml(title, rawHtml) {
    const deps = await ensureEngineReady();
    const { html, imageUrls } = prepareQuillHtmlForHwpx(title, rawHtml);

    const prevLoading = _isLoadingDoc;
    _isLoadingDoc = true;
    try {
      if (typeof deps.createBlankDocument === "function") {
        await deps.createBlankDocument();
      }
      applyDefaultHangulFont(deps);

      const wasm = deps.wasm;
      let insertedInlineImages = 0;
      if (wasm && typeof wasm.pasteHtml === "function" && html.trim()) {
        // [V1.13.2] 표(<table>)는 pasteHtml 시 width=0/다중표 잘림이 발생하므로
        // 네이티브 createTable + insertTextInCell로 직접 생성하고, 이미지(<img>)는 insertPicture로 제 위치에 삽입한다.
        const holder = document.createElement("div");
        holder.innerHTML = html;
        const segments = extractHwpxSegmentsFromHolder(holder);

        let para = 0;
        let off = 0;
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[i];
          const hasNext = i < segments.length - 1;
          try {
            if (seg.kind === "table") {
              const tRes = insertNativeTableFromElement(wasm, para, seg.el);
              if (tRes.ok) {
                para = tRes.nextPara;
                off = 0;
              }
              continue;
            }

            if (seg.kind === "image") {
              const pRes = await insertImageIntoWasmDoc(wasm, para, off, seg.src);
              if (pRes && pRes.ok) {
                insertedInlineImages++;
                if (hasNext && wasm.doc && typeof wasm.doc.splitParagraph === "function") {
                  const pLen = wasm.getParagraphLength ? wasm.getParagraphLength(0, pRes.paraIdx) : 0;
                  const sp = JSON.parse(wasm.doc.splitParagraph(0, pRes.paraIdx, pLen, null));
                  if (sp && sp.ok && sp.paraIdx !== undefined) {
                    para = sp.paraIdx;
                    off = 0;
                  }
                }
              }
              continue;
            }

            const res = JSON.parse(wasm.pasteHtml(0, para, off, seg.html));
            if (res && res.ok) {
              para = res.paraIdx;
              off = res.charOffset;
            }
            if (hasNext) {
              const sp = JSON.parse(wasm.doc.splitParagraph(0, para, off, null));
              if (sp && sp.ok && sp.paraIdx !== undefined) {
                para = sp.paraIdx;
                off = 0;
              }
            }
          } catch (segErr) {
            // [V1.13.2] 한 블록 실패로 뒤쪽 전체 문서를 버리지 않고 평문 폴백 후 계속 진행
            console.warn("[ZenHwpxEditor] 블록 변환 예외 -> 평문 폴백 계속 진행:", segErr);
            try {
              if (seg.text && wasm.doc && typeof wasm.doc.insertText === "function") {
                wasm.doc.insertText(0, para, off, seg.text);
                off += seg.text.length;
              }
              if (hasNext && wasm.doc && typeof wasm.doc.splitParagraph === "function") {
                const sp = JSON.parse(wasm.doc.splitParagraph(0, para, off, null));
                if (sp && sp.ok && sp.paraIdx !== undefined) {
                  para = sp.paraIdx;
                  off = 0;
                }
              }
            } catch {}
          }
        }
      }

      // 문단 내부에 섞여 있어 별도 처리되지 못한 이미지가 있으면 말미에 보강 삽입
      if (imageUrls.length > 0 && insertedInlineImages === 0 && wasm && wasm.doc) {
        for (const dataUrl of imageUrls) {
          try {
            const lastPara = Math.max(0, (wasm.doc.getParagraphCount ? wasm.doc.getParagraphCount(0) : 1) - 1);
            await insertImageIntoWasmDoc(wasm, lastPara, 0, dataUrl);
          } catch {}
        }
      }

      const doc = wasm && wasm.doc;
      if (!doc || typeof doc.exportHwpx !== "function") {
        throw new Error("HWPX 데이터를 생성하지 못했습니다.");
      }
      const bytes = doc.exportHwpx();
      const plainText = extractPlainTextFromWasmDoc(doc);
      return { bytes, plainText };
    } finally {
      _isLoadingDoc = prevLoading;
    }
  }

  async function resolveCurrentParentId() {
    if (typeof currentMemoId !== "undefined" && currentMemoId !== null && typeof getMemoParentIdDB === "function") {
      const pid = await getMemoParentIdDB(currentMemoId);
      if (pid !== null && pid !== undefined) return pid;
    }
    if (typeof targetNewMemoFolderId !== "undefined" && targetNewMemoFolderId !== null) {
      return targetNewMemoFolderId;
    }
    return typeof globalDesktopFolderId !== "undefined" ? globalDesktopFolderId : null;
  }

  async function convertCurrentQuillToHwpxCopy() {
    if (!isHwpxEditorSupportedOnDevice()) {
      if (typeof showToast === "function") showToast("PC 환경에서 한글 문서 변환을 사용할 수 있습니다.");
      return null;
    }
    if (typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx") {
      if (typeof showToast === "function") showToast("이미 한글 문서입니다.");
      return null;
    }
    if (typeof quill === "undefined" || !quill || !quill.root) return null;

    if (typeof forceSaveImmediate === "function") forceSaveImmediate();

    const titleEl = document.getElementById("memo-title-input");
    const sourceTitle = (titleEl && titleEl.value.trim()) || "제목 없는 노트";
    const rawHtml =
      typeof getHtmlWithSelectState === "function" ? getHtmlWithSelectState() : quill.root.innerHTML;
    const parentId = await resolveCurrentParentId();

    try {
      if (typeof showToast === "function") {
        showToast(_engineReady ? "한글 문서 복사본을 만들고 있습니다..." : "한글 문서 편집기를 준비하고 있습니다...");
      }
      const { bytes, plainText } = await buildHwpxFromQuillHtml(sourceTitle, rawHtml);
      const copyTitle = String(sourceTitle || "제목 없는 노트").trim() || "제목 없는 노트";

      const { newId } = await insertHwpxOrQuillRecord({
        title: copyTitle,
        docType: "hwpx",
        content: wrapHwpxPrefix(uint8ArrayToBase64(bytes)),
        plainText,
        parentId,
      });

      if (newId && typeof loadMemo === "function") {
        await loadMemo(newId);
      }
      if (typeof showToast === "function") {
        showToast(`원본을 보존하고 [${copyTitle}] 한글 문서를 생성했습니다.`);
      }
      return newId;
    } catch (err) {
      console.error("[ZenHwpxEditor] convertCurrentQuillToHwpxCopy error:", err);
      if (typeof zenAlert === "function") {
        await zenAlert(`한글 문서로 변환하지 못했습니다.\n(${err.message || err})`, {
          title: "변환 오류",
          warning: true,
        });
      }
      return null;
    }
  }

  function sanitizeHwpxHtmlForQuill(rawHtml) {
    const container = document.createElement("div");
    container.innerHTML = cleanFragmentHtml(rawHtml);

    // script/style/meta 제거
    container.querySelectorAll("script, style, meta, link").forEach((el) => el.remove());

    // 불필요한 고정폭/absolute 포지셔닝 속성 완화 (Quill 가독성 보장)
    container.querySelectorAll("*").forEach((el) => {
      if (el.style) {
        if (el.style.position === "absolute" || el.style.position === "fixed") {
          el.style.position = "";
          el.style.left = "";
          el.style.top = "";
        }
        el.style.fontFamily = "";
      }
    });

    let html = container.innerHTML.trim();
    // Quill 2는 <th>/행 구분(data-row)이 없으면 표를 깨뜨리므로 앱의 공용 붙여넣기 정규화 엔진을 통과시킨다.
    if (typeof normalizePastedHtmlForQuill === "function") {
      try {
        html = String(normalizePastedHtmlForQuill(html) || html).trim();
      } catch (normErr) {
        console.warn("[ZenHwpxEditor] normalizePastedHtmlForQuill 실패, 원본 HTML 사용:", normErr);
      }
    }
    return html || "<p><br></p>";
  }

  async function convertCurrentHwpxToQuillCopy() {
    if (!isHwpxEditorSupportedOnDevice()) {
      if (typeof showToast === "function") showToast("PC 환경에서 노트 변환을 사용할 수 있습니다.");
      return null;
    }
    if (typeof currentMemoDocType === "undefined" || currentMemoDocType !== "hwpx") {
      if (typeof showToast === "function") showToast("이미 일반 노트입니다.");
      return null;
    }

    if (typeof forceSaveImmediate === "function") forceSaveImmediate();

    const titleEl = document.getElementById("memo-title-input");
    const sourceTitle = (titleEl && titleEl.value.trim()) || "제목 없는 한글 문서";
    const parentId = await resolveCurrentParentId();

    try {
      const rawHtml = exportCurrentHtml();
      const cleanHtml = sanitizeHwpxHtmlForQuill(rawHtml);
      const plainText = getCurrentPlainText();
      const copyTitle = String(sourceTitle || "제목 없는 한글 문서").trim() || "제목 없는 한글 문서";

      const { newId } = await insertHwpxOrQuillRecord({
        title: copyTitle,
        docType: "quill",
        content: cleanHtml,
        plainText,
        parentId,
      });

      if (newId && typeof loadMemo === "function") {
        await loadMemo(newId);
      }
      if (typeof showToast === "function") {
        showToast(`원본을 보존하고 [${copyTitle}] 일반 노트를 생성했습니다.`);
      }
      return newId;
    } catch (err) {
      console.error("[ZenHwpxEditor] convertCurrentHwpxToQuillCopy error:", err);
      if (typeof zenAlert === "function") {
        await zenAlert(`일반 노트로 변환하지 못했습니다.\n(${err.message || err})`, {
          title: "변환 오류",
          warning: true,
        });
      }
      return null;
    }
  }

  async function exportCurrentNoteAsHwpx() {
    if (typeof closeAllPanelsMobile === "function") closeAllPanelsMobile();
    const titleEl = document.getElementById("memo-title-input");
    const rawTitle = (titleEl && titleEl.value.trim()) || _mobileCurrentTitle || "제목 없는 문서";
    const safeTitle =
      typeof sanitizeExportFileName === "function"
        ? sanitizeExportFileName(rawTitle)
        : rawTitle.replace(/[\\/:*?"<>|]+/g, "_").trim() || "문서";

    let bytes = null;
    if (typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx") {
      if (isHwpxEditorSupportedOnDevice()) {
        const snap = exportCurrentSnapshotSync();
        if (snap.ok && snap.bytes) {
          bytes = snap.bytes;
        }
      } else if (_mobileCurrentBytes && _mobileCurrentBytes.byteLength > 0) {
        bytes = _mobileCurrentBytes;
      }
      if (!bytes && typeof currentMemoId !== "undefined" && currentMemoId !== null && typeof db !== "undefined" && db) {
        const rec = await new Promise((resolve) => {
          db.transaction(["memos"], "readonly").objectStore("memos").get(currentMemoId).onsuccess = (ev) =>
            resolve(ev.target.result || null);
        });
        if (rec) {
          let c = rec.content || "";
          if (c.startsWith("ZENENC::") && typeof currentSecKey !== "undefined" && currentSecKey) {
            c = await decryptData(c, currentSecKey);
          }
          bytes = base64ToUint8Array(c);
        }
      }
    } else {
      // 일반 Quill 노트 -> 백그라운드에서 HWPX 변환 후 저장 (현재 Quill 화면 유지)
      if (!isHwpxEditorSupportedOnDevice()) {
        if (typeof showToast === "function") showToast("모바일에서는 HWPX 내보내기를 지원하지 않습니다.");
        return false;
      }
      const rawHtml =
        typeof getHtmlWithSelectState === "function"
          ? getHtmlWithSelectState()
          : typeof quill !== "undefined" && quill
            ? quill.root.innerHTML
            : "";
      if (typeof showToast === "function") showToast("HWPX 문서를 생성하고 있습니다...");
      const built = await buildHwpxFromQuillHtml(rawTitle, rawHtml);
      bytes = built.bytes;
    }

    if (!bytes || !bytes.byteLength) {
      if (typeof showToast === "function") showToast("저장할 한글 문서 데이터가 없습니다.");
      return false;
    }

    const blob = new Blob([bytes], { type: "application/vnd.hancom.hwpx" });
    if (typeof saveExportBlob === "function") {
      return await saveExportBlob(blob, `${safeTitle}.hwpx`, "application/vnd.hancom.hwpx", "한글 문서 (*.hwpx)", ".hwpx");
    }
    return false;
  }

  function focusEditor() {
    if (!_active || !_frameEl || !_frameEl.contentWindow) return;
    try {
      const deps = getFrameDeps();
      const ih = deps && typeof deps.getInputHandler === "function" ? deps.getInputHandler() : null;
      if (ih && typeof ih.focus === "function") {
        ih.focus();
      } else {
        _frameEl.contentWindow.focus();
      }
    } catch {}
  }

  async function readFileAsHwpxPayload(file) {
    if (!file) throw new Error("한글 서식 파일을 찾을 수 없습니다.");
    const buf = await file.arrayBuffer();
    const rawBytes = new Uint8Array(buf);
    const drmCheck = detectDrmSignature(rawBytes, file.name);
    if (drmCheck.isDrm) {
      throw new Error(`${drmCheck.reason}로 보호되어 등록할 수 없습니다.`);
    }

    const isOrigHwpx = String(file.name || "").toLowerCase().endsWith(".hwpx");
    if (isOrigHwpx) {
      return {
        content: wrapHwpxPrefix(uint8ArrayToBase64(rawBytes)),
        plainText: "",
      };
    }

    if (!isHwpxEditorSupportedOnDevice()) {
      throw new Error(".hwp 형식 서식 변환은 PC 환경에서만 지원됩니다. (.hwpx 파일을 사용해 주세요.)");
    }

    const prevSnapshot = _active ? exportCurrentSnapshotSync() : null;
    const prevWasLoading = _isLoadingDoc;
    try {
      if (!_engineReady && typeof showToast === "function") {
        showToast("한글 서식 파일을 변환하고 있습니다...");
      }
      const deps = await ensureEngineReady();
      _isLoadingDoc = true;
      await deps.loadDocument(rawBytes, file.name);
      repairStandalonePictureParagraphs(deps);
      const doc = deps.wasm && deps.wasm.doc;
      if (!doc || typeof doc.exportHwpx !== "function") {
        throw new Error("문서를 HWPX 서식 형식으로 변환하지 못했습니다.");
      }
      const hwpxBytes = doc.exportHwpx();
      const plainText = extractPlainTextFromWasmDoc(doc);
      return {
        content: wrapHwpxPrefix(uint8ArrayToBase64(hwpxBytes)),
        plainText,
      };
    } finally {
      if (prevSnapshot && prevSnapshot.ok && prevSnapshot.bytes) {
        try {
          const deps = getFrameDeps();
          if (deps && typeof deps.loadDocument === "function") {
            await deps.loadDocument(prevSnapshot.bytes, "restore.hwpx");
            repairAndRelayoutPictureParagraphs(deps, true);
          }
        } catch {}
      }
      _isLoadingDoc = prevWasLoading;
    }
  }

  async function openTemplateForEditing(tpl) {
    if (!tpl) return false;
    await enterHwpxMode({ title: tpl.name || "서식 편집" }, tpl.content || "", tpl.plainText || "");
    return true;
  }

  async function createMemoFromHwpxTemplate(tpl, folderId = null) {
    if (!tpl) return null;
    if (!isHwpxEditorSupportedOnDevice()) {
      if (typeof showToast === "function") {
        showToast("모바일에서는 한글 문서 편집을 지원하지 않습니다.");
      }
      return null;
    }
    if (typeof forceSaveImmediate === "function") forceSaveImmediate();

    const targetFolderId =
      folderId !== null && folderId !== undefined
        ? folderId
        : typeof globalDesktopFolderId !== "undefined"
          ? globalDesktopFolderId
          : null;

    try {
      if (targetFolderId !== null && typeof checkIsUnderSecurity === "function") {
        const sec = await checkIsUnderSecurity(targetFolderId);
        if (sec && (typeof currentSecKey === "undefined" || !currentSecKey)) {
          if (typeof showToast === "function") showToast("보안 폴더 잠금을 먼저 해제해 주세요.");
          return null;
        }
      }

      if (!_engineReady && typeof showToast === "function") {
        showToast("한글 문서 편집기를 준비하고 있습니다...");
      }
      const { newId } = await insertHwpxOrQuillRecord({
        title: String(tpl.name || "제목 없는 한글 문서").trim() || "제목 없는 한글 문서",
        docType: "hwpx",
        content: tpl.content || "",
        plainText: tpl.plainText || "",
        parentId: targetFolderId,
      });

      if (newId && typeof loadMemo === "function") {
        await loadMemo(newId);
        setTimeout(() => {
          const titleInput = document.getElementById("memo-title-input");
          if (titleInput) {
            titleInput.focus();
            titleInput.select();
          }
        }, 180);
      }
      return newId;
    } catch (err) {
      console.error("[ZenHwpxEditor] createMemoFromHwpxTemplate failed:", err);
      if (typeof showToast === "function") {
        showToast(err.message || "서식으로 새 한글 문서를 만들지 못했습니다.");
      }
      return null;
    }
  }

  window.ZenHwpxEditor = {
    HWPX_DATA_PREFIX,
    isHwpxMemoRecord,
    isHwpxEditorSupportedOnDevice,
    stripHwpxPrefix,
    wrapHwpxPrefix,
    base64ToUint8Array,
    uint8ArrayToBase64,
    enterHwpxMode,
    exitHwpxMode,
    exportCurrentSnapshotSync,
    exportCurrentHtml,
    getCurrentPlainText,
    hasMeaningfulContent,
    triggerPrint,
    insertImageFile,
    createNewHwpxMemo,
    readFileAsHwpxPayload,
    openTemplateForEditing,
    createMemoFromHwpxTemplate,
    importHwpxOrHwpFile,
    importHwpxOrHwpFiles,
    convertCurrentQuillToHwpxCopy,
    convertCurrentHwpxToQuillCopy,
    exportCurrentNoteAsHwpx,
    editSelectedHwpxPictureInMyPdf,
    zoomSelectedHwpxPicture,
    hasPendingMyPdfEdit,
    applyMyPdfEditedImage,
    syncTheme,
    focusEditor,
    isActive: () => _active,
    isLoadingDoc: () => _isLoadingDoc,
    isDirty: () => _dirty,
    markClean: () => {
      _dirty = false;
    },
  };

  // 우측 날개 / 상단 버튼용 전역 별칭
  window.createNewHwpxMemo = createNewHwpxMemo;
  window.convertCurrentNoteByDocType = function () {
    if (typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx") {
      return convertCurrentHwpxToQuillCopy();
    }
    return convertCurrentQuillToHwpxCopy();
  };
  window.exportHWPX = exportCurrentNoteAsHwpx;
})();
