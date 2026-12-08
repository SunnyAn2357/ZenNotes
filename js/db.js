// 🟦🟦🟦পণ্ডিত🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦
// 💾 [ZenNotes V3] LOCAL SAVE & CRYPTO ENGINE (로컬 DB 저장 및 군사급 암호화)
// 🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦

// 1. request                         : DB 마스터키 및 초기화 세트 (최상단)
// 2. executeSave()                   : 에디터 본문 DB 덮어쓰기 및 동기화 스파이 호출
// 3. forceSaveImmediate()            : 타이머 무시 즉시 저장 (창 닫기 전 등)
// 4. triggerAutoSave()               : 1.2초 타자 지연 감지 후 저장 트리거
// 5. getCryptoKey(password)          : AES-GCM 256비트 암호화 열쇠 생성기
// 6. encryptData(...)                : 평문 -> Base64 외계어 암호화 변환기
// 7. decryptData(...)                : Base64 외계어 -> 평문 해독기

// 1. DB 마스터키 및 초기화 세트 (최상단)
const request = indexedDB.open("ZenMemoDB_Ultimate", 2);
request.onupgradeneeded = (e) => {
  db = e.target.result;
  let store;
  if (!db.objectStoreNames.contains("memos")) {
    store = db.createObjectStore("memos", {
      keyPath: "id",
      autoIncrement: true,
    });
    store.createIndex("updatedAt", "updatedAt", { unique: false });
  } else {
    store = e.target.transaction.objectStore("memos");
  }

  // 🎯 버전 2: 폴더 관리를 위한 필수 인덱스 추가 (무한 중첩 폴더용)
  if (!store.indexNames.contains("parentId")) {
    store.createIndex("parentId", "parentId", { unique: false });
  }
  if (!store.indexNames.contains("type")) {
    store.createIndex("type", "type", { unique: false }); // 'file' or 'folder'
  }
};
request.onsuccess = async (e) => {
  db = e.target.result;
  console.log("✅ 로컬 DB 연결 성공!");

  await initFileSystem(); // 🎯 시스템 폴더 생성 및 마이그레이션 실행

  // 🎯 [수정] 자가 치유 엔진 가동 후 안전하게 앱 로딩 진행
  healDatabase(() => {
    runAutoPurge();
    purgeResidualEmptyNotesOnStartup(() => {
      loadMemoList();

      // 🚀 [여기 딱 1줄 추가!] DB가 무사히 깨어났으니, 아까 무시당했던 계기판 업데이트를 강제로 1회 실행시킵니다!
      if (typeof updateUIState === 'function') updateUIState("default");

      window.__zenAppDbReady = true;
      const hasQueuedShared =
        Array.isArray(window.__zenPendingSharedFiles) &&
        window.__zenPendingSharedFiles.length > 0 &&
        !(typeof isAppScreenLocked === "function" && isAppScreenLocked());

      // 🎯 [V1.9.9] 앱 실행 시 항상 임시 폴더(바탕) 최상단에 새 노트로 시작 (.myns 공유 열기 제외)
      if (hasQueuedShared && typeof window.flushPendingSharedFiles === "function") {
        window.flushPendingSharedFiles();
      } else if (typeof createNewMemo === 'function') {
        const startFolderId = (typeof globalDesktopFolderId !== "undefined") ? globalDesktopFolderId : null;
        createNewMemo(startFolderId);
      }

      if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {
        try {
          window.chrome.webview.postMessage(JSON.stringify({ type: 'appReady' }));
        } catch (err) {}
      }
    });
  });
};
request.onerror = (e) => {
  console.error("❌ 로컬 DB 열기 실패:", e.target.error);
  const msg =
    "브라우저 저장소(IndexedDB)에 접근할 수 없습니다.\n시크릿 모드이거나 쿠키 차단 설정이 켜져 있는지 확인해 주세요.";
  if (typeof zenAlert === "function") {
    zenAlert(msg, { title: "저장소 오류", warning: true });
  }
};

