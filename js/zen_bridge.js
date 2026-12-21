// ============================================================================
// [V2.0.0] Zen Bridge: 1시간 무소음 자동 백업 · 일반 노트 일정관리 보내기 · 데스크톱 RPC
// (블랙홀 AI 포털 · ONNX NER · TimelyGPT/범정부 AI는 MY 일정관리 V2.0.0으로 이관됨)
// ============================================================================
(function () {
    'use strict';

    // ========================================================================
    // 1. 공통 환경 판별 유틸리티
    // ========================================================================
    function isDesktopWebViewEnv() {
        return !!(window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === "function");
    }

    function isMobileBrowserEnv() {
        if (isDesktopWebViewEnv()) return false;
        const ua = (navigator.userAgent || "").toLowerCase();
        if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/.test(ua)) return true;
        return !!(navigator.maxTouchPoints > 1 && window.innerWidth <= 900);
    }

    function pad2(n) {
        return String(n).padStart(2, "0");
    }

    function escapeHtmlStr(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // ========================================================================
    // 2. 1시간 주기 조용한 자동 전체 백업 (D:\MY_Apps\Backups\mynotes\ & 30일 자동 정리)
    // ========================================================================
    const AUTO_BACKUP_HANDLE_KEY = "auto_backup_dir";
    const AUTO_BACKUP_HASH_STORAGE_KEY = "zen_auto_backup_last_hash";
    const AUTO_BACKUP_TIME_STORAGE_KEY = "zen_auto_backup_last_at";
    const AUTO_BACKUP_INTERVAL_MS = 60 * 60 * 1000;
    const AUTO_BACKUP_RETENTION_DAYS = 30;

    let cachedAutoBackupDirHandle = null;
    let autoBackupInFlight = false;
    let pendingAutoBackupHash = "";
    let notesAutoBackupTimer = null;

    async function getStoredAutoBackupDirHandle() {
        if (cachedAutoBackupDirHandle) return cachedAutoBackupDirHandle;
        return new Promise((resolve) => {
            try {
                const req = indexedDB.open("zen_fs_db", 1);
                req.onupgradeneeded = (e) => {
                    const idb = e.target.result;
                    if (!idb.objectStoreNames.contains("handles")) {
                        idb.createObjectStore("handles");
                    }
                };
                req.onsuccess = (e) => {
                    try {
                        const idb = e.target.result;
                        const tx = idb.transaction("handles", "readonly");
                        const getReq = tx.objectStore("handles").get(AUTO_BACKUP_HANDLE_KEY);
                        getReq.onsuccess = () => {
                            cachedAutoBackupDirHandle = getReq.result || null;
                            resolve(cachedAutoBackupDirHandle);
                        };
                        getReq.onerror = () => resolve(null);
                    } catch {
                        resolve(null);
                    }
                };
                req.onerror = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
    }

    async function storeAutoBackupDirHandle(handle) {
        cachedAutoBackupDirHandle = handle || null;
        return new Promise((resolve) => {
            try {
                const req = indexedDB.open("zen_fs_db", 1);
                req.onupgradeneeded = (e) => {
                    const idb = e.target.result;
                    if (!idb.objectStoreNames.contains("handles")) {
                        idb.createObjectStore("handles");
                    }
                };
                req.onsuccess = (e) => {
                    try {
                        const idb = e.target.result;
                        const tx = idb.transaction("handles", "readwrite");
                        if (handle) {
                            tx.objectStore("handles").put(handle, AUTO_BACKUP_HANDLE_KEY);
                        } else {
                            tx.objectStore("handles").delete(AUTO_BACKUP_HANDLE_KEY);
                        }
                        tx.oncomplete = () => resolve(true);
                        tx.onerror = () => resolve(false);
                    } catch {
                        resolve(false);
                    }
                };
                req.onerror = () => resolve(false);
            } catch {
                resolve(false);
            }
        });
    }

    async function buildDeterministicNotesAutoBackupPayload() {
        if (typeof db === "undefined" || !db) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(["memos"], "readonly");
                const store = tx.objectStore("memos");
                const req = store.getAll();
                req.onsuccess = async (e) => {
                    const all = Array.isArray(e.target.result) ? e.target.result : [];
                    const activeMemos = all.filter((m) => m && !m.isDeleted && !m.isPermanentlyDeleted);
                    const itemById = new Map();
                    activeMemos.forEach((m) => {
                        if (m.id !== undefined && m.id !== null) itemById.set(m.id, m);
                    });

                    let latestUpdatedAt = 0;
                    const enriched = activeMemos
                        .map((m) => {
                            const clone = Object.assign({}, m);
                            if (clone.parentId !== null && clone.parentId !== undefined) {
                                const p = itemById.get(clone.parentId);
                                if (p && p.syncId && !clone.parentSyncId) {
                                    clone.parentSyncId = p.syncId;
                                }
                            }
                            const ts = Number(clone.updatedAt || clone.timestamp || 0);
                            if (Number.isFinite(ts) && ts > latestUpdatedAt) latestUpdatedAt = ts;
                            return clone;
                        })
                        .sort((a, b) => {
                            const ka = String(a.syncId || a.id || "");
                            const kb = String(b.syncId || b.id || "");
                            return ka.localeCompare(kb);
                        });

                    let tplList = [];
                    if (typeof window.ZenTemplates !== "undefined" && typeof window.ZenTemplates.getAllTemplates === "function") {
                        try {
                            tplList = await window.ZenTemplates.getAllTemplates();
                        } catch { }
                    }

                    resolve({
                        type: "ZenBackup",
                        schemaVersion: 2,
                        backupSource: "auto",
                        latestUpdatedAt: latestUpdatedAt,
                        data: enriched,
                        templates: tplList
                    });
                };
                req.onerror = () => resolve(null);
            } catch {
                resolve(null);
            }
        });
    }

    async function computeNotesSha256Hex(text) {
        try {
            if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
                const buf = new TextEncoder().encode(text);
                const digest = await window.crypto.subtle.digest("SHA-256", buf);
                return Array.from(new Uint8Array(digest))
                    .map((b) => b.toString(16).padStart(2, "0"))
                    .join("");
            }
        } catch { }
        let h1 = 0x811c9dc5;
        let h2 = 0x01000193;
        for (let i = 0; i < text.length; i++) {
            const ch = text.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
            h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b) >>> 0;
        }
        return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0") + "_" + text.length;
    }

    function formatNotesBackupTime(rawMs) {
        const ts = Number(rawMs);
        if (!Number.isFinite(ts) || ts <= 0) return "기록 없음";
        const d = new Date(ts);
        if (isNaN(d.getTime())) return "기록 없음";
        return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}. ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }

    async function runNotesAutoBackupInBrowserDir(dirHandle, payloadJson, payloadHash, force) {
        const existing = [];
        for await (const [name, entry] of dirHandle.entries()) {
            if (entry.kind === "file" && /^mynotes_backup_.*\.json$/i.test(name)) {
                try {
                    const file = await entry.getFile();
                    existing.push({ name, entry, lastModified: file.lastModified || 0 });
                } catch { }
            }
        }
        existing.sort((a, b) => (b.lastModified - a.lastModified) || b.name.localeCompare(a.name));

        if (!force && existing.length > 0) {
            const savedHash = localStorage.getItem(AUTO_BACKUP_HASH_STORAGE_KEY) || "";
            if (savedHash && savedHash === payloadHash) {
                return { ok: true, saved: false, reason: "unchanged" };
            }
            try {
                const latestText = await (await existing[0].entry.getFile()).text();
                const latestHash = await computeNotesSha256Hex(latestText);
                if (latestHash === payloadHash) {
                    localStorage.setItem(AUTO_BACKUP_HASH_STORAGE_KEY, payloadHash);
                    return { ok: true, saved: false, reason: "unchanged" };
                }
            } catch { }
        }

        const now = new Date();
        const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}_${pad2(now.getHours())}${pad2(now.getMinutes())}`;
        let fileName = `mynotes_backup_${stamp}.json`;
        const used = new Set(existing.map((x) => x.name));
        if (used.has(fileName)) {
            fileName = `mynotes_backup_${stamp}_${pad2(now.getSeconds())}${String(now.getMilliseconds()).padStart(3, "0")}.json`;
        }

        const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(new Blob([payloadJson], { type: "application/json;charset=utf-8" }));
        await writable.close();

        const cutoff = Date.now() - AUTO_BACKUP_RETENTION_DAYS * 24 * 60 * 60 * 1000;
        // 최신 생성본은 유지하고 나머지 중 30일 경과 백업만 삭제
        for (let i = 0; i < existing.length; i++) {
            const f = existing[i];
            if (f.lastModified > 0 && f.lastModified < cutoff) {
                try {
                    await dirHandle.removeEntry(f.name);
                } catch { }
            }
        }

        return { ok: true, saved: true };
    }

    async function runNotesSilentAutoBackup(force = false) {
        if (autoBackupInFlight) return { ok: false, skipped: true, reason: "busy" };
        if (!isDesktopWebViewEnv() && isMobileBrowserEnv()) {
            return { ok: false, skipped: true, reason: "mobile" };
        }
        if (typeof isAppScreenLocked === "function" && isAppScreenLocked()) {
            return { ok: false, skipped: true, reason: "locked" };
        }

        autoBackupInFlight = true;
        try {
            const payloadObj = await buildDeterministicNotesAutoBackupPayload();
            if (!payloadObj) return { ok: false, skipped: true, reason: "db_not_ready" };
            if (!Array.isArray(payloadObj.data) || payloadObj.data.length === 0) {
                return { ok: true, saved: false, reason: "empty" };
            }

            const payloadJson = JSON.stringify(payloadObj);
            const payloadHash = await computeNotesSha256Hex(payloadJson);
            const lastHash = localStorage.getItem(AUTO_BACKUP_HASH_STORAGE_KEY) || "";

            if (!force && lastHash && lastHash === payloadHash) {
                return { ok: true, saved: false, reason: "unchanged" };
            }

            if (isDesktopWebViewEnv()) {
                pendingAutoBackupHash = payloadHash;
                window.chrome.webview.postMessage(
                    JSON.stringify({
                        type: "autoBackupSnapshot",
                        payload: payloadJson,
                        manual: !!force
                    })
                );
                return { ok: true, pending: true };
            }

            if (typeof window.showDirectoryPicker !== "function") {
                if (force && typeof showToast === "function") {
                    showToast("이 브라우저는 폴더 자동 백업을 지원하지 않습니다. Export 또는 백업을 이용해 주세요.");
                }
                return { ok: false, skipped: true, reason: "unsupported" };
            }

            const dirHandle = await getStoredAutoBackupDirHandle();
            if (!dirHandle) {
                if (force && typeof showToast === "function") {
                    showToast("먼저 자동 백업 폴더를 선택해 주세요.");
                }
                return { ok: false, skipped: true, reason: "no_handle" };
            }

            let perm = "prompt";
            try {
                perm = await dirHandle.queryPermission({ mode: "readwrite" });
                if (perm !== "granted" && force) {
                    perm = await dirHandle.requestPermission({ mode: "readwrite" });
                }
            } catch {
                perm = "denied";
            }
            if (perm !== "granted") {
                if (force && typeof showToast === "function") {
                    showToast("자동 백업 폴더 쓰기 권한이 필요합니다. 폴더를 다시 선택해 주세요.");
                }
                return { ok: false, skipped: true, reason: "permission" };
            }

            const result = await runNotesAutoBackupInBrowserDir(dirHandle, payloadJson, payloadHash, force);
            localStorage.setItem(AUTO_BACKUP_HASH_STORAGE_KEY, payloadHash);
            if (result.saved) {
                localStorage.setItem(AUTO_BACKUP_TIME_STORAGE_KEY, String(Date.now()));
                if (force && typeof showToast === "function") {
                    showToast("자동 전체 백업 파일이 저장되었습니다.");
                }
            } else if (force && typeof showToast === "function") {
                showToast("변경 사항이 없어 기존 최신 백업이 유지됩니다.");
            }
            refreshNotesAutoBackupSettingsUI();
            return result;
        } catch (err) {
            if (force && typeof showToast === "function") {
                showToast("자동 백업 실행 중 오류가 발생했습니다.");
            }
            return { ok: false, error: String(err && err.message ? err.message : err) };
        } finally {
            autoBackupInFlight = false;
        }
    }

    async function pickNotesAutoBackupDirectory() {
        if (typeof window.showDirectoryPicker !== "function") {
            if (typeof showToast === "function") showToast("현재 브라우저에서는 폴더 지정 기능을 지원하지 않습니다.");
            return;
        }
        try {
            const handle = await window.showDirectoryPicker({ mode: "readwrite" });
            if (handle) {
                await storeAutoBackupDirHandle(handle);
                await refreshNotesAutoBackupSettingsUI();
                await runNotesSilentAutoBackup(true);
            }
        } catch (e) {
            if (e && e.name !== "AbortError" && typeof showToast === "function") {
                showToast("백업 폴더를 선택할 수 없습니다.");
            }
        }
    }

    function openNotesAutoBackupFolder() {
        if (isDesktopWebViewEnv()) {
            window.chrome.webview.postMessage(JSON.stringify({ type: "openAutoBackupFolder" }));
        } else {
            pickNotesAutoBackupDirectory();
        }
    }

    function runNotesAutoBackupNow() {
        return runNotesSilentAutoBackup(true);
    }

    async function refreshNotesAutoBackupSettingsUI() {
        const lastTimeEl = document.getElementById("setting-auto-backup-last-at");
        if (lastTimeEl) {
            lastTimeEl.textContent = "최근: " + formatNotesBackupTime(localStorage.getItem(AUTO_BACKUP_TIME_STORAGE_KEY));
        }

        const desktopControls = document.getElementById("setting-auto-backup-desktop-row");
        const browserControls = document.getElementById("setting-auto-backup-browser-row");
        const mobileNote = document.getElementById("setting-auto-backup-mobile-note");
        const statusBadge = document.getElementById("setting-auto-backup-folder-status");

        const isDesktop = isDesktopWebViewEnv();
        const isMobile = !isDesktop && isMobileBrowserEnv();

        if (desktopControls) desktopControls.style.display = isDesktop ? "flex" : "none";
        if (browserControls) browserControls.style.display = !isDesktop && !isMobile ? "flex" : "none";
        if (mobileNote) mobileNote.style.display = isMobile ? "block" : "none";

        if (!isDesktop && !isMobile && statusBadge) {
            const h = await getStoredAutoBackupDirHandle();
            if (!h) {
                statusBadge.textContent = "폴더 미지정 (선택 필요)";
            } else {
                let perm = "prompt";
                try {
                    perm = await h.queryPermission({ mode: "readwrite" });
                } catch { }
                statusBadge.textContent = perm === "granted"
                    ? `연결됨: ${h.name}`
                    : `${h.name} (권한 확인 필요)`;
            }
        }
    }

    function bindDesktopAutoBackupListener() {
        if (!isDesktopWebViewEnv() || window._zenAutoBackupMsgBound) return;
        window._zenAutoBackupMsgBound = true;
        window.chrome.webview.addEventListener("message", (event) => {
            try {
                const payload = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
                if (!payload || payload.type !== "autoBackupResult") return;
                if (payload.ok) {
                    if (pendingAutoBackupHash) {
                        localStorage.setItem(AUTO_BACKUP_HASH_STORAGE_KEY, pendingAutoBackupHash);
                    }
                    if (payload.saved) {
                        localStorage.setItem(AUTO_BACKUP_TIME_STORAGE_KEY, String(payload.timestamp || Date.now()));
                        if (payload.manual && typeof showToast === "function") {
                            showToast("자동 전체 백업이 완료되었습니다. (D:\\MY_Apps\\Backups\\mynotes)");
                        }
                    } else if (payload.manual && typeof showToast === "function") {
                        showToast("변경 사항이 없어 기존 최신 백업이 유지됩니다.");
                    }
                    refreshNotesAutoBackupSettingsUI();
                } else if (payload.manual && typeof showToast === "function") {
                    showToast("자동 백업 오류: " + (payload.message || "알 수 없는 오류"));
                }
            } catch { }
        });
    }

    function initNotesAutoBackupScheduler() {
        bindDesktopAutoBackupListener();
        if (notesAutoBackupTimer) return;

        setTimeout(() => {
            runNotesSilentAutoBackup(false);
        }, 15000);

        notesAutoBackupTimer = setInterval(() => {
            runNotesSilentAutoBackup(false);
        }, AUTO_BACKUP_INTERVAL_MS);

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                const last = Number(localStorage.getItem(AUTO_BACKUP_TIME_STORAGE_KEY) || 0);
                if (!last || Date.now() - last >= AUTO_BACKUP_INTERVAL_MS) {
                    runNotesSilentAutoBackup(false);
                }
            }
        });
    }


    // ========================================================================
    // 4. MY 일정관리로 보내기 모달 (노트 본문 표 · 그림 · 코드블록 · 인용구 100% 그대로 복사/전송)
    // ========================================================================
    let stsSnapshot = null;
    let stsMultiModeActive = false;
    let lastBlackHoleScheduleMeta = { memoId: null, title: "", events: [] };
    let bhAutoScheduleTimer = null;

    function getLocalTodayIso() {
        const d = new Date();
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }

    function getLocalTodayCompact() {
        const d = new Date();
        return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
    }

    function getCleanQuillElementHtml(rootEl) {
        if (!rootEl) return "";
        const clone = rootEl.cloneNode(true);
        clone.querySelectorAll("img.zen-img-multi-selected").forEach((img) => {
            img.classList.remove("zen-img-multi-selected");
            if (img.classList.length === 0) img.removeAttribute("class");
        });
        clone.querySelectorAll("select.ql-ui").forEach((sel) => {
            const val = sel.value;
            sel.querySelectorAll("option").forEach((opt) => {
                if (opt.value === val) opt.setAttribute("selected", "selected");
                else opt.removeAttribute("selected");
            });
        });
        return clone.innerHTML;
    }

    function detectScheduleDateFromNote(title, plainText) {
        const deadlineTag = (title || "").match(/\((\d{4})(\d{2})(\d{2})까지\)/);
        if (deadlineTag) {
            return `${deadlineTag[1]}-${deadlineTag[2]}-${deadlineTag[3]}`;
        }
        const combined = `${title || ""}\n${plainText || ""}`;
        const explicitMatch = combined.match(/(\d{4})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})일?\s*(?:(?:\([일월화수목금토]\))|[일월화수목금토]요일)?\s*(?:\d{1,2}:\d{2})?\s*(?:까지|마감|기한|제출)/);
        if (explicitMatch) {
            return `${explicitMatch[1]}-${pad2(explicitMatch[2])}-${pad2(explicitMatch[3])}`;
        }
        const ymdMatch = combined.match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/);
        if (ymdMatch) {
            return `${ymdMatch[1]}-${pad2(ymdMatch[2])}-${pad2(ymdMatch[3])}`;
        }
        return "";
    }

    function extractTimeTokenFromSnippet(snippet) {
        const text = String(snippet || "");
        if (!text) return "";
        const m = text.match(/(?:오전|오후)?\s*(?<!\d)(\d{1,2})\s*:\s*(\d{2})(?!\d)|(?:오전|오후)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/);
        if (!m) return "";
        let h = parseInt(m[1] || m[3], 10);
        const min = parseInt(m[2] || m[4] || "0", 10);
        if (isNaN(h) || isNaN(min) || min < 0 || min > 59) return "";
        if (/오후/.test(m[0]) && h >= 1 && h <= 11) h += 12;
        if (/오전/.test(m[0]) && h === 12) h = 0;
        if (h < 0 || h > 23) return "";
        return `${pad2(h)}:${pad2(min)}`;
    }

    function detectScheduleTimeFromNote(rootEl, plainText, detectedDate) {
        const timeHeaderRe = /^(?:일정\s*\/\s*기한|일시|기한|마감\s*일시|마감일|시간)$/;
        if (rootEl) {
            const tables = Array.from(rootEl.querySelectorAll("table"));
            for (const tbl of tables) {
                const rows = Array.from(tbl.querySelectorAll("tr"));
                for (let r = 0; r < rows.length; r++) {
                    const rowCells = Array.from(rows[r].querySelectorAll("td, th"));
                    for (let c = 0; c < rowCells.length; c++) {
                        const cell = rowCells[c];
                        const label = (cell.textContent || "").replace(/\s+/g, " ").trim();
                        if (!timeHeaderRe.test(label)) continue;

                        const nextRow = rows[r + 1];
                        const isColumnHeaderRow =
                            !!nextRow &&
                            (rowCells.length >= 3 || cell.tagName === "TH" || !!cell.querySelector("strong"));
                        if (isColumnHeaderRow) {
                            const belowCells = Array.from(nextRow.querySelectorAll("td, th"));
                            if (belowCells[c]) {
                                const t = extractTimeTokenFromSnippet(belowCells[c].textContent || "");
                                if (t) return t;
                            }
                            continue;
                        }

                        if (rowCells.length === 2 && c === 0 && rowCells[1]) {
                            const t = extractTimeTokenFromSnippet(rowCells[1].textContent || "");
                            if (t) return t;
                        }
                    }
                }
            }
        }

        if (!detectedDate) return "";

        const text = String(plainText || "");
        const afterDateMatch = text.match(/\d{4}\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}일?(?:\s*(?:\([일월화수목금토]\)|[일월화수목금토]요일))?\s*(?:(?:오전|오후)\s*)?(?:(?<!\d)\d{1,2}\s*:\s*\d{2}(?!\d)|\d{1,2}\s*시(?:\s*\d{1,2}\s*분)?)/);
        if (afterDateMatch) {
            const t = extractTimeTokenFromSnippet(afterDateMatch[0]);
            if (t) return t;
        }

        const labelMatch = text.match(/(?:일시|시간|마감|기한|개최|회의|제출)\s*[:：]\s*[^\r\n]{0,30}/);
        if (labelMatch) {
            const t = extractTimeTokenFromSnippet(labelMatch[0]);
            if (t) return t;
        }

        const deadlineMatch = text.match(/(?:(?:오전|오후)\s*)?(?:(?<!\d)\d{1,2}\s*:\s*\d{2}(?!\d)|\d{1,2}\s*시(?:\s*\d{1,2}\s*분)?)\s*(?:까지|마감|시작|예정|개최|제출)/);
        if (deadlineMatch) {
            const t = extractTimeTokenFromSnippet(deadlineMatch[0]);
            if (t) return t;
        }

        return "";
    }

    function detectScheduleTimeFromText(plainText) {
        return detectScheduleTimeFromNote(null, plainText, "1");
    }

    function detectScheduleLocationFromNote(rootEl, plainText) {
        const locationLabelRe = /^(?:제출처|장소\s*\/\s*제출처|장소|수신처|제출\s*기관|담당\s*부서)$/;
        const headerIgnoreRe = /^(?:문서명|일정\s*\/\s*기한|핵심\s*내용|제출처|장소\s*\/\s*제출처|장소|수신처|제출\s*기관|담당\s*부서)$/;
        if (rootEl) {
            const tables = Array.from(rootEl.querySelectorAll("table"));
            for (const tbl of tables) {
                const rows = Array.from(tbl.querySelectorAll("tr"));
                for (let r = 0; r < rows.length; r++) {
                    const rowCells = Array.from(rows[r].querySelectorAll("td, th"));
                    for (let c = 0; c < rowCells.length; c++) {
                        const cell = rowCells[c];
                        const label = (cell.textContent || "").replace(/\s+/g, " ").trim();
                        if (!locationLabelRe.test(label)) continue;

                        const nextRow = rows[r + 1];
                        const isColumnHeaderRow =
                            !!nextRow &&
                            (rowCells.length >= 3 || cell.tagName === "TH" || !!cell.querySelector("strong"));
                        if (isColumnHeaderRow) {
                            const belowCells = Array.from(nextRow.querySelectorAll("td, th"));
                            if (belowCells[c]) {
                                const belowVal = (belowCells[c].textContent || "").replace(/\s+/g, " ").trim();
                                if (belowVal && belowVal !== "-" && !headerIgnoreRe.test(belowVal)) {
                                    return belowVal.slice(0, 80);
                                }
                            }
                            continue;
                        }

                        if (rowCells.length === 2 && c === 0 && rowCells[1]) {
                            const sideVal = (rowCells[1].textContent || "").replace(/\s+/g, " ").trim();
                            if (sideVal && sideVal !== "-" && !headerIgnoreRe.test(sideVal)) {
                                return sideVal.slice(0, 80);
                            }
                        }
                    }
                }
            }
        }
        const m = (plainText || "").match(/(?:제출처|장소\s*\/\s*제출처|장소|수신처|제출\s*기관)\s*[:：]\s*([^\r\n|]+)/);
        if (m && m[1]) {
            const cleaned = m[1].trim();
            if (cleaned && cleaned !== "-") return cleaned.slice(0, 80);
        }
        return "";
    }

    function formatIsoToKoreanScheduleDate(dateStr) {
        const s = String(dateStr || "").trim();
        if (!s) return "";
        let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (!m) m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
        if (!m) m = s.match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/);
        if (!m) return s;
        return `${m[1]}년 ${pad2(parseInt(m[2], 10))}월 ${pad2(parseInt(m[3], 10))}일`;
    }

    function parseKoreanScheduleDateToIso(dateStr) {
        const s = String(dateStr || "").trim();
        if (!s) return "";
        let yyyy = 0, mm = 0, dd = 0;
        let m = s.match(/^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?$/);
        if (!m) m = s.match(/^(\d{4})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})$/);
        if (!m) m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
        if (!m) return "";
        yyyy = parseInt(m[1], 10);
        mm = parseInt(m[2], 10);
        dd = parseInt(m[3], 10);
        if (yyyy < 1900 || yyyy > 2199 || mm < 1 || mm > 12 || dd < 1 || dd > 31) return "";
        const dt = new Date(yyyy, mm - 1, dd);
        if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return "";
        return `${yyyy}-${pad2(mm)}-${pad2(dd)}`;
    }

    function normalizeSmartScheduleDateInput(el) {
        if (!el) return;
        const raw = String(el.value || "");
        const prev = String(el._prevDateVal || "");
        let digits = raw.replace(/\D/g, "").slice(0, 8);

        // 백스페이스로 '년'/'월'/'일'/공백 단위 문자가 지워졌을 때 직전 숫자도 함께 삭제해 삭제 막힘 방지
        if (raw.length < prev.length && digits.length > 0 && digits.length === prev.replace(/\D/g, "").length) {
            digits = digits.slice(0, -1);
        }

        let formatted = "";
        if (digits.length === 0) {
            formatted = "";
        } else if (digits.length < 4) {
            formatted = digits;
        } else if (digits.length === 4) {
            formatted = `${digits}년 `;
        } else if (digits.length < 6) {
            formatted = `${digits.slice(0, 4)}년 ${digits.slice(4)}`;
        } else if (digits.length === 6) {
            formatted = `${digits.slice(0, 4)}년 ${digits.slice(4, 6)}월 `;
        } else if (digits.length < 8) {
            formatted = `${digits.slice(0, 4)}년 ${digits.slice(4, 6)}월 ${digits.slice(6)}`;
        } else {
            formatted = `${digits.slice(0, 4)}년 ${digits.slice(4, 6)}월 ${digits.slice(6, 8)}일`;
        }

        if (el.value !== formatted) {
            el.value = formatted;
        }
        el._prevDateVal = formatted;
    }

    function openNativeScheduleDatePicker(textInputId, pickerId) {
        const textEl = document.getElementById(textInputId);
        const pickerEl = document.getElementById(pickerId);
        if (!pickerEl) return;

        const isoVal = textEl ? parseKoreanScheduleDateToIso(textEl.value) : "";
        pickerEl.value = isoVal || "";

        try {
            if (typeof pickerEl.showPicker === "function") {
                pickerEl.showPicker();
                return;
            }
        } catch { }

        try {
            pickerEl.focus();
            pickerEl.click();
        } catch { }
    }

    function applyNativeScheduleDatePicker(textInputId, pickerEl) {
        if (!pickerEl) return;
        const isoVal = String(pickerEl.value || "").trim();
        const textEl = document.getElementById(textInputId);
        if (!textEl) return;

        if (!isoVal) {
            textEl.value = "";
            textEl._prevDateVal = "";
            return;
        }

        const formatted = formatIsoToKoreanScheduleDate(isoVal);
        textEl.value = formatted;
        textEl._prevDateVal = formatted;

        if (textInputId === "sts-start-date") {
            const dueEl = document.getElementById("sts-due-date");
            if (dueEl) {
                const dueIso = parseKoreanScheduleDateToIso(dueEl.value);
                if (!dueIso || dueIso < isoVal) {
                    dueEl.value = formatted;
                    dueEl._prevDateVal = formatted;
                }
            }
        }
    }

    function normalizeSmartScheduleTimeInput(el) {
        if (!el) return;
        const digits = (el.value || "").replace(/\D/g, "").slice(0, 4);
        if (digits.length === 4) {
            const hh = parseInt(digits.slice(0, 2), 10);
            const mm = parseInt(digits.slice(2, 4), 10);
            if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
                el.value = `${pad2(hh)}:${pad2(mm)}`;
            }
        }
    }

    function syncStsCustomReminderInputState(el) {
        if (!el) return;
        el.classList.toggle("has-value", Boolean(String(el.value || "").trim()));
    }

    function parseCustomDayReminderInput(raw) {
        const text = String(raw || "").trim();
        if (!text) return { ok: true, days: [], sameDayAlert: false };
        const tokens = text.split(",").map((t) => t.trim()).filter(Boolean);
        const daySet = new Set();
        let sameDayAlert = false;
        for (const token of tokens) {
            if (/^당일(?:\s*알림)?$/.test(token)) {
                sameDayAlert = true;
                continue;
            }
            const m = token.match(/^(\d+)\s*(?:일(?:\s*전)?)?$/);
            if (!m) {
                return { ok: false, invalidToken: token };
            }
            const n = parseInt(m[1], 10);
            if (!Number.isFinite(n) || n < 0 || n > 3650) {
                return { ok: false, invalidToken: token };
            }
            if (n === 0) {
                sameDayAlert = true;
            } else {
                daySet.add(n);
            }
        }
        return {
            ok: true,
            days: Array.from(daySet).sort((a, b) => a - b),
            sameDayAlert
        };
    }

    function parseCustomHourReminderInput(raw) {
        const text = String(raw || "").trim();
        if (!text) return { ok: true, minutes: [] };
        const tokens = text.split(",").map((t) => t.trim()).filter(Boolean);
        const minSet = new Set();
        for (const token of tokens) {
            const s = token.replace(/\s*전$/, "").trim();
            if (!s) return { ok: false, invalidToken: token };

            let totalMin = NaN;
            let m = s.match(/^(\d+(?:\.\d+)?)\s*(?:시간|시|h)\s*(\d+(?:\.\d+)?)\s*(?:분|m)?$/i);
            if (m) {
                totalMin = Math.round(parseFloat(m[1]) * 60 + parseFloat(m[2]));
            } else if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:시간|시|h)$/i))) {
                totalMin = Math.round(parseFloat(m[1]) * 60);
            } else if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:분|m)?$/i))) {
                totalMin = Math.round(parseFloat(m[1]));
            }

            if (!Number.isFinite(totalMin) || totalMin <= 0) {
                return { ok: false, invalidToken: token };
            }
            minSet.add(totalMin);
        }
        return {
            ok: true,
            minutes: Array.from(minSet).sort((a, b) => b - a)
        };
    }

    function bindStsInputAutoSelectEvents() {
        const ids = [
            "sts-title-input",
            "sts-start-date",
            "sts-due-date",
            "sts-time-input",
            "sts-location-input",
            "sts-custom-day-rem",
            "sts-custom-hour-rem"
        ];
        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (!el || el._stsAutoSelectBound) return;
            el._stsAutoSelectBound = true;
            if (id === "sts-custom-day-rem" || id === "sts-custom-hour-rem") {
                el.addEventListener("input", () => syncStsCustomReminderInputState(el));
            }
            el.addEventListener("focus", () => {
                el._stsJustFocused = true;
                setTimeout(() => {
                    try { el.select(); } catch { }
                }, 0);
            });
            el.addEventListener("mouseup", (e) => {
                if (el._stsJustFocused) {
                    e.preventDefault();
                    el._stsJustFocused = false;
                    try { el.select(); } catch { }
                }
            });
            el.addEventListener("blur", () => {
                el._stsJustFocused = false;
            });
        });
    }

    function bindStsRichEditorEvents() {
        const elMemoEditor = document.getElementById("sts-memo-editor");
        if (!elMemoEditor || elMemoEditor._stsBound) return;
        elMemoEditor._stsBound = true;
        elMemoEditor.addEventListener("click", (e) => {
            const uiSpan = e.target.closest("li[data-list] > .ql-ui");
            if (uiSpan) {
                const li = uiSpan.parentElement;
                const cur = li.getAttribute("data-list");
                if (cur === "checked" || cur === "unchecked") {
                    li.setAttribute("data-list", cur === "checked" ? "unchecked" : "checked");
                    e.preventDefault();
                }
                return;
            }

            const anchor = e.target.closest("a");
            if (!anchor) return;
            const rawHref = (anchor.getAttribute("href") || "").trim();
            if (!rawHref) return;

            e.preventDefault();
            e.stopPropagation();

            if (typeof openLocalOrExternalLink === "function" && openLocalOrExternalLink(rawHref)) {
                return;
            }
            if (isDesktopWebViewEnv()) {
                try {
                    window.chrome.webview.postMessage(JSON.stringify({ type: "openExternalUrl", url: rawHref }));
                } catch { }
                return;
            }
            if (/^(https?:\/\/|mailto:)/i.test(rawHref)) {
                window.open(rawHref, "_blank", "noopener,noreferrer");
                return;
            }
            if (typeof showToast === "function") {
                showToast("로컬 파일 및 폴더 열기는 데스크톱 MY 노트 앱에서 지원됩니다.");
            }
        });
    }

    function cancelPendingBlackHoleAutoSchedule() {
        if (bhAutoScheduleTimer) {
            clearTimeout(bhAutoScheduleTimer);
            bhAutoScheduleTimer = null;
        }
    }

    function openSendToScheduleModal() {
        cancelPendingBlackHoleAutoSchedule();
        if (typeof isAppScreenLocked === "function" && isAppScreenLocked()) {
            return;
        }
        const modal = document.getElementById("send-to-schedule-modal");
        if (!modal) return;

        bindStsRichEditorEvents();
        bindStsInputAutoSelectEvents();

        const titleInputEl = document.getElementById("memo-title-input");
        const rawTitle = (titleInputEl ? titleInputEl.value : "").trim() || "제목 없는 일정";
        const isHwpxDoc = typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx";
        const hasQuill = typeof quill !== "undefined" && quill && quill.root;
        let rawHtml = "";
        let plainText = "";
        if (isHwpxDoc && typeof window.ZenHwpxEditor !== "undefined") {
            rawHtml = window.ZenHwpxEditor.exportCurrentHtml() || "";
            plainText = (window.ZenHwpxEditor.getCurrentPlainText() || "").replace(/\n+$/, "");
        } else if (hasQuill) {
            rawHtml = getCleanQuillElementHtml(quill.root);
            plainText = (quill.getText() || "").replace(/\n+$/, "");
        }
        const tempNode = isHwpxDoc ? (() => { const d = document.createElement("div"); d.innerHTML = rawHtml; return d; })() : (hasQuill ? quill.root : null);
        const detectedDate = detectScheduleDateFromNote(rawTitle, plainText);
        const detectedTime = detectScheduleTimeFromNote(tempNode, plainText, detectedDate);
        const detectedLocation = detectScheduleLocationFromNote(tempNode, plainText);

        stsSnapshot = {
            rawTitle,
            rawHtml,
            plainText
        };

        const elTitle = document.getElementById("sts-title-input");
        const elStart = document.getElementById("sts-start-date");
        const elDue = document.getElementById("sts-due-date");
        const elTime = document.getElementById("sts-time-input");
        const elLoc = document.getElementById("sts-location-input");
        const elPri = document.getElementById("sts-priority-select");
        const elMemoEditor = document.getElementById("sts-memo-editor");

        const curYearPh = `${new Date().getFullYear()}년 01월 01일`;
        const formattedDetectedDate = detectedDate ? formatIsoToKoreanScheduleDate(detectedDate) : "";

        if (elTitle) elTitle.value = rawTitle;
        if (elStart) {
            elStart.placeholder = curYearPh;
            elStart.value = formattedDetectedDate;
            elStart._prevDateVal = formattedDetectedDate;
        }
        if (elDue) {
            elDue.placeholder = curYearPh;
            elDue.value = formattedDetectedDate;
            elDue._prevDateVal = formattedDetectedDate;
        }
        if (elTime) {
            elTime.placeholder = "09:10";
            elTime.value = detectedTime;
        }
        if (elLoc) elLoc.value = detectedLocation;
        if (elPri) elPri.value = "Normal";
        if (elMemoEditor) {
            elMemoEditor.innerHTML = rawHtml && rawHtml.trim() ? rawHtml : "<p><br></p>";
            const wrap = elMemoEditor.parentElement;
            if (wrap) wrap.scrollTop = 0;
        }

        modal.querySelectorAll('input[name="sts-rem"]').forEach((chk) => {
            chk.checked = false;
        });
        const elCustomDayRem = document.getElementById("sts-custom-day-rem");
        const elCustomHourRem = document.getElementById("sts-custom-hour-rem");
        if (elCustomDayRem) {
            elCustomDayRem.value = "";
            syncStsCustomReminderInputState(elCustomDayRem);
        }
        if (elCustomHourRem) {
            elCustomHourRem.value = "";
            syncStsCustomReminderInputState(elCustomHourRem);
        }

        const multiEvents = resolveMultiScheduleEventsForActiveNote(rawTitle, plainText, detectedDate);
        if (multiEvents.length >= 2) {
            renderStsMultiEventsList(multiEvents, detectedDate);
            setStsMultiModeLayout(true);
        } else {
            renderStsMultiEventsList([], detectedDate);
            setStsMultiModeLayout(false);
        }

        modal.style.display = "flex";
        if (typeof window.dismissMobileKeyboardForModal === "function") {
            window.dismissMobileKeyboardForModal();
        }
        try {
            history.pushState({ modal: "send-to-schedule" }, "");
        } catch { }
        if (!(typeof window.isMobileNoAutoFocus === "function" && window.isMobileNoAutoFocus())) {
            setTimeout(() => {
                if (stsMultiModeActive) {
                    const firstTitle = document.querySelector("#sts-multi-events-list .zen-sts-event-title");
                    if (firstTitle) firstTitle.focus();
                } else if (elTitle) {
                    elTitle.focus();
                }
            }, 40);
        }
    }

    function parseEventDeadlineToIso(deadlineStr, fallbackDateIso = "") {
        const s = String(deadlineStr || "").trim();
        if (s) {
            const directKor = parseKoreanScheduleDateToIso(s);
            if (directKor) return directKor;
            const detected = detectScheduleDateFromNote("", s);
            if (detected) return detected;
            const md = s.match(/(\d{1,2})\s*[./월]\s*(\d{1,2})\s*일?/);
            if (md) {
                const yr = new Date().getFullYear();
                const mm = parseInt(md[1], 10);
                const dd = parseInt(md[2], 10);
                if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
                    return `${yr}-${pad2(mm)}-${pad2(dd)}`;
                }
            }
        }
        return fallbackDateIso || "";
    }

    function extractDetailScheduleEventsFromPlainText(rawTitle, plainText) {
        const lines = String(plainText || "").split(/\r?\n/);
        const results = [];
        for (const rawLine of lines) {
            const m = rawLine.trim().match(/^\[세부 일정\s*\d+\]\s*(.+)$/);
            if (!m || !m[1]) continue;
            const parts = m[1].split("|").map((p) => p.trim()).filter(Boolean);
            let evTitle = "";
            let deadlineRaw = "";
            let location = "";
            const detailParts = [];
            for (const part of parts) {
                const dueMatch = part.match(/^마감\s*[:：]\s*(.+)$/);
                if (dueMatch) {
                    deadlineRaw = dueMatch[1].trim();
                    continue;
                }
                const locMatch = part.match(/^제출처\s*[:：]\s*(.+)$/);
                if (locMatch) {
                    location = locMatch[1].trim();
                    continue;
                }
                if (!evTitle) {
                    evTitle = part;
                } else {
                    detailParts.push(part);
                }
            }
            const dueDate = parseEventDeadlineToIso(deadlineRaw, "");
            const time = extractTimeTokenFromSnippet(deadlineRaw || detailParts.join(" "));
            const finalTitle = evTitle || `${rawTitle} (${deadlineRaw || `일정 ${results.length + 1}`})`;
            results.push({
                title: finalTitle,
                dueDate,
                time,
                location,
                details: detailParts.join(" | ")
            });
        }
        return results;
    }

    function resolveMultiScheduleEventsForActiveNote(rawTitle, plainText, detectedDate) {
        const activeId = typeof currentMemoId !== "undefined" ? currentMemoId : null;
        const cleanTitle = String(rawTitle || "").trim();
        let sourceEvents = [];
        if (
            null &&
            Array.isArray(null.events) &&
            null.events.length >= 2 &&
            ((activeId && null.memoId && activeId === null.memoId) ||
             (cleanTitle && null.title === cleanTitle))
        ) {
            sourceEvents = null.events;
        } else {
            sourceEvents = extractDetailScheduleEventsFromPlainText(cleanTitle, plainText);
        }

        if (!Array.isArray(sourceEvents) || sourceEvents.length < 2) return [];
        return sourceEvents.map((ev, idx) => ({
            title: String((ev && ev.title) || cleanTitle || `세부 일정 ${idx + 1}`).trim(),
            dueDate: String((ev && ev.dueDate) || detectedDate || "").trim(),
            time: String((ev && ev.time) || "").trim(),
            location: String((ev && ev.location) || "").trim(),
            details: String((ev && ev.details) || "").trim()
        }));
    }

    function renderStsMultiEventsList(events, fallbackDateIso = "") {
        const listEl = document.getElementById("sts-multi-events-list");
        if (!listEl) return;
        listEl.innerHTML = "";
        if (!Array.isArray(events) || events.length === 0) return;

        const curYearPh = `${new Date().getFullYear()}년 01월 01일`;
        events.forEach((ev, idx) => {
            const row = document.createElement("div");
            row.className = "zen-sts-event-row";
            row.dataset.time = ev.time || "";
            row.dataset.location = ev.location || "";
            row.dataset.idx = String(idx);

            const mainRow = document.createElement("div");
            mainRow.className = "zen-sts-event-main";

            const chk = document.createElement("input");
            chk.type = "checkbox";
            chk.className = "zen-sts-event-check";
            chk.checked = true;
            chk.setAttribute("aria-label", `세부 일정 ${idx + 1} 선택`);
            chk.addEventListener("change", () => {
                row.classList.toggle("is-unchecked", !chk.checked);
                syncStsMultiEventsUI();
            });

            const titleInput = document.createElement("input");
            titleInput.type = "text";
            titleInput.className = "zen-sts-input zen-sts-event-title";
            titleInput.value = ev.title || `세부 일정 ${idx + 1}`;
            titleInput.placeholder = `일정 ${idx + 1} 제목`;

            const dateInput = document.createElement("input");
            dateInput.type = "text";
            dateInput.className = "zen-sts-input zen-sts-event-date";
            dateInput.setAttribute("inputmode", "numeric");
            dateInput.maxLength = 16;
            dateInput.placeholder = curYearPh;
            const formattedDate = ev.dueDate
                ? formatIsoToKoreanScheduleDate(ev.dueDate)
                : (fallbackDateIso ? formatIsoToKoreanScheduleDate(fallbackDateIso) : "");
            dateInput.value = formattedDate;
            dateInput._prevDateVal = formattedDate;
            dateInput.addEventListener("input", () => normalizeSmartScheduleDateInput(dateInput));

            mainRow.appendChild(chk);
            mainRow.appendChild(titleInput);
            mainRow.appendChild(dateInput);
            row.appendChild(mainRow);

            const metaParts = [];
            if (ev.location) metaParts.push(`제출처: ${ev.location}`);
            if (ev.time) metaParts.push(`시간: ${ev.time}`);
            if (ev.details) metaParts.push(ev.details);
            if (metaParts.length > 0) {
                const metaEl = document.createElement("div");
                metaEl.className = "zen-sts-event-meta";
                metaEl.textContent = metaParts.join(" · ");
                row.appendChild(metaEl);
            }

            listEl.appendChild(row);
        });
    }

    function syncStsMultiEventsUI() {
        const sectionEl = document.getElementById("sts-multi-events-section");
        const countEl = document.getElementById("sts-multi-events-count");
        const toggleBtn = document.getElementById("sts-multi-toggle-all-btn");
        const submitBtn = document.getElementById("sts-submit-btn");
        if (!stsMultiModeActive) {
            if (sectionEl) sectionEl.style.display = "none";
            if (submitBtn) submitBtn.textContent = "일정관리로 보내기";
            return;
        }
        const checks = Array.from(document.querySelectorAll("#sts-multi-events-list .zen-sts-event-check"));
        const total = checks.length;
        const checkedCount = checks.filter((c) => c.checked).length;
        if (countEl) {
            countEl.textContent = `${checkedCount} / ${total}건 선택`;
        }
        if (toggleBtn) {
            toggleBtn.textContent = (total > 0 && checkedCount === total) ? "전체 해제" : "전체 선택";
        }
        if (submitBtn) {
            submitBtn.textContent = checkedCount >= 2
                ? `일정관리로 보내기 (${checkedCount}건)`
                : "일정관리로 보내기";
        }
    }

    function setStsMultiModeLayout(active) {
        stsMultiModeActive = Boolean(active);
        const sectionEl = document.getElementById("sts-multi-events-section");
        const rowTopEl = document.getElementById("sts-row-top");
        const titleFieldEl = document.getElementById("sts-title-field");
        const datesRowEl = document.getElementById("sts-dates-row");
        const locationRowEl = document.getElementById("sts-location-row");
        if (sectionEl) sectionEl.style.display = stsMultiModeActive ? "flex" : "none";
        if (rowTopEl) rowTopEl.classList.toggle("is-multi-mode", stsMultiModeActive);
        if (titleFieldEl) titleFieldEl.style.display = stsMultiModeActive ? "none" : "";
        if (datesRowEl) datesRowEl.style.display = stsMultiModeActive ? "none" : "";
        if (locationRowEl) locationRowEl.style.display = stsMultiModeActive ? "none" : "";
        syncStsMultiEventsUI();
    }

    function toggleAllStsMultiEvents() {
        const checks = Array.from(document.querySelectorAll("#sts-multi-events-list .zen-sts-event-check"));
        if (checks.length === 0) return;
        const allChecked = checks.every((c) => c.checked);
        const nextChecked = !allChecked;
        checks.forEach((chk) => {
            chk.checked = nextChecked;
            const row = chk.closest(".zen-sts-event-row");
            if (row) row.classList.toggle("is-unchecked", !nextChecked);
        });
        syncStsMultiEventsUI();
    }

    function switchStsToSingleMode() {
        setStsMultiModeLayout(false);
        const elTitle = document.getElementById("sts-title-input");
        if (elTitle) elTitle.focus();
    }

    function closeSendToScheduleModal(fromPopstate = false) {
        if (bhAutoScheduleTimer) {
            clearTimeout(bhAutoScheduleTimer);
            bhAutoScheduleTimer = null;
        }
        const modal = document.getElementById("send-to-schedule-modal");
        if (modal && modal.style.display === "flex") {
            modal.style.display = "none";
            if (!fromPopstate && window.history.state && window.history.state.modal === "send-to-schedule") {
                if (typeof programmaticBackCount !== "undefined") programmaticBackCount++;
                try {
                    window.history.back();
                } catch { }
            }
        }
    }

    function collectSendToSchedulePayload() {
        const priority = document.getElementById("sts-priority-select")?.value || "Normal";
        const elMemoEditor = document.getElementById("sts-memo-editor");
        const daySet = new Set();
        const hourSet = new Set();
        document.querySelectorAll('#send-to-schedule-modal input[name="sts-rem"]:checked').forEach((chk) => {
            const v = chk.value;
            if (v === "3" || v === "5") {
                daySet.add(parseInt(v, 10));
            } else if (v === "h2") {
                hourSet.add(120);
            } else if (v === "h1") {
                hourSet.add(60);
            }
        });

        const elCustomDayRem = document.getElementById("sts-custom-day-rem");
        const dayParsed = parseCustomDayReminderInput(elCustomDayRem ? elCustomDayRem.value : "");
        if (!dayParsed.ok) {
            if (typeof showToast === "function") showToast("일수 알림 형식을 확인해 주세요. (예: 7, 10)");
            elCustomDayRem?.focus();
            return null;
        }
        dayParsed.days.forEach((d) => daySet.add(d));
        const sameDayAlert = Boolean(dayParsed.sameDayAlert);

        const elCustomHourRem = document.getElementById("sts-custom-hour-rem");
        const hourParsed = parseCustomHourReminderInput(elCustomHourRem ? elCustomHourRem.value : "");
        if (!hourParsed.ok) {
            if (typeof showToast === "function") showToast("시간 알림 형식을 확인해 주세요. (예: 1시간 30분 / 복수는 쉼표 구분: 1시간, 30분)");
            elCustomHourRem?.focus();
            return null;
        }
        hourParsed.minutes.forEach((m) => hourSet.add(m));

        const reminders = Array.from(daySet).sort((a, b) => a - b);
        const hourReminders = Array.from(hourSet).sort((a, b) => b - a);

        // 노트 본문(표, 그림, 코드블록, 인용구, 형광펜, 체크리스트, 링크)을 단순화 없이 100% 그대로 복사
        let finalMemo = "";
        if (elMemoEditor) {
            finalMemo = getCleanQuillElementHtml(elMemoEditor);
        } else if (stsSnapshot && stsSnapshot.rawHtml) {
            finalMemo = stsSnapshot.rawHtml;
        }

        const nowIso = new Date().toISOString();
        const nowMs = Date.now();

        if (stsMultiModeActive) {
            const rows = Array.from(document.querySelectorAll("#sts-multi-events-list .zen-sts-event-row"));
            const checkedRows = rows.filter((row) => row.querySelector(".zen-sts-event-check")?.checked);
            if (checkedRows.length === 0) {
                if (typeof showToast === "function") showToast("등록할 세부 일정을 1건 이상 선택해 주세요.");
                return null;
            }
            const tasks = [];
            for (let idx = 0; idx < checkedRows.length; idx++) {
                const row = checkedRows[idx];
                const titleInput = row.querySelector(".zen-sts-event-title");
                const dateInput = row.querySelector(".zen-sts-event-date");
                if (dateInput) normalizeSmartScheduleDateInput(dateInput);
                const evTitle = (titleInput?.value || "").trim();
                if (!evTitle) {
                    if (typeof showToast === "function") showToast("선택한 세부 일정의 제목을 입력해 주세요.");
                    titleInput?.focus();
                    return null;
                }
                const rawDue = (dateInput?.value || "").trim();
                const dueDate = rawDue ? parseKoreanScheduleDateToIso(rawDue) : "";
                if (!dueDate) {
                    if (typeof showToast === "function") showToast("선택한 세부 일정의 마감일을 올바르게 입력해 주세요. (예: 2026년 11월 22일)");
                    dateInput?.focus();
                    return null;
                }
                tasks.push({
                    id: `task_${nowMs}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
                    title: evTitle,
                    startDate: dueDate,
                    dueDate,
                    time: row.dataset.time || "",
                    location: row.dataset.location || "",
                    priority,
                    ddayMode: "workday",
                    reminders: reminders.slice(),
                    hourReminders: hourReminders.slice(),
                    sameDayAlert,
                    tags: [],
                    memo: finalMemo,
                    completed: false,
                    order: idx,
                    createdAt: nowIso,
                    updatedAt: nowIso
                });
            }
            return {
                tasks,
                recurrings: [],
                updatedAt: nowIso
            };
        }

        const title = (document.getElementById("sts-title-input")?.value || "").trim();
        const elStart = document.getElementById("sts-start-date");
        const elDue = document.getElementById("sts-due-date");
        const elTime = document.getElementById("sts-time-input");
        if (elStart) normalizeSmartScheduleDateInput(elStart);
        if (elDue) normalizeSmartScheduleDateInput(elDue);
        if (elTime) normalizeSmartScheduleTimeInput(elTime);

        const rawStart = (elStart?.value || "").trim();
        const rawDue = (elDue?.value || "").trim();
        const startDate = rawStart ? parseKoreanScheduleDateToIso(rawStart) : "";
        const dueDate = rawDue ? parseKoreanScheduleDateToIso(rawDue) : startDate;
        const time = (elTime?.value || "").trim();
        const location = (document.getElementById("sts-location-input")?.value || "").trim();

        if (!title) {
            if (typeof showToast === "function") showToast("일정 제목을 입력해 주세요.");
            document.getElementById("sts-title-input")?.focus();
            return null;
        }
        if (rawStart && !startDate) {
            if (typeof showToast === "function") showToast("시작일 형식을 확인해 주세요. (예: 2026년 11월 22일)");
            elStart?.focus();
            return null;
        }
        if (!dueDate) {
            if (typeof showToast === "function") showToast("마감일을 올바르게 입력해 주세요. (예: 2026년 11월 22일)");
            elDue?.focus();
            return null;
        }

        const effectiveStart = startDate && startDate <= dueDate ? startDate : dueDate;
        return {
            tasks: [
                {
                    id: "task_" + nowMs + "_" + Math.random().toString(36).slice(2, 7),
                    title,
                    startDate: effectiveStart,
                    dueDate,
                    time,
                    location,
                    priority,
                    ddayMode: "workday",
                    reminders,
                    hourReminders,
                    sameDayAlert,
                    tags: [],
                    memo: finalMemo,
                    completed: false,
                    order: 0,
                    createdAt: nowIso,
                    updatedAt: nowIso
                }
            ],
            recurrings: [],
            updatedAt: nowIso
        };
    }

    async function exportNoteAsDdaySchedule() {
        const ddayPayload = collectSendToSchedulePayload();
        if (!ddayPayload) return;
        const task = ddayPayload.tasks[0];
        const safeTitle = (task.title || "일정")
            .replace(/[\\/:*?"<>|]/g, "_")
            .slice(0, 60)
            .trim() || "일정";
        const fileName = `${safeTitle}_${task.dueDate}.dday`;
        const jsonString = JSON.stringify(ddayPayload, null, 2);
        const blob = new Blob([jsonString], { type: "application/json;charset=utf-8" });

        if (typeof saveExportBlob === "function") {
            await saveExportBlob(blob, fileName, "application/json", "MY 일정관리 파일 (*.dday)", ".dday");
        } else if (typeof saveAs === "function") {
            saveAs(blob, fileName);
            if (typeof showToast === "function") showToast(`일정 파일(${fileName})이 저장되었습니다.`);
        } else {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            if (typeof showToast === "function") showToast(`일정 파일(${fileName})이 저장되었습니다.`);
        }
        closeSendToScheduleModal();
    }

    // ========================================================================
    // 4-2. 데스크톱 C# 브릿지 요청/응답 Promise 헬퍼 & 온라인 일정관리 직접 등록
    // ========================================================================
    const pendingDesktopReqMap = new Map();

    function bindDesktopBridgeResponseListener() {
        if (!isDesktopWebViewEnv() || window._zenDesktopBridgeRespBound) return;
        window._zenDesktopBridgeRespBound = true;
        window.chrome.webview.addEventListener("message", (event) => {
            try {
                const payload = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
                if (!payload) return;

                if (payload.reqId) {
                    const entry = pendingDesktopReqMap.get(payload.reqId);
                    if (entry) {
                        clearTimeout(entry.timer);
                        pendingDesktopReqMap.delete(payload.reqId);
                        entry.resolve(payload);
                        return;
                    }
                }

                if (payload.type === "externalWindowDragState" && typeof handleExternalWindowDragStateEvent === "function") {
                    handleExternalWindowDragStateEvent(payload);
                } else if (payload.type === "externalMemoDragState" && typeof handleExternalWindowDragStateEvent === "function") {
                    handleExternalWindowDragStateEvent(Object.assign({ kind: "memo" }, payload));
                } else if (payload.type === "externalWindowCaptureStarted" && typeof handleExternalWindowCaptureStartedEvent === "function") {
                    handleExternalWindowCaptureStartedEvent(payload);
                } else if (payload.type === "miryangMemoCaptureStarted" && typeof handleExternalWindowCaptureStartedEvent === "function") {
                    handleExternalWindowCaptureStartedEvent(Object.assign({ kind: "memo" }, payload));
                } else if (payload.type === "onnaraOfficialCaptured" && typeof handleCapturedOnnaraOfficialPayload === "function") {
                    handleCapturedOnnaraOfficialPayload(payload);
                } else if (payload.type === "miryangMemoCaptured" && typeof handleCapturedMiryangMemoPayload === "function") {
                    handleCapturedMiryangMemoPayload(payload);
                }
            } catch { }
        });
    }

    function callDesktopBridgeRequest(type, bodyObj, timeoutMs = 48000) {
        if (!isDesktopWebViewEnv()) {
            return Promise.resolve({ ok: false, error: "NOT_DESKTOP" });
        }
        bindDesktopBridgeResponseListener();
        const reqId = "req_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
        return new Promise((resolve) => {
            const timer = setTimeout(() => {
                pendingDesktopReqMap.delete(reqId);
                resolve({ ok: false, error: "TIMEOUT", message: "요청 시간이 초과되었습니다." });
            }, timeoutMs);
            pendingDesktopReqMap.set(reqId, { resolve, timer });
            try {
                window.chrome.webview.postMessage(
                    JSON.stringify(Object.assign({}, bodyObj, { type, reqId }))
                );
            } catch (err) {
                clearTimeout(timer);
                pendingDesktopReqMap.delete(reqId);
                resolve({ ok: false, error: String(err && err.message ? err.message : err) });
            }
        });
    }

    async function registerScheduleInBrowserMyTodoDB(ddayPayload) {
        try {
            const incomingTasks = Array.isArray(ddayPayload && ddayPayload.tasks) ? ddayPayload.tasks : [];
            if (incomingTasks.length === 0) return false;

            const ensureMyTodoStores = (idb) => {
                if (!idb.objectStoreNames.contains("kv")) idb.createObjectStore("kv", { keyPath: "key" });
                if (!idb.objectStoreNames.contains("handles")) idb.createObjectStore("handles", { keyPath: "key" });
            };

            const unwrapIdbKvValue = (raw) => {
                if (raw && typeof raw === "object" && Object.prototype.hasOwnProperty.call(raw, "value")) {
                    return raw.value;
                }
                return raw;
            };

            const putIdbKv = (store, key, val) => {
                if (store.keyPath === "key") {
                    store.put({ key: String(key), value: String(val) });
                } else {
                    store.put(String(val), String(key));
                }
            };

            const readIdbKv = (keys) => new Promise((resolve) => {
                try {
                    const req = indexedDB.open("MyTodoDB_V1", 1);
                    req.onupgradeneeded = (e) => {
                        ensureMyTodoStores(e.target.result);
                    };
                    req.onsuccess = (e) => {
                        try {
                            const idb = e.target.result;
                            if (!idb.objectStoreNames.contains("kv")) {
                                resolve({});
                                return;
                            }
                            const tx = idb.transaction("kv", "readonly");
                            const store = tx.objectStore("kv");
                            const out = {};
                            let pending = keys.length;
                            if (pending === 0) {
                                resolve(out);
                                return;
                            }
                            keys.forEach((k) => {
                                try {
                                    const g = store.get(k);
                                    g.onsuccess = () => {
                                        out[k] = unwrapIdbKvValue(g.result);
                                        if (--pending === 0) resolve(out);
                                    };
                                    g.onerror = () => {
                                        if (--pending === 0) resolve(out);
                                    };
                                } catch {
                                    if (--pending === 0) resolve(out);
                                }
                            });
                        } catch {
                            resolve({});
                        }
                    };
                    req.onerror = () => resolve({});
                } catch {
                    resolve({});
                }
            });

            const parseStoreJson = (val) => {
                if (!val) return null;
                try {
                    return typeof val === "string" ? JSON.parse(val) : val;
                } catch {
                    return null;
                }
            };

            const initKv = await readIdbKv(["todoCalendar.activeStore.v1"]);
            let activeStoreId = "default";
            if (initKv["todoCalendar.activeStore.v1"]) {
                activeStoreId = String(initKv["todoCalendar.activeStore.v1"]);
            } else {
                try {
                    activeStoreId = localStorage.getItem("todoCalendar.activeStore.v1")
                        || localStorage.getItem("todoCalendar.activeStoreId")
                        || "default";
                } catch {
                    activeStoreId = "default";
                }
            }
            activeStoreId = String(activeStoreId || "default").trim() || "default";

            const storeKey = activeStoreId === "default"
                ? "todoCalendar.work.v1"
                : `todoCalendar.work.v1_${activeStoreId}`;

            const storeKv = await readIdbKv([storeKey, "todoCalendar.v1"]);
            let baseStore = parseStoreJson(storeKv[storeKey]);
            if (!baseStore) {
                try {
                    baseStore = parseStoreJson(localStorage.getItem(storeKey));
                } catch { }
            }
            if (!baseStore && storeKey === "todoCalendar.work.v1") {
                baseStore = parseStoreJson(storeKv["todoCalendar.v1"]);
                if (!baseStore) {
                    try {
                        baseStore = parseStoreJson(localStorage.getItem("todoCalendar.v1"));
                    } catch { }
                }
            }

            if (!baseStore || typeof baseStore !== "object") {
                baseStore = { version: 1, tasks: [], recurrings: [], holidays: {} };
            }
            if (!Array.isArray(baseStore.tasks)) baseStore.tasks = [];

            incomingTasks.forEach((t) => {
                baseStore.tasks.push(Object.assign({}, t));
            });

            const nowIso = new Date().toISOString();
            baseStore.updatedAt = nowIso;
            const serialized = JSON.stringify(baseStore);

            try {
                localStorage.setItem("todoCalendar.cloudUpdatedAt", nowIso);
                if (serialized.length < 200 * 1024) {
                    localStorage.setItem(storeKey, serialized);
                }
            } catch { }

            const idbOk = await new Promise((resolve) => {
                try {
                    const req = indexedDB.open("MyTodoDB_V1", 1);
                    req.onupgradeneeded = (e) => {
                        ensureMyTodoStores(e.target.result);
                    };
                    req.onsuccess = (e) => {
                        try {
                            const idb = e.target.result;
                            if (!idb.objectStoreNames.contains("kv")) {
                                resolve(false);
                                return;
                            }
                            const tx = idb.transaction("kv", "readwrite");
                            const kv = tx.objectStore("kv");
                            putIdbKv(kv, storeKey, serialized);
                            putIdbKv(kv, "todoCalendar.cloudUpdatedAt", nowIso);
                            tx.oncomplete = () => resolve(true);
                            tx.onerror = () => resolve(false);
                        } catch {
                            resolve(false);
                        }
                    };
                    req.onerror = () => resolve(false);
                } catch {
                    resolve(false);
                }
            });

            return Boolean(idbOk);
        } catch {
            return false;
        }
    }

    async function sendNoteToScheduleDirectStub() {
        const ddayPayload = collectSendToSchedulePayload();
        if (!ddayPayload) return;
        const taskCount = Array.isArray(ddayPayload.tasks) ? ddayPayload.tasks.length : 1;

        if (isDesktopWebViewEnv()) {
            const payloadJson = JSON.stringify(ddayPayload);
            const res = await callDesktopBridgeRequest("sendScheduleToMyTodo", { payloadJson }, 12000);
            if (res && res.ok) {
                closeSendToScheduleModal();
                if (typeof showToast === "function") {
                    const fallbackMsg = taskCount > 1
                        ? `MY 일정관리에 일정 ${taskCount}건이 등록되었습니다.`
                        : "MY 일정관리에 일정이 등록되었습니다.";
                    showToast((res.launched || taskCount <= 1) ? (res.message || fallbackMsg) : fallbackMsg);
                }
            } else {
                if (typeof showToast === "function") {
                    showToast((res && res.message) ? res.message : "MY 일정관리 전송 중 오류가 발생했습니다.");
                }
            }
            return;
        }

        // 온라인 / 브라우저 환경(ZenNotes): 동일 도메인의 온라인 일정관리(MyTodoDB_V1)에 직접 등록
        const ok = await registerScheduleInBrowserMyTodoDB(ddayPayload);
        if (ok) {
            closeSendToScheduleModal();
            if (typeof showToast === "function") {
                showToast(
                    taskCount > 1
                        ? `온라인 일정관리에 일정 ${taskCount}건이 등록되었습니다.`
                        : "온라인 일정관리에 일정이 등록되었습니다."
                );
            }
        } else {
            if (typeof showToast === "function") {
                showToast("온라인 일정관리 등록 중 오류가 발생했습니다.");
            }
        }
    }


    // [V2.0.0] 전역 노출 (하위 호환)

    window.runNotesSilentAutoBackup = runNotesSilentAutoBackup;
    window.pickNotesAutoBackupDirectory = pickNotesAutoBackupDirectory;
    window.openNotesAutoBackupFolder = openNotesAutoBackupFolder;
    window.runNotesAutoBackupNow = runNotesAutoBackupNow;
    window.refreshNotesAutoBackupSettingsUI = refreshNotesAutoBackupSettingsUI;

    window.openSendToScheduleModal = openSendToScheduleModal;
    window.closeSendToScheduleModal = closeSendToScheduleModal;
    window.sendNoteToScheduleDirectStub = sendNoteToScheduleDirectStub;
    window.exportNoteAsDdaySchedule = exportNoteAsDdaySchedule;
    window.normalizeSmartScheduleDateInput = normalizeSmartScheduleDateInput;
    window.openNativeScheduleDatePicker = openNativeScheduleDatePicker;
    window.applyNativeScheduleDatePicker = applyNativeScheduleDatePicker;
    window.normalizeSmartScheduleTimeInput = normalizeSmartScheduleTimeInput;
    window.toggleAllStsMultiEvents = toggleAllStsMultiEvents;
    window.switchStsToSingleMode = switchStsToSingleMode;
    window.cancelPendingBlackHoleAutoSchedule = cancelPendingBlackHoleAutoSchedule;

    window.addEventListener("DOMContentLoaded", () => {
        bindDesktopBridgeResponseListener();
        initNotesAutoBackupScheduler();
    });
    if (document.readyState === "interactive" || document.readyState === "complete") {
        bindDesktopBridgeResponseListener();
        initNotesAutoBackupScheduler();
    }
})();
