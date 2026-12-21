// ============================================================================
// [V1.14.4] ZenTemplates — 사용자 맞춤형 내 서식 관리 (노트 · 한글 서식 등록/사용/편집/삭제/백업)
// ============================================================================
(function () {
  "use strict";

  const TPL_DB_NAME = "zen_templates_db";
  const TPL_DB_VERSION = 1;
  const TPL_STORE_NAME = "templates";

  let _tplDbPromise = null;
  let _currentModalFilter = "all";
  let _editingTemplate = null; // { id, name, docType, prevMemoId }
  let _quickPopoverType = null; // "quill" | "hwpx" | null
  let _fileInputBound = false;
  let _globalEventsBound = false;

  const HANGUL_SVG_ICON =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="3" width="18" height="18" rx="4.2" />' +
    '<line x1="12" y1="6.6" x2="12" y2="8.8" />' +
    '<line x1="7.4" y1="9.8" x2="16.6" y2="9.8" />' +
    '<circle cx="12" cy="14.7" r="2.8" />' +
    "</svg>";

  const NOTE_ICON_HTML = '<i class="fa-regular fa-file-lines" aria-hidden="true"></i>';

  function escapeTplHtml(str) {
    if (typeof escapeHtmlSafe === "function") return escapeHtmlSafe(str);
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function notifyToast(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  function openTemplatesDb() {
    if (_tplDbPromise) return _tplDbPromise;
    _tplDbPromise = new Promise((resolve, reject) => {
      try {
        const req = indexedDB.open(TPL_DB_NAME, TPL_DB_VERSION);
        req.onupgradeneeded = (e) => {
          const idb = e.target.result;
          if (!idb.objectStoreNames.contains(TPL_STORE_NAME)) {
            const store = idb.createObjectStore(TPL_STORE_NAME, { keyPath: "id" });
            store.createIndex("docType", "docType", { unique: false });
            store.createIndex("updatedAt", "updatedAt", { unique: false });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = (e) => {
          _tplDbPromise = null;
          reject(e.target.error || new Error("서식 데이터베이스를 열 수 없습니다."));
        };
      } catch (err) {
        _tplDbPromise = null;
        reject(err);
      }
    });
    return _tplDbPromise;
  }

  function sortTemplatesNaturally(list) {
    return (list || []).slice().sort((a, b) => {
      const na = String((a && a.name) || "");
      const nb = String((b && b.name) || "");
      return na.localeCompare(nb, "ko-KR", { numeric: true, sensitivity: "base" });
    });
  }

  async function getAllTemplates() {
    const idb = await openTemplatesDb();
    return new Promise((resolve, reject) => {
      try {
        const tx = idb.transaction([TPL_STORE_NAME], "readonly");
        const req = tx.objectStore(TPL_STORE_NAME).getAll();
        req.onsuccess = () => resolve(sortTemplatesNaturally(req.result || []));
        req.onerror = () => reject(req.error || new Error("서식 목록 조회 실패"));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function getTemplatesByType(docType) {
    const all = await getAllTemplates();
    const target = docType === "hwpx" ? "hwpx" : "quill";
    return all.filter((t) => t && t.docType === target);
  }

  async function getTemplateById(id) {
    if (!id) return null;
    const idb = await openTemplatesDb();
    return new Promise((resolve, reject) => {
      try {
        const tx = idb.transaction([TPL_STORE_NAME], "readonly");
        const req = tx.objectStore(TPL_STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error || new Error("서식 조회 실패"));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function saveTemplate(record) {
    if (!record || typeof record !== "object") {
      throw new Error("유효하지 않은 서식 데이터입니다.");
    }
    const now = Date.now();
    const normalized = {
      id: String(record.id || `tpl_${now}_${Math.random().toString(36).slice(2, 8)}`),
      name: String(record.name || "제목 없는 서식").trim() || "제목 없는 서식",
      docType: record.docType === "hwpx" ? "hwpx" : "quill",
      content: String(record.content || ""),
      plainText: String(record.plainText || ""),
      createdAt: Number(record.createdAt) || now,
      updatedAt: Number(record.updatedAt) || now,
    };
    const idb = await openTemplatesDb();
    return new Promise((resolve, reject) => {
      try {
        const tx = idb.transaction([TPL_STORE_NAME], "readwrite");
        tx.objectStore(TPL_STORE_NAME).put(normalized);
        tx.oncomplete = () => resolve(normalized);
        tx.onerror = () => reject(tx.error || new Error("서식 저장 실패"));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function deleteTemplate(id) {
    if (!id) return false;
    const idb = await openTemplatesDb();
    return new Promise((resolve, reject) => {
      try {
        const tx = idb.transaction([TPL_STORE_NAME], "readwrite");
        tx.objectStore(TPL_STORE_NAME).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error || new Error("서식 삭제 실패"));
      } catch (err) {
        reject(err);
      }
    });
  }

  async function importTemplatesFromBackup(list) {
    if (!Array.isArray(list) || list.length === 0) return 0;
    let count = 0;
    for (const raw of list) {
      if (!raw || !raw.name) continue;
      try {
        await saveTemplate(raw);
        count++;
      } catch {}
    }
    if (isTemplatesModalOpen()) {
      renderTemplatesModalList();
    }
    return count;
  }

  function isEditingTemplate() {
    return Boolean(_editingTemplate);
  }

  function getEditingTemplateState() {
    return _editingTemplate ? { ..._editingTemplate } : null;
  }

  function syncEditBannerUI() {
    const banner = document.getElementById("zen-template-edit-banner");
    const labelEl = document.getElementById("zen-template-edit-banner-label");
    if (!banner) return;
    if (!_editingTemplate) {
      banner.style.display = "none";
      return;
    }
    const kindLabel = _editingTemplate.docType === "hwpx" ? "한글 서식" : "노트 서식";
    if (labelEl) {
      labelEl.textContent = `서식 편집 중 · ${kindLabel}`;
    }
    banner.style.display = "flex";
  }

  async function restoreAfterTemplateEdit(prevMemoId) {
    if (prevMemoId && typeof loadMemo === "function") {
      try {
        await loadMemo(prevMemoId);
        return;
      } catch {}
    }
    if (typeof createNewMemoSmart === "function") {
      createNewMemoSmart();
    }
  }

  async function startTemplateEdit(tplOrId) {
    const tpl = typeof tplOrId === "string" ? await getTemplateById(tplOrId) : tplOrId;
    if (!tpl) {
      notifyToast("편집할 서식을 찾을 수 없습니다.");
      return false;
    }
    if (tpl.docType === "hwpx" && typeof window.ZenHwpxEditor !== "undefined" && !window.ZenHwpxEditor.isHwpxEditorSupportedOnDevice()) {
      notifyToast("모바일에서는 한글 서식 편집을 지원하지 않습니다.");
      return false;
    }

    if (!_editingTemplate && typeof forceSaveImmediate === "function") {
      forceSaveImmediate();
    }

    const fmPane = document.getElementById("file-manager-pane");
    if (fmPane && fmPane.style.display !== "none" && typeof closeFileManager === "function") {
      closeFileManager();
    }

    const prevMemoId = _editingTemplate
      ? _editingTemplate.prevMemoId
      : (typeof currentMemoId !== "undefined" ? currentMemoId : null);

    closeZenTemplatesModal();
    closeTemplateQuickPopover();

    _editingTemplate = {
      id: tpl.id,
      name: tpl.name,
      docType: tpl.docType === "hwpx" ? "hwpx" : "quill",
      prevMemoId,
    };

    if (typeof currentMemoId !== "undefined") currentMemoId = null;
    if (typeof isEditingSecureMemo !== "undefined") isEditingSecureMemo = false;

    const titleInput = document.getElementById("memo-title-input");
    if (titleInput) titleInput.value = tpl.name || "제목 없는 서식";
    document.title = `서식 편집 - ${tpl.name || "서식"}`;
    syncEditBannerUI();

    if (tpl.docType === "hwpx" && typeof window.ZenHwpxEditor !== "undefined") {
      await window.ZenHwpxEditor.openTemplateForEditing(tpl);
    } else {
      if (typeof currentMemoDocType !== "undefined") currentMemoDocType = "quill";
      if (typeof window.ZenHwpxEditor !== "undefined") window.ZenHwpxEditor.exitHwpxMode();
      if (typeof isLoading !== "undefined") isLoading = true;
      if (typeof quill !== "undefined" && quill && quill.root) {
        quill.root.innerHTML = tpl.content || "<p><br></p>";
        if (quill.history && typeof quill.history.clear === "function") {
          quill.history.clear();
        }
      }
      setTimeout(() => {
        if (typeof isLoading !== "undefined") isLoading = false;
      }, 40);
    }
    notifyToast(`'${tpl.name}' 서식 편집을 시작합니다.`);
    return true;
  }

  async function saveActiveTemplateEdit() {
    if (!_editingTemplate) return false;
    const activeEdit = { ..._editingTemplate };
    const existing = await getTemplateById(activeEdit.id);
    if (!existing) {
      cancelTemplateEdit(false);
      notifyToast("편집 중이던 서식을 찾을 수 없습니다.");
      return false;
    }

    const titleInput = document.getElementById("memo-title-input");
    const newName = ((titleInput && titleInput.value) || activeEdit.name || "제목 없는 서식").trim() || "제목 없는 서식";

    let content = "";
    let plainText = "";
    if (activeEdit.docType === "hwpx") {
      if (typeof window.ZenHwpxEditor === "undefined") {
        notifyToast("한글 편집기가 준비되지 않았습니다.");
        return false;
      }
      const snap = window.ZenHwpxEditor.exportCurrentSnapshotSync();
      if (!snap || !snap.ok) {
        notifyToast("한글 서식 데이터를 읽을 수 없습니다.");
        return false;
      }
      content = snap.content;
      plainText = snap.plainText || "";
    } else {
      if (typeof quill !== "undefined" && quill) {
        content = typeof getHtmlWithSelectState === "function" ? getHtmlWithSelectState() : quill.root.innerHTML;
        plainText = quill.getText();
      }
    }

    await saveTemplate({
      ...existing,
      name: newName,
      content,
      plainText,
      updatedAt: Date.now(),
    });

    _editingTemplate = null;
    syncEditBannerUI();
    notifyToast("서식이 저장되었습니다.");
    await restoreAfterTemplateEdit(activeEdit.prevMemoId);
    return true;
  }

  function cancelTemplateEdit(skipRestore = false) {
    if (!_editingTemplate) return false;
    const prevMemoId = _editingTemplate.prevMemoId;
    _editingTemplate = null;
    syncEditBannerUI();
    if (!skipRestore) {
      restoreAfterTemplateEdit(prevMemoId);
    }
    return true;
  }

  async function createNoteFromTemplate(tplOrId) {
    const tpl = typeof tplOrId === "string" ? await getTemplateById(tplOrId) : tplOrId;
    if (!tpl) {
      notifyToast("서식을 찾을 수 없습니다.");
      return null;
    }

    cancelTemplateEdit(true);
    closeTemplateQuickPopover();
    closeZenTemplatesModal();

    const fmPane = document.getElementById("file-manager-pane");
    if (fmPane && fmPane.style.display !== "none" && typeof closeFileManager === "function") {
      closeFileManager();
    }

    if (tpl.docType === "hwpx") {
      if (typeof window.ZenHwpxEditor !== "undefined" && typeof window.ZenHwpxEditor.createMemoFromHwpxTemplate === "function") {
        return await window.ZenHwpxEditor.createMemoFromHwpxTemplate(tpl);
      }
      notifyToast("한글 편집기 모듈을 찾을 수 없습니다.");
      return null;
    }

    if (typeof createNewMemoSmart === "function") {
      createNewMemoSmart();
    } else if (typeof createNewMemo === "function") {
      const desktopId = typeof globalDesktopFolderId !== "undefined" ? globalDesktopFolderId : null;
      createNewMemo(desktopId);
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        if (typeof isLoading !== "undefined") isLoading = true;
        const titleInput = document.getElementById("memo-title-input");
        const noteTitle = String(tpl.name || "제목 없는 노트").trim() || "제목 없는 노트";
        if (titleInput) titleInput.value = noteTitle;
        document.title = noteTitle;
        if (typeof quill !== "undefined" && quill && quill.root) {
          quill.root.innerHTML = tpl.content || "<p><br></p>";
          if (quill.history && typeof quill.history.clear === "function") {
            quill.history.clear();
          }
        }
        if (typeof isLoading !== "undefined") isLoading = false;
        if (typeof executeSave === "function") executeSave();
        if (titleInput && window.innerWidth > 768) {
          setTimeout(() => {
            titleInput.focus();
            titleInput.select();
          }, 40);
        }
        resolve(typeof currentMemoId !== "undefined" ? currentMemoId : true);
      }, 30);
    });
  }

  function closeTemplateQuickPopover() {
    const pop = document.getElementById("zen-template-quick-popover");
    if (pop) pop.style.display = "none";
    _quickPopoverType = null;
  }

  function openTemplateQuickPopover(anchorEl, docType, templates) {
    const pop = document.getElementById("zen-template-quick-popover");
    if (!pop || !anchorEl) return false;

    const isHwpx = docType === "hwpx";
    const blankLabel = isHwpx ? "빈 한글 문서" : "빈 노트";
    const blankIcon = isHwpx ? HANGUL_SVG_ICON : '<i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>';

    const itemsHtml = [
      `<button type="button" class="zen-tpl-quick-item is-primary" data-tpl-quick="blank">${blankIcon}<span>${blankLabel}</span></button>`,
      `<div class="zen-tpl-quick-sep"></div>`,
    ];

    for (const tpl of templates) {
      const iconHtml = isHwpx ? HANGUL_SVG_ICON : NOTE_ICON_HTML;
      itemsHtml.push(
        `<button type="button" class="zen-tpl-quick-item" data-tpl-quick="use" data-tpl-id="${escapeTplHtml(tpl.id)}" title="${escapeTplHtml(tpl.name)}">` +
          `${iconHtml}<span class="zen-tpl-quick-name">${escapeTplHtml(tpl.name)}</span>` +
          `</button>`
      );
    }

    itemsHtml.push(`<div class="zen-tpl-quick-sep"></div>`);
    itemsHtml.push(
      `<button type="button" class="zen-tpl-quick-item is-manage" data-tpl-quick="manage">` +
        `<i class="fa-solid fa-sliders" aria-hidden="true"></i><span>서식 관리</span>` +
        `</button>`
    );

    pop.innerHTML = itemsHtml.join("");
    pop.style.display = "flex";
    _quickPopoverType = docType;

    const rect = anchorEl.getBoundingClientRect();
    const popW = Math.max(210, Math.min(270, pop.offsetWidth || 230));
    let left = rect.left;
    if (left + popW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - popW - 12);
    }
    const top = Math.min(window.innerHeight - (pop.offsetHeight || 180) - 12, rect.bottom + 6);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(Math.max(12, top))}px`;

    pop.querySelectorAll("[data-tpl-quick]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const action = btn.getAttribute("data-tpl-quick");
        const tplId = btn.getAttribute("data-tpl-id");
        closeTemplateQuickPopover();
        if (action === "blank") {
          if (isHwpx) {
            if (typeof createNewHwpxMemo === "function") await createNewHwpxMemo();
          } else {
            if (typeof createNewMemoSmart === "function") createNewMemoSmart();
          }
        } else if (action === "use" && tplId) {
          await createNoteFromTemplate(tplId);
        } else if (action === "manage") {
          openZenTemplatesModal(docType);
        }
      });
    });

    return true;
  }

  async function handleNewNoteButtonClick(e) {
    if (e) e.stopPropagation();
    if (_editingTemplate) cancelTemplateEdit(true);
    const sameTypeOpen = _quickPopoverType === "quill";
    closeTemplateQuickPopover();
    if (sameTypeOpen) return;

    try {
      const quillTemplates = await getTemplatesByType("quill");
      if (!quillTemplates || quillTemplates.length === 0) {
        if (typeof createNewMemoSmart === "function") createNewMemoSmart();
        return;
      }
      const btn = (e && e.currentTarget) || document.getElementById("zen-new-note-btn") || document.querySelector(".new-note-btn");
      if (!openTemplateQuickPopover(btn, "quill", quillTemplates)) {
        if (typeof createNewMemoSmart === "function") createNewMemoSmart();
      }
    } catch {
      if (typeof createNewMemoSmart === "function") createNewMemoSmart();
    }
  }

  async function handleNewHwpxButtonClick(e) {
    if (e) e.stopPropagation();
    if (typeof window.ZenHwpxEditor !== "undefined" && !window.ZenHwpxEditor.isHwpxEditorSupportedOnDevice()) {
      if (typeof createNewHwpxMemo === "function") await createNewHwpxMemo();
      return;
    }
    if (_editingTemplate) cancelTemplateEdit(true);
    const sameTypeOpen = _quickPopoverType === "hwpx";
    closeTemplateQuickPopover();
    if (sameTypeOpen) return;

    try {
      const hwpxTemplates = await getTemplatesByType("hwpx");
      if (!hwpxTemplates || hwpxTemplates.length === 0) {
        if (typeof createNewHwpxMemo === "function") await createNewHwpxMemo();
        return;
      }
      const btn = (e && e.currentTarget) || document.getElementById("zen-new-hwpx-btn");
      if (!openTemplateQuickPopover(btn, "hwpx", hwpxTemplates)) {
        if (typeof createNewHwpxMemo === "function") await createNewHwpxMemo();
      }
    } catch {
      if (typeof createNewHwpxMemo === "function") await createNewHwpxMemo();
    }
  }

  async function registerCurrentDocumentAsTemplate() {
    if (_editingTemplate) {
      await saveActiveTemplateEdit();
      return true;
    }
    const isHwpxDoc = typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx";
    const titleInput = document.getElementById("memo-title-input");
    const rawTitle = ((titleInput && titleInput.value) || "").trim();
    const defaultName = rawTitle || (isHwpxDoc ? "새 한글 서식" : "새 노트 서식");

    let content = "";
    let plainText = "";
    if (isHwpxDoc) {
      if (typeof window.ZenHwpxEditor === "undefined") {
        notifyToast("한글 문서 데이터를 읽을 수 없습니다.");
        return false;
      }
      const snap = window.ZenHwpxEditor.exportCurrentSnapshotSync();
      if (!snap || !snap.ok) {
        notifyToast("한글 문서가 아직 준비되지 않았습니다.");
        return false;
      }
      content = snap.content;
      plainText = snap.plainText || "";
    } else {
      if (typeof quill === "undefined" || !quill) {
        notifyToast("에디터가 아직 준비되지 않았습니다.");
        return false;
      }
      content = typeof getHtmlWithSelectState === "function" ? getHtmlWithSelectState() : quill.root.innerHTML;
      plainText = quill.getText();
      const hasBody =
        plainText.replace(/[\s\u200B\uFEFF\u00A0]+/g, "").length > 0 ||
        /<(img|iframe|video|table|hr)\b/i.test(content);
      if (!hasBody) {
        notifyToast("등록할 본문 내용이 비어 있습니다.");
        return false;
      }
    }

    const enteredName =
      typeof zenPrompt === "function"
        ? await zenPrompt("등록할 서식 이름을 입력하세요.", defaultName, {
            title: isHwpxDoc ? "한글 서식 등록" : "노트 서식 등록",
            placeholder: "서식 이름",
          })
        : defaultName;
    if (!enteredName || !String(enteredName).trim()) return false;

    await saveTemplate({
      name: String(enteredName).trim(),
      docType: isHwpxDoc ? "hwpx" : "quill",
      content,
      plainText,
    });
    _currentModalFilter = "all";
    await renderTemplatesModalList();
    notifyToast(`'${String(enteredName).trim()}' 서식을 등록했습니다.`);
    return true;
  }

  function convertPlainTextToQuillHtml(text) {
    return String(text || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => `<p>${escapeTplHtml(line) || "<br>"}</p>`)
      .join("");
  }

  async function importTemplateFromFile(file) {
    if (!file) return false;
    const nameLower = String(file.name || "").toLowerCase();
    const stem = String(file.name || "").replace(/\.[^/.]+$/, "").trim() || "새 서식";

    try {
      let docType = "quill";
      let content = "";
      let plainText = "";

      if (nameLower.endsWith(".hwpx") || nameLower.endsWith(".hwp")) {
        if (typeof window.ZenHwpxEditor === "undefined" || typeof window.ZenHwpxEditor.readFileAsHwpxPayload !== "function") {
          notifyToast("한글 서식 변환 기능을 사용할 수 없습니다.");
          return false;
        }
        const payload = await window.ZenHwpxEditor.readFileAsHwpxPayload(file);
        docType = "hwpx";
        content = payload.content;
        plainText = payload.plainText || "";
      } else if (nameLower.endsWith(".md") || nameLower.endsWith(".markdown")) {
        const rawText = await file.text();
        docType = "quill";
        content =
          typeof convertMarkdownToHTML === "function"
            ? convertMarkdownToHTML(rawText)
            : convertPlainTextToQuillHtml(rawText);
        plainText = rawText;
      } else if (nameLower.endsWith(".txt")) {
        const rawText = await file.text();
        docType = "quill";
        content = convertPlainTextToQuillHtml(rawText);
        plainText = rawText;
      } else {
        notifyToast("지원 형식: .hwpx, .hwp, .md, .txt");
        return false;
      }

      const enteredName =
        typeof zenPrompt === "function"
          ? await zenPrompt("등록할 서식 이름을 입력하세요.", stem, {
              title: docType === "hwpx" ? "한글 서식 불러오기" : "노트 서식 불러오기",
              placeholder: "서식 이름",
            })
          : stem;
      if (!enteredName || !String(enteredName).trim()) return false;

      await saveTemplate({
        name: String(enteredName).trim(),
        docType,
        content,
        plainText,
      });
      await renderTemplatesModalList();
      notifyToast(`'${String(enteredName).trim()}' 서식을 등록했습니다.`);
      return true;
    } catch (err) {
      console.error("[ZenTemplates] importTemplateFromFile failed:", err);
      notifyToast(err && err.message ? err.message : "서식 파일을 등록하지 못했습니다.");
      return false;
    }
  }

  function triggerTemplateFileImport() {
    const input = document.getElementById("zen-template-file-input");
    if (!input) return;
    if (!_fileInputBound) {
      _fileInputBound = true;
      input.addEventListener("change", async () => {
        const files = input.files ? Array.from(input.files) : [];
        input.value = "";
        for (const f of files) {
          await importTemplateFromFile(f);
        }
      });
    }
    input.click();
  }

  async function renameTemplatePrompt(id) {
    const tpl = await getTemplateById(id);
    if (!tpl) return false;
    const nextName =
      typeof zenPrompt === "function"
        ? await zenPrompt("새 서식 이름을 입력하세요.", tpl.name, {
            title: "서식 이름 변경",
            placeholder: "서식 이름",
          })
        : null;
    if (!nextName || !String(nextName).trim() || String(nextName).trim() === tpl.name) {
      return false;
    }
    await saveTemplate({
      ...tpl,
      name: String(nextName).trim(),
      updatedAt: Date.now(),
    });
    await renderTemplatesModalList();
    notifyToast("서식 이름을 변경했습니다.");
    return true;
  }

  async function deleteTemplateConfirm(id) {
    const tpl = await getTemplateById(id);
    if (!tpl) return false;
    const ok =
      typeof zenConfirm === "function"
        ? await zenConfirm(`'${tpl.name}' 서식을 삭제하시겠습니까?\n이미 생성된 노트는 삭제되지 않습니다.`, {
            title: "서식 삭제",
            confirmText: "삭제",
            danger: true,
          })
        : true;
    if (!ok) return false;
    await deleteTemplate(id);
    await renderTemplatesModalList();
    notifyToast("서식을 삭제했습니다.");
    return true;
  }

  function formatTemplateDate(ts) {
    const d = new Date(Number(ts) || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}.${m}.${day}.`;
  }

  function syncModalTabsUI() {
    const modal = document.getElementById("zen-templates-modal");
    if (!modal) return;
    modal.querySelectorAll("[data-tpl-filter]").forEach((btn) => {
      const f = btn.getAttribute("data-tpl-filter");
      btn.classList.toggle("is-active", f === _currentModalFilter);
    });
  }

  async function renderTemplatesModalList() {
    const listEl = document.getElementById("zen-templates-list");
    if (!listEl) return;
    syncModalTabsUI();

    try {
      const all = await getAllTemplates();
      const filtered =
        _currentModalFilter === "all"
          ? all
          : all.filter((t) => t && t.docType === _currentModalFilter);

      if (filtered.length === 0) {
        const emptyHint =
          _currentModalFilter === "all"
            ? "등록된 서식이 없습니다.\n상단의 '현재 문서 등록' 또는 '파일 불러오기'로 회사 공문·보고서 양식을 등록해 보세요."
            : "해당 구분에 등록된 서식이 없습니다.";
        listEl.innerHTML = `<div class="zen-tpl-empty">${escapeTplHtml(emptyHint).replace(/\n/g, "<br>")}</div>`;
        return;
      }

      listEl.innerHTML = filtered
        .map((tpl) => {
          const isHwpx = tpl.docType === "hwpx";
          const badge = isHwpx ? "한글" : "노트";
          const iconHtml = isHwpx ? HANGUL_SVG_ICON : NOTE_ICON_HTML;
          return (
            `<div class="zen-tpl-row" data-tpl-id="${escapeTplHtml(tpl.id)}">` +
              `<button type="button" class="zen-tpl-main" data-tpl-action="use" title="이 서식으로 새 문서 작성">` +
                `<span class="zen-tpl-icon ${isHwpx ? "is-hwpx" : "is-quill"}">${iconHtml}</span>` +
                `<span class="zen-tpl-info">` +
                  `<span class="zen-tpl-name">${escapeTplHtml(tpl.name)}</span>` +
                  `<span class="zen-tpl-meta">${badge} · 수정 ${formatTemplateDate(tpl.updatedAt)}</span>` +
                `</span>` +
              `</button>` +
              `<div class="zen-tpl-actions">` +
                `<button type="button" class="zen-tpl-act-btn is-primary" data-tpl-action="use">사용</button>` +
                `<button type="button" class="zen-tpl-act-btn" data-tpl-action="edit">서식 편집</button>` +
                `<button type="button" class="zen-tpl-act-btn" data-tpl-action="rename">이름 변경</button>` +
                `<button type="button" class="zen-tpl-act-btn is-danger" data-tpl-action="delete">삭제</button>` +
              `</div>` +
            `</div>`
          );
        })
        .join("");

      listEl.querySelectorAll("[data-tpl-action]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const row = btn.closest(".zen-tpl-row");
          const id = row ? row.getAttribute("data-tpl-id") : "";
          const action = btn.getAttribute("data-tpl-action");
          if (!id) return;
          if (action === "use") await createNoteFromTemplate(id);
          else if (action === "edit") await startTemplateEdit(id);
          else if (action === "rename") await renameTemplatePrompt(id);
          else if (action === "delete") await deleteTemplateConfirm(id);
        });
      });
    } catch (err) {
      console.error("[ZenTemplates] render failed:", err);
      listEl.innerHTML = '<div class="zen-tpl-empty">서식 목록을 불러오지 못했습니다.</div>';
    }
  }

  function isTemplatesModalOpen() {
    const modal = document.getElementById("zen-templates-modal");
    return Boolean(modal && modal.style.display === "flex");
  }

  async function openZenTemplatesModal(initialFilter = "all") {
    closeTemplateQuickPopover();
    const modal = document.getElementById("zen-templates-modal");
    if (!modal) return;
    _currentModalFilter = initialFilter === "quill" || initialFilter === "hwpx" ? initialFilter : "all";
    modal.style.display = "flex";
    if (typeof dismissMobileKeyboardForModal === "function") {
      dismissMobileKeyboardForModal();
    }
    await renderTemplatesModalList();
  }

  function closeZenTemplatesModal() {
    const modal = document.getElementById("zen-templates-modal");
    if (modal) modal.style.display = "none";
  }

  function setTemplatesModalFilter(filter) {
    _currentModalFilter = filter === "quill" || filter === "hwpx" ? filter : "all";
    renderTemplatesModalList();
  }

  function bindGlobalTemplateEvents() {
    if (_globalEventsBound) return;
    _globalEventsBound = true;

    document.addEventListener("click", (e) => {
      const pop = document.getElementById("zen-template-quick-popover");
      if (pop && pop.style.display !== "none") {
        if (
          !pop.contains(e.target) &&
          !e.target.closest(".new-note-btn") &&
          !e.target.closest("#zen-new-hwpx-btn")
        ) {
          closeTemplateQuickPopover();
        }
      }
    });

    document.addEventListener(
      "keydown",
      (e) => {
        const isCtrl = e.ctrlKey || e.metaKey;
        if (
          isEditingTemplate() &&
          (isCtrl || e.altKey) &&
          !e.shiftKey &&
          (e.code === "KeyS" || e.key === "s" || e.key === "S" || e.key === "ㄴ")
        ) {
          e.preventDefault();
          e.stopPropagation();
          saveActiveTemplateEdit();
          return;
        }
        if (e.key === "Escape") {
          const pop = document.getElementById("zen-template-quick-popover");
          if (pop && pop.style.display !== "none") {
            e.preventDefault();
            e.stopPropagation();
            closeTemplateQuickPopover();
            return;
          }
          const zenDialog = document.getElementById("zen-dialog-modal");
          const dialogOpen = zenDialog && zenDialog.style.display === "flex";
          if (!dialogOpen && isTemplatesModalOpen()) {
            e.preventDefault();
            e.stopPropagation();
            closeZenTemplatesModal();
          }
        }
      },
      true
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindGlobalTemplateEvents);
  } else {
    bindGlobalTemplateEvents();
  }

  window.ZenTemplates = {
    getAllTemplates,
    getTemplatesByType,
    getTemplateById,
    saveTemplate,
    deleteTemplate,
    importTemplatesFromBackup,
    isEditingTemplate,
    getEditingTemplateState,
    startTemplateEdit,
    saveActiveTemplateEdit,
    cancelTemplateEdit,
    createNoteFromTemplate,
    registerCurrentDocumentAsTemplate,
    triggerTemplateFileImport,
    openZenTemplatesModal,
    closeZenTemplatesModal,
    setTemplatesModalFilter,
    closeTemplateQuickPopover,
    handleNewNoteButtonClick,
    handleNewHwpxButtonClick,
  };

  window.openZenTemplatesModal = openZenTemplatesModal;
  window.closeZenTemplatesModal = closeZenTemplatesModal;
  window.handleNewNoteButtonClick = handleNewNoteButtonClick;
  window.handleNewHwpxButtonClick = handleNewHwpxButtonClick;
})();