// 2. 에디터 본문 DB 덮어쓰기 및 동기화 스파이 호출
async function executeSave() {
  if (typeof window.ZenTemplates !== "undefined" && window.ZenTemplates.isEditingTemplate()) {
    return;
  }
  if (
    ((typeof isSecurityUnlocked !== "undefined" && isSecurityUnlocked) ||
      (typeof isEditingSecureMemo !== "undefined" && isEditingSecureMemo)) &&
    typeof markSecurityCrudActivity === "function"
  ) {
    markSecurityCrudActivity(800);
  }
  if (isSaving || isLoading) {
    pendingSave = true;
    return;
  }
  const isHwpxDoc = typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx";
  if (isHwpxDoc && typeof window.ZenHwpxEditor !== "undefined" && window.ZenHwpxEditor.isLoadingDoc()) {
    pendingSave = true;
    return;
  }

  const rawTitle = document.getElementById("memo-title-input").value.trim();
  const title = rawTitle || (isHwpxDoc ? "제목 없는 한글 문서" : "제목 없는 노트");

  let content = "";
  let plainText = "";
  let isMobileHwpxTitleOnly = false;

  if (isHwpxDoc) {
    if (
      typeof window.ZenHwpxEditor !== "undefined" &&
      !window.ZenHwpxEditor.isHwpxEditorSupportedOnDevice()
    ) {
      isMobileHwpxTitleOnly = true;
      if (!currentMemoId && !rawTitle) {
        updateUIState("saved");
        saveTimer = null;
        return;
      }
    } else if (typeof window.ZenHwpxEditor !== "undefined") {
      if (!currentMemoId && !rawTitle) {
        const hasHwpxBody =
          typeof window.ZenHwpxEditor.hasMeaningfulContent === "function"
            ? window.ZenHwpxEditor.hasMeaningfulContent()
            : false;
        if (!hasHwpxBody) {
          updateUIState("saved");
          saveTimer = null;
          if (typeof window.ZenHwpxEditor.markClean === "function") {
            window.ZenHwpxEditor.markClean();
          }
          return;
        }
      }
      const snap = window.ZenHwpxEditor.exportCurrentSnapshotSync();
      if (!snap.ok) {
        pendingSave = true;
        return;
      }
      content = snap.content;
      plainText = snap.plainText || "";
    }
  } else {
    content = quill.root.innerHTML;
    plainText = quill.getText();
    const normalizedPlain = String(plainText || "").replace(/[\s\u200B\uFEFF\u00A0]+/g, "");
    const hasNoText = normalizedPlain === "";
    const hasNoMediaOrBlock = !/<(img|iframe|video|table|hr)\b/i.test(content);

    // 신규 노트인데 내용이 아무것도 없으면 저장하지 않음
    if (
      !currentMemoId &&
      !rawTitle &&
      hasNoText &&
      hasNoMediaOrBlock
    ) {
      updateUIState("saved");
      saveTimer = null;
      return;
    }
  }

  isSaving = true;
  updateUIState("saving");

  // 🎯 1. 현재 편집 중인 노트가 암호화 대상(보안 폴더 소속)인지 검증합니다.
  const targetParentId = currentMemoId
    ? await getMemoParentIdDB(currentMemoId)
    : targetNewMemoFolderId;
  const isSecure = await checkIsUnderSecurity(targetParentId);

  let finalContent = content;
  let finalPlainText = plainText;

  // 🎯 2. 보안 구역일 경우 암호화 수행
  if (isSecure && !isMobileHwpxTitleOnly) {
    if (!currentSecKey) {
      if (!window.__zenAutoLockInProgress) {
        showToast("보안 세션이 만료되어 변경 사항을 저장할 수 없습니다.");
      }
      isSaving = false;
      updateUIState("saved");
      return; // 열쇠가 없으면 평문 유출 방지를 위해 저장을 차단
    }
    // 본문과 순수 텍스트를 모두 AES-GCM 외계어로 변환
    finalContent = await encryptData(content, currentSecKey);
    finalPlainText = await encryptData(plainText, currentSecKey);
  }

  const tx = db.transaction(["memos"], "readwrite");
  const store = tx.objectStore("memos");
  const wasExistingMemo = !!currentMemoId;
  let titleChanged = !wasExistingMemo;
  let skippedDeleted = false;
  let savedParentId =
    targetNewMemoFolderId !== null
      ? targetNewMemoFolderId
      : globalDesktopFolderId;

  if (currentMemoId) {
    // 🎯 기존 노트 수정 시
    store.get(currentMemoId).onsuccess = (e) => {
      const m = e.target.result;
      if (m) {
        // 🚀 [리턴 방어막 2] 이미 다른 기기에서 삭제된 노트라면 덮어쓰기 절대 금지!
        if (m.isDeleted || m.isPermanentlyDeleted) {
          skippedDeleted = true;
          isSaving = false;
          saveTimer = null;
          return;
        }
        savedParentId = m.parentId;
        titleChanged = (m.title !== title);
        m.title = title; // 📌 제목은 검색을 위해 무조건 평문 유지!
        if (!isMobileHwpxTitleOnly) {
          m.docType = isHwpxDoc ? "hwpx" : (m.docType === "hwpx" ? "hwpx" : "quill");
          m.content = finalContent;
          m.plainText = finalPlainText;
        }
        m.updatedAt = Date.now();
        store.put(m); // [수정] 저장이 완료된 후(put) 동기화 트리거 실행
      }
    };
  } else {
    // 🎯 신규 노트 작성 시
    const memoData = {
      title,
      docType: isHwpxDoc ? "hwpx" : "quill",
      content: finalContent,
      plainText: finalPlainText,
      updatedAt: Date.now(),
      isDeleted: false,
      type: "file",
      syncId: generateSyncId(),
      parentId: savedParentId,
    };

    // [수정] 저장이 완료된 후(add) 동기화 트리거 실행
    store.add(memoData).onsuccess = (e) => {
      currentMemoId = e.target.result;
    };
  }

  tx.oncomplete = () => {
    if (skippedDeleted) return;
    isSaving = false;
    saveTimer = null;
    updateUIState("saved");
    if (currentMemoId) {
      if (wasExistingMemo) {
        if (typeof updateRecentNoteTitleIfExist === "function") {
          updateRecentNoteTitleIfExist(currentMemoId, title);
        }
      } else {
        if (typeof recordRecentNote === "function") {
          recordRecentNote(currentMemoId, savedParentId, title, isSecure, isHwpxDoc ? "hwpx" : "quill");
        }
      }
    }
    if (!wasExistingMemo || titleChanged) {
      loadMemoList(true);
    }
    updateUnsyncedCount();
    if (typeof window.ZenHwpxEditor !== "undefined" && isHwpxDoc) {
      window.ZenHwpxEditor.markClean();
    }
    if (pendingSave) {
      pendingSave = false;
      executeSave();
    }
    // 🎯 에디터 저장 완료 후 3초 뒤 클라우드 업로드 장전!
    if (typeof triggerBackgroundSync === 'function') triggerBackgroundSync();
  };

  const handleSaveTxFailure = () => {
    isSaving = false;
    pendingSave = false;
    saveTimer = null;
    if (typeof updateUIState === "function") updateUIState("saved");
    if (typeof showToast === "function") {
      showToast("저장 중 오류가 발생했습니다. 저장 공간을 확인해 주세요.");
    }
  };
  tx.onerror = handleSaveTxFailure;
  tx.onabort = handleSaveTxFailure;
}

// 3. 타이머 무시 즉시 저장 (창 닫기 전 등)
function forceSaveImmediate() {
  const hwpxDirty =
    typeof currentMemoDocType !== "undefined" &&
    currentMemoDocType === "hwpx" &&
    typeof window.ZenHwpxEditor !== "undefined" &&
    window.ZenHwpxEditor.isDirty();
  if (saveTimer || hwpxDirty) {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    executeSave();
  }
}

// 4. 1.2초 타자 지연 감지 후 저장 트리거
function triggerAutoSave() {
  if (isLoading) return;
  if (typeof window.ZenTemplates !== "undefined" && window.ZenTemplates.isEditingTemplate()) {
    return;
  }
  updateUIState("typing");
  if (saveTimer) clearTimeout(saveTimer);
  const isHwpxDoc = typeof currentMemoDocType !== "undefined" && currentMemoDocType === "hwpx";
  const delayMs = isHwpxDoc ? 6000 : 1200;
  saveTimer = setTimeout(executeSave, delayMs);
}

