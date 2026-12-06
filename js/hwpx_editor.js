// ============================================================================
// [V1.13.0] ZenHwpxEditor — rhwp-studio(WASM) 기반 한글 문서 편집기 & MD↔한글 양방향 변환 엔진
// ============================================================================
(function () {
  "use strict";

  const HWPX_DATA_PREFIX = "data:application/vnd.hancom.hwpx;base64,";
  const RHWP_FRAME_SRC = "./lib/rhwp/index.html?v=1.13.0";

  let _frameEl = null;
  let _enginePromise = null;
  let _engineReady = false;
  let _active = false;
  let _isLoadingDoc = false;
  let _dirty = false;
  let _hooksAttached = false;
  let _cachedBlankBytes = null;
  let _lastSaveToastAt = 0;
  let _mobileCurrentBytes = null;
  let _mobileCurrentTitle = "";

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
      localStorage.setItem("rhwp-settings", JSON.stringify(settings));
    } catch {}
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

  function applyDefaultPretendardFont(deps) {
    try {
      if (!deps || !deps.wasm || !deps.wasm.doc) return;
      const wasm = deps.wasm;
      const fid = typeof wasm.findOrCreateFontId === "function" ? wasm.findOrCreateFontId("Pretendard") : -1;
      if (fid !== undefined && fid !== null && fid >= 0 && typeof wasm.updateStyleShapes === "function") {
        const charMods = {
          fontId: fid,
          fontSize: 1200,
          fontFamilies: [
            "Pretendard",
            "Pretendard",
            "Pretendard",
            "Pretendard",
            "Pretendard",
            "Pretendard",
            "Pretendard",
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
          let opt = fontSelect.querySelector('option[value="Pretendard"]');
          if (!opt) {
            opt = _frameEl.contentDocument.createElement("option");
            opt.value = "Pretendard";
            opt.textContent = "Pretendard";
            fontSelect.insertBefore(opt, fontSelect.firstChild);
          }
          fontSelect.value = "Pretendard";
        }
        const sizeInput = _frameEl.contentDocument.getElementById("font-size");
        if (sizeInput) sizeInput.value = "12.0";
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

  function markDocChanged() {
    if (_isLoadingDoc || !_active) return;
    _dirty = true;
    if (typeof triggerAutoSave === "function") {
      triggerAutoSave();
    }
  }

  function attachFrameHooks() {
    if (_hooksAttached || !_frameEl || !_frameEl.contentWindow) return;
    const win = _frameEl.contentWindow;
    const doc = win.document;
    const deps = getFrameDeps();
    if (!doc || !deps) return;

    _hooksAttached = true;

    try {
      const eb = deps.eventBus || (deps.getInputHandler && deps.getInputHandler()?.eventBus);
      if (eb && typeof eb.on === "function") {
        eb.on("document-changed", markDocChanged);
        eb.on("document-dirty-changed", markDocChanged);
        eb.on("document-mutated", markDocChanged);
      }
    } catch {}

    try {
      win.addEventListener("input", markDocChanged, true);
      win.addEventListener("compositionend", markDocChanged, true);
      win.addEventListener("paste", markDocChanged, true);
      win.addEventListener("cut", markDocChanged, true);

      win.addEventListener(
        "keydown",
        (e) => {
          const isCtrl = e.ctrlKey || e.metaKey;
          // 한글 IME 상태에서도 Ctrl+S 가로채기 -> 앱 내부 즉시 저장 (브라우저 다운로드 창 차단)
          if (
            (isCtrl || e.altKey) &&
            !e.shiftKey &&
            (e.code === "KeyS" || e.key === "s" || e.key === "S" || e.key === "ㄴ" || e.keyCode === 83)
          ) {
            e.preventDefault();
            e.stopPropagation();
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

          if (
            !["Control", "Alt", "Shift", "Meta", "CapsLock", "Escape", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              e.key
            )
          ) {
            markDocChanged();
          }
        },
        true
      );

      doc.addEventListener(
        "click",
        (e) => {
          const t = e.target;
          if (
            t &&
            (t.closest("button") ||
              t.closest(".tb-btn") ||
              t.closest(".sb-btn") ||
              t.closest(".stb-item") ||
              t.closest(".md-item") ||
              t.closest("select"))
          ) {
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

  async function ensureEngineReady() {
    if (_engineReady && getFrameDeps()?.wasm) {
      return getFrameDeps();
    }
    if (_enginePromise) {
      return await _enginePromise;
    }

    _enginePromise = new Promise((resolve, reject) => {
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
        _frameEl.src = RHWP_FRAME_SRC;
        mount.innerHTML = "";
        mount.appendChild(_frameEl);
      }

      const startedAt = Date.now();
      const MAX_WAIT_MS = 20000;

      const checkTimer = setInterval(() => {
        try {
          const deps = getFrameDeps();
          const wasm = deps && deps.wasm;
          if (
            deps &&
            typeof deps.loadDocument === "function" &&
            wasm &&
            (wasm.doc || typeof wasm.createEmptyDocument === "function") &&
            typeof wasm.findOrCreateFontId === "function"
          ) {
            clearInterval(checkTimer);
            _engineReady = true;
            syncTheme(getParentThemeName());
            attachFrameHooks();
            applyDefaultPretendardFont(deps);
            resetZoomTo100(deps);
            setLoadingVisible(false);
            if (needBgMeasure && stage) stage.classList.remove("is-hwpx-bg-measuring");
            resolve(deps);
            return;
          }
        } catch {}

        if (Date.now() - startedAt > MAX_WAIT_MS) {
          clearInterval(checkTimer);
          _enginePromise = null;
          setLoadingVisible(false);
          if (needBgMeasure && stage) stage.classList.remove("is-hwpx-bg-measuring");
          reject(new Error("한글 문서 엔진 초기화 시간이 초과되었습니다."));
        }
      }, 40);
    });

    try {
      return await _enginePromise;
    } catch (err) {
      _enginePromise = null;
      throw err;
    }
  }

  function syncModeUI(isHwpx) {
    const colCenter = document.querySelector(".col-center");
    if (colCenter) {
      colCenter.classList.toggle("is-hwpx-mode", !!isHwpx);
    }
    const topConvertBtn = document.getElementById("btn-convert-hwpx-to-note");
    if (topConvertBtn) {
      topConvertBtn.style.display = isHwpx && isHwpxEditorSupportedOnDevice() ? "inline-flex" : "none";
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
        await deps.loadDocument(rawBytes, `${safeName}.hwpx`);
      } else {
        if (typeof deps.createBlankDocument === "function") {
          await deps.createBlankDocument();
        }
        applyDefaultPretendardFont(deps);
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
      }, 220);
    }
  }

  function exitHwpxMode() {
    _active = false;
    _dirty = false;
    _isLoadingDoc = false;
    _mobileCurrentBytes = null;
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
    if (typeof deps.createBlankDocument === "function") {
      await deps.createBlankDocument();
    }
    applyDefaultPretendardFont(deps);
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

      const blankBytes = await buildBlankHwpxBytes();
      const b64 = uint8ArrayToBase64(blankBytes);
      const { newId } = await insertHwpxOrQuillRecord({
        title: "제목 없는 한글 문서",
        docType: "hwpx",
        content: wrapHwpxPrefix(b64),
        plainText: "",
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
        const doc = deps.wasm && deps.wasm.doc;
        if (!doc || typeof doc.exportHwpx !== "function") {
          throw new Error("문서를 HWPX 표준 형식으로 변환하지 못했습니다.");
        }
        const hwpxBytes = doc.exportHwpx();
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
  function makeCopyTitle(baseTitle, suffix) {
    const clean = String(baseTitle || "제목 없는 노트").trim() || "제목 없는 노트";
    if (clean.endsWith(suffix)) return clean;
    const altSuffix = suffix === "(한글)" ? "(노트)" : "(한글)";
    if (clean.endsWith(altSuffix)) {
      return clean.slice(0, -altSuffix.length).trim() + " " + suffix;
    }
    return `${clean} ${suffix}`;
  }

  function dataUrlToBlob(dataUrl) {
    const m = String(dataUrl || "").match(/^data:([^;]+);base64,([\s\S]+)$/);
    if (!m) return null;
    const mime = m[1] || "image/png";
    const bin = atob(m[2]);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return { blob: new Blob([u8], { type: mime }), ext: (mime.split("/")[1] || "png").replace("jpeg", "jpg") };
  }

  function prepareQuillHtmlForHwpx(title, rawHtml) {
    const container = document.createElement("div");
    container.innerHTML = String(rawHtml || "");

    // Quill 내부 UI 요소(<select class="ql-ui">, <span class="ql-ui">) 제거
    container.querySelectorAll(".ql-ui").forEach((el) => el.remove());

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

    // 이미지 추출(pasteHtml이 img를 누락할 경우 대비)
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

  async function buildHwpxFromQuillHtml(title, rawHtml) {
    const deps = await ensureEngineReady();
    const { html, imageUrls } = prepareQuillHtmlForHwpx(title, rawHtml);

    const prevLoading = _isLoadingDoc;
    _isLoadingDoc = true;
    try {
      if (typeof deps.createBlankDocument === "function") {
        await deps.createBlankDocument();
      }
      applyDefaultPretendardFont(deps);

      const wasm = deps.wasm;
      if (wasm && typeof wasm.pasteHtml === "function" && html.trim()) {
        // rhwp의 pasteHtml은 '표 + 2개 이상 블록'을 한 번에 붙이면 Rust 패닉(unreachable)이 나고
        // 이후 문서 객체가 잠기므로, 블록을 하나씩 순서대로 붙이고 문단 사이는 splitParagraph로 나눈다.
        const holder = document.createElement("div");
        holder.innerHTML = html;
        const segments = [];
        Array.from(holder.childNodes).forEach((node) => {
          if (node.nodeType === 1) {
            segments.push({ html: node.outerHTML, isTable: node.tagName === "TABLE" });
          } else if (node.nodeType === 3 && node.textContent.trim()) {
            const esc = node.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            segments.push({ html: `<p>${esc}</p>`, isTable: false });
          }
        });

        let para = 0;
        let off = 0;
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[i];
          try {
            const res = JSON.parse(wasm.pasteHtml(0, para, off, seg.html));
            if (res && res.ok) {
              para = res.paraIdx;
              off = res.charOffset;
            }
            if (!seg.isTable && i < segments.length - 1) {
              const sp = JSON.parse(wasm.doc.splitParagraph(0, para, off, null));
              if (sp && sp.ok && sp.paraIdx !== undefined) {
                para = sp.paraIdx;
                off = 0;
              }
            }
          } catch (segErr) {
            console.warn("[ZenHwpxEditor] 블록 붙여넣기 실패, 해당 블록은 건너뜁니다:", segErr);
            break;
          }
        }
      }

      // pasteHtml 결과에 이미지 컨트롤이 들어가지 않았으면 별도 삽입 보강
      if (imageUrls.length > 0 && wasm && wasm.doc) {
        let exportedCheck = "";
        try {
          exportedCheck = exportCurrentHtml();
        } catch {}
        if (!/<img\b/i.test(exportedCheck)) {
          const studio = _frameEl && _frameEl.contentWindow && _frameEl.contentWindow.rhwpStudio;
          if (studio && typeof studio.insertImageAtCursor === "function") {
            for (const dataUrl of imageUrls) {
              const info = dataUrlToBlob(dataUrl);
              if (info) {
                try {
                  await studio.insertImageAtCursor(info.blob, info.ext);
                } catch {}
              }
            }
          }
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
      if (typeof showToast === "function") showToast("한글 문서 복사본을 만들고 있습니다...");
      const { bytes, plainText } = await buildHwpxFromQuillHtml(sourceTitle, rawHtml);
      const copyTitle = makeCopyTitle(sourceTitle, "(한글)");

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
      const copyTitle = makeCopyTitle(sourceTitle, "(노트)");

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
    triggerPrint,
    insertImageFile,
    createNewHwpxMemo,
    importHwpxOrHwpFile,
    importHwpxOrHwpFiles,
    convertCurrentQuillToHwpxCopy,
    convertCurrentHwpxToQuillCopy,
    exportCurrentNoteAsHwpx,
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