// ============================================================================
// 🚀 [암호화 엔진] Web Crypto API (AES-GCM 256bit) - 브라우저 내장 암호화 시스템
// ============================================================================

// 5. 사용자의 비밀번호(문자열)를 강력한 AES-GCM 256비트 암호화 키로 변환하는 해시 공장
async function getCryptoKey(password) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"],
  );
  // 소금(Salt)은 로컬 DB 특성상 기기 간 동기화 후에도 복호화할 수 있도록 강력한 고정값을 사용합니다.
  const salt = enc.encode("ZenNotes_Ultimate_Crypto_Salt_2026");

  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"],
  );
}

// 6. 평문 텍스트(Base64 이미지 포함) -> 복호화 불가능한 외계어(암호문)로 변환
async function encryptData(plainText, cryptoKey) {
  if (!plainText) return "";

  const iv = crypto.getRandomValues(new Uint8Array(12)); // 12바이트 랜덤 IV (초기화 벡터) 생성
  const enc = new TextEncoder();

  // 본문을 완전히 갈아엎어 암호화 버퍼로 변환합니다.
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    cryptoKey,
    enc.encode(plainText),
  );

  // IV와 암호문을 한 덩어리로 합쳐서 Base64 텍스트로 인코딩합니다.
  const combined = new Uint8Array(iv.length + encryptedBuffer.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encryptedBuffer), iv.length);

  // 🎯 대용량 데이터(사진 등) 처리를 위해 Call Stack 크래시를 방지하는 Blob FileReader 기법 적용!
  return new Promise((resolve) => {
    const blob = new Blob([combined]);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(",")[1];
      // 외계어 앞에 '이건 암호화된 노트다!'라는 꼬리표(ZENENC::)를 붙여줍니다.
      resolve("ZENENC::" + base64);
    };
    reader.readAsDataURL(blob);
  });
}

// 7. 외계어(암호문) -> 사람이 읽을 수 있는 평문으로 변환 (해독기)
async function decryptData(encryptedText, cryptoKey) {
  // 우리가 만든 암호문 형태가 아니면 그냥 그대로 반환(패스)합니다.
  if (!encryptedText || !encryptedText.startsWith("ZENENC::"))
    return encryptedText;

  // 꼬리표를 떼어내고 순수 암호문만 분리
  const base64 = encryptedText.replace("ZENENC::", "");
  const binaryStr = atob(base64);
  const bytes = new Uint8Array(binaryStr.length);

  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  // 합쳐놨던 IV(12바이트)와 실제 암호 데이터를 다시 분리
  const iv = bytes.slice(0, 12);
  const data = bytes.slice(12);

  // 열쇠(cryptoKey)를 넣고 자물쇠를 풉니다!
  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv },
    cryptoKey,
    data,
  );

  // 한국어/영어로 완벽하게 복원!
  return new TextDecoder().decode(decryptedBuffer);
}

// 🎯 [V1.4.0] 파일 시스템 초기화 · 3대 시스템 폴더(임시 폴더/보안 폴더/휴지통) 정립 · 구 임시 저장 무손실 이전
async function initFileSystem() {
  return new Promise((resolve) => {
    const tx = db.transaction(["memos"], "readwrite");
    const store = tx.objectStore("memos");

    let needsMigration = [];

    store.getAll().onsuccess = (e) => {
      const allData = e.target.result || [];
      const legacyBackupFolders = [];

      // 1. 기존 폴더 정규화 및 구 임시 저장 색출
      allData.forEach((item) => {
        if (!item || item.type !== "folder" || item.isPermanentlyDeleted) return;

        const isLegacyBackup =
          item.isSystem === "backup" ||
          item.syncId === "sys_backup" ||
          ((item.parentId === null || item.parentId === undefined) &&
            (item.title === "쓸어 담기" || item.title === "임시 저장"));

        if (isLegacyBackup) {
          legacyBackupFolders.push(item);
          return;
        }

        let needsUpdate = false;

        if (
          item.title === "바탕 화면" ||
          item.title === "임시 폴더" ||
          item.syncId === "sys_desktop"
        ) {
          if (item.isSystem !== "desktop") {
            item.isSystem = "desktop";
            needsUpdate = true;
          }
          if (item.title !== "임시 폴더") {
            item.title = "임시 폴더";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_desktop") {
            item.syncId = "sys_desktop";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        } else if (item.title === "보안 폴더" || item.syncId === "sys_security") {
          if (item.isSystem !== "security") {
            item.isSystem = "security";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_security") {
            item.syncId = "sys_security";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        } else if (
          item.isSystem === "bh_official" ||
          item.syncId === "sys_bh_official" ||
          ((item.parentId === null || item.parentId === undefined) &&
            (item.title === "공문" || item.title === "공문 분석"))
        ) {
          if (item.isSystem !== "bh_official") {
            item.isSystem = "bh_official";
            needsUpdate = true;
          }
          if (item.title !== "공문 분석") {
            item.title = "공문 분석";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_bh_official") {
            item.syncId = "sys_bh_official";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        } else if (
          item.isSystem === "bh_memo" ||
          item.syncId === "sys_bh_memo" ||
          ((item.parentId === null || item.parentId === undefined) &&
            (item.title === "쪽지" || item.title === "쪽지 분석"))
        ) {
          if (item.isSystem !== "bh_memo") {
            item.isSystem = "bh_memo";
            needsUpdate = true;
          }
          if (item.title !== "쪽지 분석") {
            item.title = "쪽지 분석";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_bh_memo") {
            item.syncId = "sys_bh_memo";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        } else if (
          item.isSystem === "bh_doc" ||
          item.syncId === "sys_bh_doc" ||
          ((item.parentId === null || item.parentId === undefined) &&
            (item.title === "문서" || item.title === "문서 분석"))
        ) {
          if (item.isSystem !== "bh_doc") {
            item.isSystem = "bh_doc";
            needsUpdate = true;
          }
          if (item.title !== "문서 분석") {
            item.title = "문서 분석";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_bh_doc") {
            item.syncId = "sys_bh_doc";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        } else if (item.title === "휴지통" || item.syncId === "sys_trash") {
          if (item.isSystem !== "trash") {
            item.isSystem = "trash";
            needsUpdate = true;
          }
          if (item.syncId !== "sys_trash") {
            item.syncId = "sys_trash";
            needsUpdate = true;
          }
          if (item.isDeleted) {
            item.isDeleted = false;
            delete item.deletedAt;
            needsUpdate = true;
          }
          if (item.parentId !== null) {
            item.parentId = null;
            needsUpdate = true;
          }
        }

        if (needsUpdate) store.put(item);
      });

      const pickMasterFolder = (sysType) => {
        const list = allData
          .filter(
            (item) =>
              item &&
              item.type === "folder" &&
              !item.isPermanentlyDeleted &&
              item.isSystem === sysType,
          )
          .sort((a, b) => (a.id || 0) - (b.id || 0));
        return list[0] || null;
      };

      const desktopFolder = pickMasterFolder("desktop");
      const securityFolder = pickMasterFolder("security");
      const trashFolder = pickMasterFolder("trash");
      const bhOfficialFolder = pickMasterFolder("bh_official");
      const bhMemoFolder = pickMasterFolder("bh_memo");
      const bhDocFolder = pickMasterFolder("bh_doc");

      globalDesktopFolderId = desktopFolder ? desktopFolder.id : null;
      globalSecurityFolderId = securityFolder ? securityFolder.id : null;
      globalTrashFolderId = trashFolder ? trashFolder.id : null;
      globalBhOfficialFolderId = bhOfficialFolder ? bhOfficialFolder.id : null;
      globalBhMemoFolderId = bhMemoFolder ? bhMemoFolder.id : null;
      globalBhDocFolderId = bhDocFolder ? bhDocFolder.id : null;
      globalBackupFolderId = null;

      needsMigration = allData.filter((item) => item && item.type === undefined);

      function migrateFiles(targetDesktopId) {
        needsMigration.forEach((file) => {
          file.type = "file";
          file.parentId = targetDesktopId;
          file.parentSyncId = "sys_desktop";
          store.put(file);
        });
      }

      // [V1.5.0] 드라이브 루트(parentId === null/undefined)에 놓인 활성 노트를 임시 폴더로 자동 이관
      function migrateLooseRootNotes(targetDesktopId) {
        if (targetDesktopId === null || targetDesktopId === undefined) return;
        const now = Date.now();
        allData.forEach((m) => {
          if (
            m &&
            m.type !== "folder" &&
            m.type !== undefined &&
            !m.isDeleted &&
            !m.isPermanentlyDeleted &&
            (m.parentId === null || m.parentId === undefined)
          ) {
            m.parentId = targetDesktopId;
            m.parentSyncId = "sys_desktop";
            m.updatedAt = now;
            store.put(m);
          }
        });
      }

      function migrateLegacyBackup(targetDesktopId) {
        globalBackupFolderId = null;
        if (legacyBackupFolders.length === 0) return;

        const now = Date.now();
        const backupIdSet = new Set(legacyBackupFolders.map((bf) => bf.id));
        const activeChildren = [];
        const deletedChildren = [];

        allData.forEach((item) => {
          if (!item || item.isPermanentlyDeleted || backupIdSet.has(item.id)) return;
          if (backupIdSet.has(item.parentId)) {
            if (item.isDeleted) deletedChildren.push(item);
            else activeChildren.push(item);
          }
        });

        deletedChildren.forEach((item) => {
          item.parentId = targetDesktopId;
          item.parentSyncId = "sys_desktop";
          store.put(item);
        });

        const retireBackupFolders = () => {
          legacyBackupFolders.forEach((bf) => {
            bf.isDeleted = true;
            bf.deletedAt = bf.deletedAt || now;
            bf.isPermanentlyDeleted = true;
            bf.updatedAt = now;
            store.put(bf);
          });
        };

        if (activeChildren.length === 0) {
          retireBackupFolders();
          return;
        }

        const existingArchive = allData.find(
          (f) =>
            f &&
            f.type === "folder" &&
            !f.isSystem &&
            !f.isDeleted &&
            !f.isPermanentlyDeleted &&
            f.parentId === targetDesktopId &&
            f.title === "이전 임시 저장",
        );

        const moveActiveChildrenInto = (archiveId, archiveSyncId) => {
          activeChildren.forEach((item) => {
            item.parentId = archiveId;
            item.parentSyncId = archiveSyncId;
            if (!item.updatedAt) item.updatedAt = now;
            store.put(item);
          });
          retireBackupFolders();
        };

        if (existingArchive) {
          const arcSyncId =
            existingArchive.syncId ||
            (typeof generateSyncId === "function" ? generateSyncId() : now.toString(36));
          if (!existingArchive.syncId) {
            existingArchive.syncId = arcSyncId;
            store.put(existingArchive);
          }
          moveActiveChildrenInto(existingArchive.id, arcSyncId);
        } else {
          const archiveSyncId =
            typeof generateSyncId === "function" ? generateSyncId() : now.toString(36);
          store.add({
            title: "이전 임시 저장",
            type: "folder",
            parentId: targetDesktopId,
            parentSyncId: "sys_desktop",
            syncId: archiveSyncId,
            updatedAt: now,
            isDeleted: false,
          }).onsuccess = (ev) => {
            moveActiveChildrenInto(ev.target.result, archiveSyncId);
          };
        }
      }

      // 3. 임시 폴더(구 바탕 화면) 생성/승계 (고정 syncId sys_desktop 유지)
      if (!globalDesktopFolderId) {
        store.add({
          title: "임시 폴더",
          type: "folder",
          isSystem: "desktop",
          parentId: null,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_desktop",
        }).onsuccess = (ev) => {
          globalDesktopFolderId = ev.target.result;
          migrateFiles(globalDesktopFolderId);
          migrateLegacyBackup(globalDesktopFolderId);
          migrateLooseRootNotes(globalDesktopFolderId);
        };
      } else {
        migrateFiles(globalDesktopFolderId);
        migrateLegacyBackup(globalDesktopFolderId);
        migrateLooseRootNotes(globalDesktopFolderId);
      }

      // 4. 보안 폴더 생성
      if (!globalSecurityFolderId) {
        store.add({
          title: "보안 폴더",
          type: "folder",
          isSystem: "security",
          parentId: null,
          isLocked: true,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_security",
        }).onsuccess = (ev) => {
          globalSecurityFolderId = ev.target.result;
        };
      }

      // 5. 휴지통 폴더 생성
      if (!globalTrashFolderId) {
        store.add({
          title: "휴지통",
          type: "folder",
          isSystem: "trash",
          parentId: null,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_trash",
        }).onsuccess = (ev) => {
          globalTrashFolderId = ev.target.result;
        };
      }

      // 6. 블랙홀 분석 전용 폴더 3종(공문 분석, 쪽지 분석, 문서 분석) 사전 생성
      if (!globalBhOfficialFolderId) {
        store.add({
          title: "공문 분석",
          type: "folder",
          isSystem: "bh_official",
          parentId: null,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_bh_official",
        }).onsuccess = (ev) => {
          globalBhOfficialFolderId = ev.target.result;
        };
      }
      if (!globalBhMemoFolderId) {
        store.add({
          title: "쪽지 분석",
          type: "folder",
          isSystem: "bh_memo",
          parentId: null,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_bh_memo",
        }).onsuccess = (ev) => {
          globalBhMemoFolderId = ev.target.result;
        };
      }
      if (!globalBhDocFolderId) {
        store.add({
          title: "문서 분석",
          type: "folder",
          isSystem: "bh_doc",
          parentId: null,
          updatedAt: Date.now(),
          isDeleted: false,
          syncId: "sys_bh_doc",
        }).onsuccess = (ev) => {
          globalBhDocFolderId = ev.target.result;
        };
      }
    };
    tx.oncomplete = () => {
      resolve();
    };
  });
}

// 🎯 [자가 치유 엔진] 중복 폴더 자동 병합 및 미아 파일 구출 시스템
function healDatabase(callback) {
  if (!db) {
    if (callback) callback();
    return;
  }

  const tx = db.transaction(["memos"], "readwrite");
  const store = tx.objectStore("memos");

  store.getAll().onsuccess = (e) => {
    const allData = e.target.result;
    let needsUpdate = false;

    // 1. 시스템 폴더(+잔여 구 backup 폴더) 종류별로 수집
    const sysGroups = { desktop: [], security: [], trash: [], bh_official: [], bh_memo: [], bh_doc: [], backup: [] };
    allData.forEach((m) => {
      if (m && m.isSystem && !m.isPermanentlyDeleted && sysGroups[m.isSystem]) {
        sysGroups[m.isSystem].push(m);
      }
    });

    const dupToMasterMap = new Map();
    const duplicateIds = new Set();
    const validIds = new Set();

    // 2. 중복 폴더 색출 및 파괴
    ["desktop", "security", "trash", "bh_official", "bh_memo", "bh_doc"].forEach((sysType) => {
      const group = sysGroups[sysType];
      if (group.length > 0) {
        group.sort((a, b) => a.id - b.id);
        const master = group[0];
        const masterId = master.id;

        if (sysType === "desktop") {
          globalDesktopFolderId = masterId;
          if (master.title !== "임시 폴더") {
            master.title = "임시 폴더";
            store.put(master);
            needsUpdate = true;
          }
        }
        if (sysType === "security") globalSecurityFolderId = masterId;
        if (sysType === "trash") globalTrashFolderId = masterId;
        if (sysType === "bh_official") {
          globalBhOfficialFolderId = masterId;
          if (master.title !== "공문 분석") {
            master.title = "공문 분석";
            store.put(master);
            needsUpdate = true;
          }
        }
        if (sysType === "bh_memo") {
          globalBhMemoFolderId = masterId;
          if (master.title !== "쪽지 분석") {
            master.title = "쪽지 분석";
            store.put(master);
            needsUpdate = true;
          }
        }
        if (sysType === "bh_doc") {
          globalBhDocFolderId = masterId;
          if (master.title !== "문서 분석") {
            master.title = "문서 분석";
            store.put(master);
            needsUpdate = true;
          }
        }

        for (let i = 1; i < group.length; i++) {
          const dupId = group[i].id;
          dupToMasterMap.set(dupId, masterId);
          duplicateIds.add(dupId);
          store.delete(dupId);
          needsUpdate = true;
        }
      }
    });

    // 구 sys_backup 잔재가 유입된 경우 임시 폴더로 통합 및 은퇴 처리
    globalBackupFolderId = null;
    if (sysGroups.backup.length > 0) {
      const targetDesktop = globalDesktopFolderId;
      sysGroups.backup.forEach((bf) => {
        if (targetDesktop !== null && targetDesktop !== undefined) {
          dupToMasterMap.set(bf.id, targetDesktop);
        }
        bf.isDeleted = true;
        bf.deletedAt = bf.deletedAt || Date.now();
        bf.isPermanentlyDeleted = true;
        bf.updatedAt = Date.now();
        store.put(bf);
        duplicateIds.add(bf.id);
        needsUpdate = true;
      });
    }

    // 3. 살아남은 정상적인 폴더/항목 ID 및 syncId 지도 작성 (유령 부모 방어)
    const validFolderIds = new Set();
    const folderById = new Map();
    const folderBySyncId = new Map();

    allData.forEach((m) => {
      if (duplicateIds.has(m.id)) return;
      validIds.add(m.id);
      if (m.type === "folder" && !m.isPermanentlyDeleted) {
        validFolderIds.add(m.id);
        folderById.set(m.id, m);
        if (m.syncId) {
          const existing = folderBySyncId.get(m.syncId);
          if (!existing || (existing.isDeleted && !m.isDeleted)) {
            folderBySyncId.set(m.syncId, m);
          }
        }
      }
    });

    // 순환 참조 검사 헬퍼 (폴더 조상 체인)
    function hasFolderCycle(folderItem) {
      if (!folderItem || folderItem.type !== "folder") return false;
      const seen = new Set([folderItem.id]);
      let curr = folderItem.parentId;
      while (curr !== null && curr !== undefined) {
        if (seen.has(curr)) return true;
        seen.add(curr);
        const pf = folderById.get(curr);
        if (!pf) break;
        curr = pf.parentId;
      }
      return false;
    }

    // 4. 가짜 폴더에 갇혀있던 파일이나 부모를 잃어버린 파일 구출 작전
    allData.forEach((m) => {
      if (duplicateIds.has(m.id) || m.isPermanentlyDeleted) return;

      let changed = false;

      if (m.isSystem) {
        if (m.parentId !== null) {
          m.parentId = null;
          changed = true;
        }
        if (changed) {
          store.put(m);
          needsUpdate = true;
        }
        return;
      }

      // 작전 A: 가짜 중복 시스템 폴더에 들어있던 파일들을 진짜 원본 폴더로 이동
      if (dupToMasterMap.has(m.parentId)) {
        m.parentId = dupToMasterMap.get(m.parentId);
        changed = true;
      }

      // 폴더 자기 참조/순환 참조 방어
      if (m.type === "folder" && (m.parentId === m.id || hasFolderCycle(m))) {
        m.parentId = null;
        delete m.parentSyncId;
        changed = true;
      }

      // 작전 B: 부모 ID 유효성 검사 (반드시 실제 존재하는 '폴더'여야 함 — 일반 노트 ID 오연결 원천 차단)
      if (m.parentId !== null && m.parentId !== undefined) {
        if (validFolderIds.has(m.parentId)) {
          const curParent = folderById.get(m.parentId);
          if (curParent && curParent.syncId && m.parentSyncId !== curParent.syncId) {
            m.parentSyncId = curParent.syncId;
            changed = true;
          }
        } else {
          const realParent = m.parentSyncId ? folderBySyncId.get(m.parentSyncId) : null;
          if (realParent && realParent.id !== m.id) {
            m.parentId = realParent.id;
            changed = true;
          } else if (m.type === "folder") {
            m.parentId = null;
            delete m.parentSyncId;
            changed = true;
          } else {
            m.parentId = globalDesktopFolderId;
            m.parentSyncId = "sys_desktop";
            changed = true;
          }
        }
      } else if (m.parentId === undefined) {
        const realParent = m.parentSyncId ? folderBySyncId.get(m.parentSyncId) : null;
        if (realParent && realParent.id !== m.id) {
          m.parentId = realParent.id;
          changed = true;
        } else if (m.type === "folder") {
          m.parentId = null;
          changed = true;
        } else {
          m.parentId = globalDesktopFolderId;
          m.parentSyncId = "sys_desktop";
          changed = true;
        }
      } else if (m.parentId === null && m.parentSyncId) {
        // parentId가 null이지만 parentSyncId가 특정 폴더를 가리키는 경우 복원
        const realParent = folderBySyncId.get(m.parentSyncId);
        if (realParent && realParent.id !== m.id) {
          m.parentId = realParent.id;
          changed = true;
        }
      }

      if (
        m.type !== "folder" &&
        !m.isDeleted &&
        !m.isPermanentlyDeleted &&
        (m.parentId === null || m.parentId === undefined) &&
        globalDesktopFolderId !== null &&
        globalDesktopFolderId !== undefined
      ) {
        m.parentId = globalDesktopFolderId;
        m.parentSyncId = "sys_desktop";
        m.updatedAt = Date.now();
        changed = true;
      }

      if (changed) {
        store.put(m);
        needsUpdate = true;
      }
    });
  };

  // 청소 완료 보고
  tx.oncomplete = () => {
    if (callback) callback();
  };
}

function runAutoPurge() {
  const tx = db.transaction(["memos"], "readwrite");
  const store = tx.objectStore("memos");

  let isPurged = false; // 🚀 [추가] 지울 게 있는지 확인할 깃발

  store.getAll().onsuccess = (e) => {
    const allItems = e.target.result || [];
    const now = Date.now();
    const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

    const childrenByParentId = new Map();
    allItems.forEach((item) => {
      if (!item || item.parentId === null || item.parentId === undefined) return;
      const pid = Number(item.parentId);
      if (!childrenByParentId.has(pid)) childrenByParentId.set(pid, []);
      childrenByParentId.get(pid).push(item);
    });

    const markSubtreeSync = (rootFolderId) => {
      const queue = [Number(rootFolderId)];
      const visited = new Set([Number(rootFolderId)]);
      while (queue.length > 0) {
        const curId = queue.shift();
        const children = childrenByParentId.get(curId) || [];
        for (const child of children) {
          if (!child.isPermanentlyDeleted) {
            child.isPermanentlyDeleted = true;
            child.updatedAt = now;
            store.put(child);
          }
          if (child.type === "folder" && child.id !== undefined && child.id !== null) {
            const cid = Number(child.id);
            if (!visited.has(cid)) {
              visited.add(cid);
              queue.push(cid);
            }
          }
        }
      }
    };

    allItems.forEach((m) => {
      // 휴지통에 들어간 지 30일이 지난 미영구삭제 파일 발견 시
      if (m && m.isDeleted && !m.isPermanentlyDeleted && m.deletedAt && now - m.deletedAt > THIRTY_DAYS) {
        m.isPermanentlyDeleted = true;
        m.updatedAt = now;
        store.put(m);

        // 지우려는 대상이 폴더면 그 하위 자손들도 동기 BFS로 전부 영구 삭제 예약
        if (m.type === "folder" && m.id !== undefined && m.id !== null) {
          markSubtreeSync(m.id);
        }

        isPurged = true; // "지울 파일 찾았다!" 하고 깃발을 듭니다.
      }
    });
  };

  tx.oncomplete = () => {
    // 🚀 [수정] 깃발이 올라갔을 때(지울 게 있을 때)만 스파이를 깨워 구글을 청소합니다!
    if (isPurged && typeof triggerBackgroundSync === 'function') {
      triggerBackgroundSync();
    }
  };
}

// 🎯 헬퍼 함수: DB에서 특정 메모의 parentId를 꺼내옵니다.
function getMemoParentIdDB(id) {
  return new Promise((resolve) => {
    db
      .transaction(["memos"], "readonly")
      .objectStore("memos")
      .get(id).onsuccess = (e) => {
        resolve(e.target.result ? e.target.result.parentId : null);
      };
  });
}

// 🎯 헬퍼 함수: 특정 폴더가 '보안 폴더' 소속인지 족보를 무한 추적하여 검증합니다.
async function checkIsUnderSecurity(folderId) {
  if (!folderId) return false;
  if (folderId === globalSecurityFolderId) return true;
  return new Promise((resolve) => {
    db
      .transaction(["memos"], "readonly")
      .objectStore("memos")
      .getAll().onsuccess = (e) => {
        const allData = e.target.result;
        const fMap = new Map();
        allData.forEach((m) => {
          if (m.type === "folder") fMap.set(m.id, m);
        });
        let curr = folderId;
        while (curr) {
          if (curr === globalSecurityFolderId) {
            resolve(true);
            return;
          }
          const parent = fMap.get(curr);
          if (!parent) break;
          curr = parent.parentId;
        }
        resolve(false);
      };
  });
}

window.addEventListener("beforeunload", () => {
  purgeEmptyMemos(); // 브라우저 종료 전 쓰레기 메모 청소
  forceSaveImmediate();
  // [핵심 변경사항] PC 종료 시 동기화(syncDataToCloud) 삭제 완료
});

// DB 전체를 스캔하여 빈 껍데기 메모를 '유령화(영구 숨김)' 처리하는 함수
function purgeEmptyMemos() {
  if (!db) return;
  const tx = db.transaction(["memos"], "readwrite");
  const store = tx.objectStore("memos");
  let isPurged = false;

  store.openCursor().onsuccess = (e) => {
    const cursor = e.target.result;
    if (cursor) {
      const m = cursor.value;
      if (!m || m.type === "folder" || m.isSystem || m.isDeleted || m.isPermanentlyDeleted) {
        cursor.continue();
        return;
      }
      const title = (m.title || "").trim();
      const isTitleEmptyOrAuto =
        title === "" || title === "제목 없는 노트" || title === "Untitled";

      const plainText = (m.plainText || "").trim();
      const contentHTML = m.content || "";
      const hasNoContent = plainText === "" && !contentHTML.includes("<img");

      if (isTitleEmptyOrAuto && hasNoContent) {
        // 🎯 [수정] 즉각 삭제(cursor.delete) 대신 유령 꼬리표 부착!
        m.isDeleted = true; // 30일 청소부 작동을 위한 조건 1
        m.deletedAt = Date.now(); // 30일 청소부 작동을 위한 타이머
        m.isPermanentlyDeleted = true; // 휴지통에서도 숨기기 위한 투명 망토
        m.updatedAt = Date.now(); // 동기화 서버에 상태 변경 알림
        cursor.update(m);
        if (typeof removeRecentNote === "function") removeRecentNote(m.id);
        isPurged = true;
      }
      cursor.continue();
    }
  };

  tx.oncomplete = () => {
    if (isPurged) {
      loadMemoList(true); // 유령화된 메모가 있다면 목록 즉시 갱신
      if (typeof updateUnsyncedCount === "function") updateUnsyncedCount(); // 동기화 카운트 반영
      // 🚀 스파이는 무조건 지운 게 있을 때만(if문 안에서) 작동해야 합니다!
      if (typeof triggerBackgroundSync === 'function') triggerBackgroundSync();
    }
  };
}

function isMemoRecordEmpty(m) {
  if (!m || m.type === "folder") return false;
  if (m.isDeleted || m.isPermanentlyDeleted) return false;

  const contentHTML = String(m.content || "");
  const plainRaw = String(m.plainText || "");
  if (
    m.docType === "hwpx" ||
    contentHTML.startsWith("data:application/vnd.hancom.hwpx;base64,") ||
    contentHTML.startsWith("ZENENC::") ||
    plainRaw.startsWith("ZENENC::")
  ) {
    return false;
  }

  const title = (m.title || "").trim();
  const isTitleEmptyOrAuto =
    title === "" || title === "제목 없는 노트" || title === "Untitled";
  if (!isTitleEmptyOrAuto) return false;

  const normalizedPlain = plainRaw.replace(/[\s\u200B\uFEFF\u00A0]+/g, "");
  const hasMediaOrBlock = /<(img|iframe|video|table|hr)\b/i.test(contentHTML);
  return normalizedPlain === "" && !hasMediaOrBlock;
}

function purgeResidualEmptyNotesOnStartup(callback) {
  if (!db) {
    if (typeof callback === "function") callback();
    return;
  }
  try {
    const tx = db.transaction(["memos"], "readwrite");
    const store = tx.objectStore("memos");
    let purgedAny = false;

    store.getAll().onsuccess = (e) => {
      const allMemos = e.target.result || [];
      allMemos.forEach((m) => {
        if (isMemoRecordEmpty(m)) {
          m.isDeleted = true;
          m.deletedAt = Date.now();
          m.isPermanentlyDeleted = true;
          m.updatedAt = Date.now();
          store.put(m);
          if (typeof removeRecentNote === "function") removeRecentNote(m.id);
          purgedAny = true;
        }
      });
    };

    tx.oncomplete = () => {
      if (purgedAny) {
        if (typeof updateUnsyncedCount === "function") updateUnsyncedCount();
        if (typeof triggerBackgroundSync === "function") triggerBackgroundSync();
      }
      if (typeof callback === "function") callback();
    };
    tx.onerror = () => {
      if (typeof callback === "function") callback();
    };
  } catch (err) {
    if (typeof callback === "function") callback();
  }
}

// 🎯 방금까지 편집하던 '현재 노트' 단 1개만 검사해서 빈 껍데기면 유령화시키는 핀셋 함수
function purgeMemoIfEmpty(memoIdToEvict) {
  if (!memoIdToEvict || !db) return;

  const tx = db.transaction(["memos"], "readwrite");
  const store = tx.objectStore("memos");

  store.get(memoIdToEvict).onsuccess = (e) => {
    const m = e.target.result;
    if (!m) return;
    // 🚀 [리턴 방어막 3] 이미 지워진 유령이면 무시하고 돌아감!
    if (m.isDeleted || m.isPermanentlyDeleted) return;

    // 조건에 맞으면 해당 노트 딱 1개만 즉시 유령화
    if (isMemoRecordEmpty(m)) {
      // 🎯 [수정] 즉각 삭제(store.delete) 대신 유령 꼬리표 부착!
      m.isDeleted = true;
      m.deletedAt = Date.now();
      m.isPermanentlyDeleted = true;
      m.updatedAt = Date.now();
      store.put(m);
      if (typeof removeRecentNote === "function") removeRecentNote(m.id);

      tx.oncomplete = () => {
        loadMemoList(true); // 조용히 목록 새로고침
        if (typeof updateUnsyncedCount === "function") updateUnsyncedCount(); // 동기화 카운트 반영
        if (typeof triggerBackgroundSync === 'function') triggerBackgroundSync();
      };
    }
  };
}

// 🎯 [신규] 삭제 시 빈 화면 대신 바탕화면 1등 노트를 찾아 여는 함수
function openTopDesktopMemo() {
  if (!db) return;
  const tx = db.transaction(["memos"], "readonly");
  const store = tx.objectStore("memos");

  store.getAll().onsuccess = (e) => {
    const allMemos = e.target.result;

    // 1. 바탕 화면(globalDesktopFolderId)에 있는 정상 노트만 솎아냄
    const desktopMemos = allMemos.filter(m =>
      m.type !== 'folder' &&
      !m.isDeleted &&
      !m.isPermanentlyDeleted &&
      m.parentId === globalDesktopFolderId
    );

    // 2. 최신 수정순으로 정렬
    desktopMemos.sort((a, b) => b.updatedAt - a.updatedAt);

    // 3. 노트가 있으면 1등 열기, 바탕화면이 아예 텅 비었을 때만 최후의 수단으로 새 노트
    if (desktopMemos.length > 0) {
      if (typeof loadMemo === 'function') loadMemo(desktopMemos[0].id);
    } else {
      if (typeof createNewMemo === 'function') createNewMemo();
    }
  };
}

// 🚀 [신규] 폴더 삭제 시 그 하위의 모든 자식들도 함께 영구 삭제 상태로 만듭니다.
function markDescendantsPermanentlyDeleted(store, parentId) {
  return new Promise((resolve) => {
    const queue = [Number(parentId)];
    const visited = new Set([Number(parentId)]);
    const now = Date.now();
    function step() {
      if (queue.length === 0) {
        resolve();
        return;
      }
      const curParentId = queue.shift();
      const req = store.index("parentId").getAll(curParentId);
      req.onsuccess = (e) => {
        const children = e.target.result || [];
        for (const child of children) {
          if (!child.isPermanentlyDeleted) {
            child.isPermanentlyDeleted = true;
            child.updatedAt = now;
            store.put(child);
          }
          if (child.type === "folder" && child.id !== undefined && child.id !== null) {
            const cid = Number(child.id);
            if (!visited.has(cid)) {
              visited.add(cid);
              queue.push(cid);
            }
          }
        }
        step();
      };
      req.onerror = () => step();
    }
    step();
  });
}

// [V1.2.0] 보안 폴더 2중 오토-락용: 작성 중이던 보안 노트를 키 파기 전에 즉시 암호화 저장 후 키 참조 소멸
async function saveSecureMemoSnapshotAndWipe(snapshot) {
  if (!db || !snapshot || !snapshot.cryptoKey) {
    if (snapshot) snapshot.cryptoKey = null;
    return;
  }

  const keyRef = snapshot.cryptoKey;
  snapshot.cryptoKey = null;

  try {
    const isHwpxSnap = snapshot.docType === "hwpx";
    const rawTitle = typeof snapshot.rawTitle === "string" ? snapshot.rawTitle : "";
    const title = snapshot.title || rawTitle.trim() || (isHwpxSnap ? "제목 없는 한글 문서" : "제목 없는 노트");
    const content = snapshot.content || "";
    const plainText = snapshot.plainText || "";
    const hasNoText = plainText.trim() === "";
    const hasNoImage = !content.includes("<img");

    if (!snapshot.memoId && rawTitle.trim() === "" && (isHwpxSnap ? !snapshot.hasContent : (hasNoText && hasNoImage))) {
      return;
    }

    const finalContent = await encryptData(content, keyRef);
    const finalPlainText = await encryptData(plainText, keyRef);

    const tx = db.transaction(["memos"], "readwrite");
    const store = tx.objectStore("memos");

    if (snapshot.memoId) {
      store.get(snapshot.memoId).onsuccess = (e) => {
        const m = e.target.result;
        if (!m || m.isDeleted || m.isPermanentlyDeleted) return;
        m.title = title;
        m.docType = isHwpxSnap ? "hwpx" : (m.docType === "hwpx" ? "hwpx" : "quill");
        m.content = finalContent;
        m.plainText = finalPlainText;
        m.updatedAt = Date.now();
        store.put(m);
      };
    } else {
      const savedParentId =
        snapshot.targetParentId !== null && snapshot.targetParentId !== undefined
          ? snapshot.targetParentId
          : globalSecurityFolderId;
      const insertNew = (parentSyncId) => {
        const memoData = {
          title,
          docType: isHwpxSnap ? "hwpx" : "quill",
          content: finalContent,
          plainText: finalPlainText,
          updatedAt: Date.now(),
          isDeleted: false,
          type: "file",
          syncId: generateSyncId(),
          parentId: savedParentId,
          parentSyncId: parentSyncId || "sys_security",
        };
        store.add(memoData);
      };
      if (savedParentId) {
        store.get(savedParentId).onsuccess = (ev) => {
          const pf = ev.target.result;
          insertNew(pf && pf.syncId ? pf.syncId : "sys_security");
        };
      } else {
        insertNew("sys_security");
      }
    }

    tx.oncomplete = () => {
      isSaving = false;
      saveTimer = null;
      if (typeof updateUIState === "function") updateUIState("saved");
      if (typeof loadMemoList === "function") loadMemoList(true);
      if (typeof updateUnsyncedCount === "function") updateUnsyncedCount();
      if (typeof triggerBackgroundSync === "function") triggerBackgroundSync();
    };
  } catch (err) {
    console.warn("보안 노트 스냅샷 암호화 저장 오류:", err);
  }
}

window.saveSecureMemoSnapshotAndWipe = saveSecureMemoSnapshotAndWipe;