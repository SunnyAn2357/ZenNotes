// 🎯 [V4.6.3] 스마트 백스페이스 추적 전역 상태 변수
let lastAutoConvertedList = null;

// 🎯 [V1.9.6] 코드 블록 확장 언어 카탈로그 (총 41종: 웹 · 백엔드 · 웹서버/WAS · 인프라 · 쉘)
const ZEN_CODE_LANGUAGE_CATALOG = [
    // 기본 / 문서
    { key: 'plain', label: 'Plain Text', category: '기본 / 문서', keywords: 'txt text none raw 일반' },
    { key: 'markdown', label: 'Markdown', category: '기본 / 문서', keywords: 'md mdx 마크다운' },
    { key: 'diff', label: 'Diff (Git)', category: '기본 / 문서', keywords: 'patch git diff' },

    // 웹 / 프론트엔드
    { key: 'html', label: 'HTML', category: '웹 / 프론트엔드', keywords: 'htm html5 svg xhtml 웹' },
    { key: 'css', label: 'CSS', category: '웹 / 프론트엔드', keywords: 'style stylesheet 스타일' },
    { key: 'scss', label: 'SCSS / SASS', category: '웹 / 프론트엔드', keywords: 'scss sass less' },
    { key: 'javascript', label: 'JavaScript', category: '웹 / 프론트엔드', keywords: 'js jsx mjs cjs node es6' },
    { key: 'typescript', label: 'TypeScript', category: '웹 / 프론트엔드', keywords: 'ts tsx 타입스크립트' },
    { key: 'json', label: 'JSON', category: '웹 / 프론트엔드', keywords: 'jsonc json5 package tsconfig' },
    { key: 'graphql', label: 'GraphQL', category: '웹 / 프론트엔드', keywords: 'gql schema query' },

    // 서버 · 백엔드
    { key: 'java', label: 'Java', category: '서버 · 백엔드', keywords: 'jdk spring jsp servlet' },
    { key: 'kotlin', label: 'Kotlin', category: '서버 · 백엔드', keywords: 'kt kts android 코틀린' },
    { key: 'python', label: 'Python', category: '서버 · 백엔드', keywords: 'py py3 fastapi django flask 파이썬' },
    { key: 'php', label: 'PHP', category: '서버 · 백엔드', keywords: 'php8 laravel wordpress' },
    { key: 'go', label: 'Go', category: '서버 · 백엔드', keywords: 'golang 고' },
    { key: 'rust', label: 'Rust', category: '서버 · 백엔드', keywords: 'rs cargo 러스트' },
    { key: 'csharp', label: 'C#', category: '서버 · 백엔드', keywords: 'cs dotnet net8 wpf csharp' },
    { key: 'cpp', label: 'C / C++', category: '서버 · 백엔드', keywords: 'c cc cxx h hpp' },
    { key: 'ruby', label: 'Ruby', category: '서버 · 백엔드', keywords: 'rb rails gemfile' },
    { key: 'swift', label: 'Swift', category: '서버 · 백엔드', keywords: 'ios macos 스위프트' },
    { key: 'dart', label: 'Dart', category: '서버 · 백엔드', keywords: 'flutter 다트 플러터' },
    { key: 'scala', label: 'Scala', category: '서버 · 백엔드', keywords: 'spark play 스칼라' },
    { key: 'groovy', label: 'Groovy / Gradle', category: '서버 · 백엔드', keywords: 'gradle build gvy jenkins' },
    { key: 'lua', label: 'Lua', category: '서버 · 백엔드', keywords: 'openresty nginx lua' },
    { key: 'perl', label: 'Perl', category: '서버 · 백엔드', keywords: 'pl cgi 펄' },
    { key: 'r', label: 'R', category: '서버 · 백엔드', keywords: 'stats data 통계' },

    // 데이터베이스
    { key: 'sql', label: 'SQL', category: '데이터베이스', keywords: 'mysql postgresql postgres oracle mariadb sqlite query' },

    // 웹서버 · WAS · 인프라 · 설정
    { key: 'nginx', label: 'Nginx', category: '웹서버 · 인프라 · 설정', keywords: 'nginx.conf proxy reverse server location conf' },
    { key: 'apache', label: 'Apache', category: '웹서버 · 인프라 · 설정', keywords: 'httpd httpd.conf htaccess apacheconf virtualhost rewrite' },
    { key: 'accesslog', label: 'Access Log', category: '웹서버 · 인프라 · 설정', keywords: 'log logs apache nginx errorlog 접속로그' },
    { key: 'xml', label: 'XML (Tomcat / Spring)', category: '웹서버 · 인프라 · 설정', keywords: 'tomcat server.xml web.xml mybatis pom.xml jsp spring' },
    { key: 'properties', label: 'Properties (Tomcat / Spring)', category: '웹서버 · 인프라 · 설정', keywords: 'catalina.properties application.properties env dotenv 설정' },
    { key: 'ini', label: 'INI / TOML', category: '웹서버 · 인프라 · 설정', keywords: 'php.ini my.cnf toml conf cfg systemd' },
    { key: 'yaml', label: 'YAML', category: '웹서버 · 인프라 · 설정', keywords: 'yml docker-compose kubernetes k8s helm github actions' },
    { key: 'dockerfile', label: 'Dockerfile', category: '웹서버 · 인프라 · 설정', keywords: 'docker container 도커' },
    { key: 'http', label: 'HTTP', category: '웹서버 · 인프라 · 설정', keywords: 'rest api request response header curl' },
    { key: 'makefile', label: 'Makefile', category: '웹서버 · 인프라 · 설정', keywords: 'make build cmake' },

    // 쉘 / 스크립트
    { key: 'bash', label: 'Bash / Shell', category: '쉘 / 스크립트', keywords: 'sh zsh linux ubuntu centos catalina.sh terminal console' },
    { key: 'powershell', label: 'PowerShell', category: '쉘 / 스크립트', keywords: 'ps1 pwsh windows script 파워쉘' },
    { key: 'dos', label: 'Batch / CMD', category: '쉘 / 스크립트', keywords: 'bat cmd dos windows catalina.bat 배치' }
];
window.ZEN_CODE_LANGUAGE_CATALOG = ZEN_CODE_LANGUAGE_CATALOG;

if (typeof hljs !== 'undefined' && hljs && typeof hljs.configure === 'function') {
    hljs.configure({
        languages: ZEN_CODE_LANGUAGE_CATALOG.filter((item) => item.key !== 'plain').map((item) => item.key)
    });
}

function isLocalFileOrFolderPath(val) {
    if (!val || typeof val !== 'string') return false;
    const cleaned = val.trim().replace(/^["']|["']$/g, '');
    return /^[a-zA-Z]:[\\/]/.test(cleaned) ||
        /^\\\\/.test(cleaned) ||
        /^%[^%]+%[\\/]/.test(cleaned) ||
        /^file:\/\//i.test(cleaned);
}

function normalizeLinkInput(v) {
    if (!v || typeof v !== 'string') return v;
    const cleaned = v.trim().replace(/^["']|["']$/g, '');
    if (!cleaned) return '';
    if (isLocalFileOrFolderPath(cleaned) || /^(https?:\/\/|mailto:|tel:)/i.test(cleaned)) {
        return cleaned;
    }
    return 'http://' + cleaned;
}

const Link = Quill.import('formats/link');
class CustomLink extends Link {
    static create(v) {
        return super.create(normalizeLinkInput(v));
    }
    static sanitize(url) {
        if (isLocalFileOrFolderPath(url)) {
            return normalizeLinkInput(url);
        }
        return super.sanitize(url);
    }
}
Quill.register(CustomLink, true);

const BlockEmbed = Quill.import('blots/block/embed');
class DividerBlot extends BlockEmbed { }
DividerBlot.blotName = 'divider';
DividerBlot.tagName = 'hr';
Quill.register(DividerBlot);

// 🎯 [V4.9.0] 이미지 & PDF 조각 크기 조절(width, height, style, data-size) 영구 보존 및 Ctrl+Z 히스토리 호환 Blot
const BaseImage = Quill.import('formats/image');
const IMAGE_FORMAT_ATTRIBUTES = ['alt', 'height', 'width', 'style', 'data-size'];
class CustomImage extends BaseImage {
    static formats(domNode) {
        return IMAGE_FORMAT_ATTRIBUTES.reduce((formats, attribute) => {
            if (domNode.hasAttribute(attribute)) {
                formats[attribute] = domNode.getAttribute(attribute);
            }
            return formats;
        }, {});
    }
    format(name, value) {
        if (IMAGE_FORMAT_ATTRIBUTES.indexOf(name) > -1) {
            if (value) {
                this.domNode.setAttribute(name, value);
            } else {
                this.domNode.removeAttribute(name);
            }
        } else {
            super.format(name, value);
        }
    }
}
Quill.register(CustomImage, true);

// 🎯 [V3.3.1 핵심 개선] 셀 내부 줄바꿈 전용 SoftBreak Blot 등록 (length=1로 영속성 보장)
const Embed = Quill.import('blots/embed');
class SoftBreakBlot extends Embed {
    length() { return 1; }
    value() { return true; }
}
SoftBreakBlot.blotName = 'softbreak';
SoftBreakBlot.tagName = 'br';
SoftBreakBlot.className = 'ql-softbreak';
Quill.register(SoftBreakBlot, true);

// 🎯 [사용자님 통찰력 적용] 취소선 단위를 문단이 아닌 일반 글자(Inline)로 변경!
const Parchment = Quill.import('parchment');
const StrikeLineStyle = new Parchment.ClassAttributor('strike-line', 'ql-strike-line', {
    scope: Parchment.Scope.INLINE // 👈 BLOCK에서 INLINE으로 수정!
});
Quill.register(StrikeLineStyle, true);

// 🎯 [V4.2.0] & [V4.3.5] 인용구 내부 리스트(글머리 기호, 번호, 체크리스트) 지원용 블록 클래스 Attributor
const QuoteItemStyle = new Parchment.ClassAttributor('quote-item', 'ql-quote-item', {
    scope: Parchment.Scope.BLOCK
});
QuoteItemStyle.add = function(domNode, value) {
    if (value) {
        domNode.classList.add('ql-quote-item');
        return true;
    } else {
        domNode.classList.remove('ql-quote-item');
        domNode.classList.remove('ql-quote-item-true');
        return true;
    }
};
QuoteItemStyle.remove = function(domNode) {
    domNode.classList.remove('ql-quote-item');
    domNode.classList.remove('ql-quote-item-true');
};
QuoteItemStyle.value = function(domNode) {
    return (domNode.classList.contains('ql-quote-item') || domNode.classList.contains('ql-quote-item-true')) ? true : undefined;
};
Quill.register(QuoteItemStyle, true);

// 🎯 인용구·코드블록 서식 판별 및 코드블록 내 스마트 텍스트 목록(방식 A) 헬퍼
function isLineCodeBlock(line, formats) {
    return Boolean(
        (formats && formats['code-block']) ||
        (line && line.domNode && line.domNode.classList && line.domNode.classList.contains('ql-code-block'))
    );
}

function isLineInQuote(line, formats) {
    return Boolean(
        (formats && (formats.blockquote || formats['quote-item'])) ||
        (line && line.domNode && (
            line.domNode.tagName === 'BLOCKQUOTE' ||
            (line.domNode.classList && (line.domNode.classList.contains('ql-quote-item') || line.domNode.classList.contains('ql-quote-item-true')))
        ))
    );
}

function getCodeBlockPrefixKind(prefix) {
    if (!prefix) return null;
    if (prefix === '\u2610 ' || prefix === '\u2611 ') return 'check';
    if (prefix === '\u2022 ') return 'bullet';
    if (/^\d+\. $/.test(prefix)) return 'ordered';
    return null;
}

function toggleCodeBlockListPrefix(quillInstance, range, listType) {
    if (!quillInstance || !range) return false;
    const rawLines = quillInstance.getLines(range.index, range.length > 0 ? range.length : 1) || [];
    const codeLines = rawLines.filter((l) => isLineCodeBlock(l, typeof l.formats === 'function' ? l.formats() : null));
    if (codeLines.length === 0) return false;

    const lineInfos = codeLines.map((l) => {
        const start = quillInstance.getIndex(l);
        const text = l.domNode ? (l.domNode.textContent || '') : '';
        const m = text.match(/^([ \t]*)(\u2610 |\u2611 |\u2022 |\d+\. )?(.*)$/);
        const indent = m ? m[1] : '';
        const prefix = (m && m[2]) ? m[2] : '';
        const kind = getCodeBlockPrefixKind(prefix);
        return { line: l, start, text, indent, prefix, kind, newPrefix: '' };
    });

    const allAlreadySame = lineInfos.every((info) => info.kind === listType);
    let nextNum = 1;
    if (!allAlreadySame && listType === 'ordered') {
        const firstLine = lineInfos[0].line;
        const prev = firstLine ? firstLine.prev : null;
        if (prev && isLineCodeBlock(prev, typeof prev.formats === 'function' ? prev.formats() : null) && prev.domNode) {
            const pm = (prev.domNode.textContent || '').match(/^([ \t]*)(\d+)\. /);
            if (pm && pm[1] === lineInfos[0].indent) {
                nextNum = parseInt(pm[2], 10) + 1;
            }
        }
    }

    lineInfos.forEach((info) => {
        if (allAlreadySame) {
            info.newPrefix = '';
        } else if (listType === 'check') {
            info.newPrefix = '\u2610 ';
        } else if (listType === 'bullet') {
            info.newPrefix = '\u2022 ';
        } else if (listType === 'ordered') {
            info.newPrefix = `${nextNum++}. `;
        }
    });

    const Delta = Quill.import('delta');
    const delta = new Delta();
    let cursor = 0;
    lineInfos.forEach((info) => {
        const prefixStart = info.start + info.indent.length;
        if (prefixStart > cursor) delta.retain(prefixStart - cursor);
        if (info.prefix.length > 0) delta.delete(info.prefix.length);
        if (info.newPrefix.length > 0) delta.insert(info.newPrefix);
        cursor = prefixStart + info.prefix.length;
    });

    quillInstance.updateContents(delta, Quill.sources.USER);

    const first = lineInfos[0];
    if (range.length === 0) {
        const prefixEnd = first.start + first.indent.length + first.prefix.length;
        const targetPos = range.index <= prefixEnd
            ? first.start + first.indent.length + first.newPrefix.length
            : Math.max(first.start + first.indent.length, range.index + first.newPrefix.length - first.prefix.length);
        quillInstance.setSelection(targetPos, 0, Quill.sources.SILENT);
    } else {
        const firstShift = first.newPrefix.length - first.prefix.length;
        const totalShift = lineInfos.reduce((acc, it) => acc + it.newPrefix.length - it.prefix.length, 0);
        const newStart = range.index > first.start + first.indent.length
            ? Math.max(first.start + first.indent.length, range.index + firstShift)
            : range.index;
        const newEnd = Math.max(newStart, range.index + range.length + totalShift);
        quillInstance.setSelection(newStart, newEnd - newStart, Quill.sources.SILENT);
    }
    return true;
}

// ============================================================================
// 🎯 [정석 해결] 꼼수(setTimeout) 제거! Quill 네이티브 심장에 아이콘 직접 주입
// ============================================================================
let lastValidTextSelection = null; // 모바일/데스크톱 텍스트 블록 선택 보존용
let activeMenuSelection = null;    // 팝업/모달 열릴 때 백업용 (닫힐 때 블록 복원)

const icons = Quill.import('ui/icons');

// 1. 커스텀 기능 아이콘 (엔진이 모르는 기능들)
icons['special-char'] = '<i class="fa-regular fa-face-smile" style="font-size: 14px; color: var(--text-muted);" title="특수문자 / 이모티콘 (Ctrl+F10)"></i>';
icons['strike-line'] = '<i class="fa-solid fa-pen-slash" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['highlight'] = '<svg viewBox="0 0 18 18"><line class="ql-stroke" x1="5" x2="5" y1="3" y2="12"></line><line class="ql-stroke" x1="13" x2="13" y1="3" y2="12"></line><line class="ql-stroke" x1="5" x2="13" y1="7.5" y2="7.5"></line><rect class="ql-highlight-bar" x="3" y="14.5" width="12" height="2.4" rx="1.2" fill="#facc15"></rect></svg>';
icons['divider'] = '<i class="fa-solid fa-minus" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['markdown-help'] = '<i class="fa-brands fa-markdown" style="font-size: 15px; color: var(--text-muted);" title="마크다운 문법 (MD)"></i>';

// 2. 표 통합 드롭다운 아이콘 (Zen 철학: 단색 3x3 그리드 + 드롭다운 셰브론)
icons['table'] = '<svg viewBox="0 0 18 18"><rect class="ql-stroke" x="1.5" y="2.5" width="11.5" height="12.5" rx="1.4" stroke-width="1.3" fill="none"/><line class="ql-stroke" x1="1.5" y1="6.7" x2="13" y2="6.7" stroke-width="1.1"/><line class="ql-stroke" x1="1.5" y1="10.9" x2="13" y2="10.9" stroke-width="1.1"/><line class="ql-stroke" x1="7.25" y1="2.5" x2="7.25" y2="15" stroke-width="1.1"/><polyline class="ql-stroke" points="14.2 7.8 15.6 9.5 17 7.8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

icons['undo'] = '<i class="fa-solid fa-rotate-left" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['redo'] = '<i class="fa-solid fa-rotate-right" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['code-block'] = '<i class="fa-solid fa-code" style="font-size: 14px; color: var(--text-muted);"></i>';

// 3. 리스트 (체크리스트 포함) & [V1.11.4] 목록/정렬 통합 드롭다운 아이콘
if (!icons['list']) icons['list'] = {};
icons['list']['check'] = '<i class="fa-solid fa-list-check" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['list-menu'] = '<i class="fa-solid fa-list-check" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['align-menu'] = '<i class="fa-solid fa-align-left" style="font-size: 14px; color: var(--text-muted);"></i>';

// 4. 정렬 개별 버튼 (내부 포맷 호환용)
if (!icons['align']) icons['align'] = {};
icons['align'][''] = '<i class="fa-solid fa-align-left" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['align']['center'] = '<i class="fa-solid fa-align-center" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['align']['right'] = '<i class="fa-solid fa-align-right" style="font-size: 14px; color: var(--text-muted);"></i>';
icons['align']['justify'] = '<i class="fa-solid fa-align-justify" style="font-size: 14px; color: var(--text-muted);"></i>';

function applyListFormat(quillInstance, value) {
    if (!quillInstance) return;
    let range = quillInstance.getSelection() || (quillInstance.selection && quillInstance.selection.savedRange);
    if (!range) {
        const fallbackIdx = Math.max(0, quillInstance.getLength() - 1);
        quillInstance.setSelection(fallbackIdx, 0, Quill.sources.SILENT);
        range = { index: fallbackIdx, length: 0 };
    }

    const targetLen = range.length > 0 ? range.length : 1;
    const lines = quillInstance.getLines(range.index, targetLen) || [];
    if (lines.length > 0 && lines.every((l) => isLineCodeBlock(l, typeof l.formats === 'function' ? l.formats() : null))) {
        toggleCodeBlockListPrefix(quillInstance, range, value);
        return;
    }

    const formats = quillInstance.getFormat(range);
    const [line] = quillInstance.getLine(range.index);
    const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : formats;
    const currentList = formats.list || lineFormats.list;

    let targetList;
    if (value === 'check') {
        if (currentList === 'checked' || currentList === 'unchecked' || currentList === 'check') {
            targetList = false;
        } else {
            targetList = 'unchecked';
        }
    } else {
        targetList = (currentList === value) ? false : value;
    }

    const editableSnapshots = lines
        .filter((l) => !isLineCodeBlock(l, typeof l.formats === 'function' ? l.formats() : null))
        .map((l) => ({
            idx: quillInstance.getIndex(l),
            inQuote: isLineInQuote(l, typeof l.formats === 'function' ? l.formats() : {})
        }));

    if (editableSnapshots.length === 0) return;

    editableSnapshots.forEach((item) => {
        quillInstance.formatLine(item.idx, 1, 'list', targetList, Quill.sources.USER);
        if (item.inQuote) {
            if (targetList) {
                quillInstance.formatLine(item.idx, 1, 'quote-item', true, Quill.sources.USER);
            } else {
                quillInstance.formatLine(item.idx, 1, 'quote-item', false, Quill.sources.USER);
                quillInstance.formatLine(item.idx, 1, 'blockquote', true, Quill.sources.USER);
            }
        }
    });
}

// [2] 에디터 본체 설정
const quill = new Quill('#editor', {
    theme: 'snow',
    bounds: '.col-center',
    placeholder: '여기에 지식을 기록하세요...',
    modules: {
        syntax: {
            hljs: window.hljs,
            languages: ZEN_CODE_LANGUAGE_CATALOG.map(({ key, label }) => ({ key, label }))
        },
        table: true,
        history: { delay: 1000, maxStack: 100, userOnly: true },
        keyboard: {
            bindings: {
                // 🎯 [V4.6.3] Quill 2.0 내장 자동 목록 변환('list autofill') 오버라이드
                // - 환경설정에서 '자동 글머리·목록 변환' OFF 시: 스페이스 입력 시 목록으로 변환되지 않고 공백 유지!
                // - 변환 ON 시: 스마트 백스페이스 복원용 lastAutoConvertedList 상태 정확히 기록!
                'list autofill': {
                    key: ' ',
                    shiftKey: null,
                    collapsed: true,
                    format: { 'code-block': false, blockquote: false, table: false },
                    prefix: /^\s*?(\d+\.|-|\*|\[ ?\]|\[x\])$/,
                    handler: function (range, context) {
                        if (localStorage.getItem('zen_setting_auto_list') === 'false') {
                            lastAutoConvertedList = null;
                            return true; // Quill 내장 변환 차단! 일반 공백 입력 허용 (- 텍스트 유지)
                        }

                        if (this.quill.scroll.query('list') == null) return true;
                        const length = context.prefix.length;
                        const [line, offset] = this.quill.getLine(range.index);
                        if (offset > length) return true;

                        let value;
                        const trimmed = context.prefix.trim();
                        switch (trimmed) {
                            case '[]':
                            case '[ ]':
                                value = 'unchecked';
                                break;
                            case '[x]':
                                value = 'checked';
                                break;
                            case '-':
                            case '*':
                                value = 'bullet';
                                break;
                            default:
                                value = 'ordered';
                        }

                        lastAutoConvertedList = {
                            lineIndex: range.index - length,
                            prefix: trimmed,
                            isInsideQuote: false,
                            timestamp: Date.now()
                        };

                        this.quill.deleteText(range.index - length, length, Quill.sources.USER);
                        this.quill.formatLine(range.index - length, 1, 'list', value, Quill.sources.USER);
                        this.quill.setSelection(range.index - length, Quill.sources.SILENT);
                        return false;
                    }
                },
                // 🎯 [V4.6.0] 스마트 백스페이스 (자동 글머리기호/목록 변환 직후 Backspace 입력 시 원래 기호로 즉시 복원)
                'smart-list-undo': {
                    key: 'Backspace',
                    handler: function (range, context) {
                        if (localStorage.getItem('zen_setting_smart_undo') === 'false') return true;
                        if (!lastAutoConvertedList) return true;

                        const now = Date.now();
                        if (now - lastAutoConvertedList.timestamp < 6000) {
                            const [line, offset] = this.quill.getLine(range.index);
                            if (line && line.formats().list) {
                                const lineIndex = this.quill.getIndex(line);
                                const prefixToRestore = lastAutoConvertedList.prefix + ' ';
                                const isInsideQuote = lastAutoConvertedList.isInsideQuote;
                                lastAutoConvertedList = null;

                                this.quill.formatLine(lineIndex, 1, 'list', false, Quill.sources.USER);
                                if (isInsideQuote) {
                                    this.quill.formatLine(lineIndex, 1, 'quote-item', false, Quill.sources.USER);
                                    this.quill.formatLine(lineIndex, 1, 'blockquote', true, Quill.sources.USER);
                                }
                                this.quill.insertText(lineIndex, prefixToRestore, Quill.sources.USER);
                                this.quill.setSelection(lineIndex + prefixToRestore.length, Quill.sources.USER);
                                return false; // 기본 Backspace 동작 방지
                            }
                        }
                        lastAutoConvertedList = null;
                        return true;
                    }
                },
                // 🎯 [표 개선] Ctrl+Enter (Cmd+Enter): 표 중간 어디서든 표 바로 아래로 탈출!
                'table-cell-ctrl-enter': {
                    key: 'Enter',
                    shortKey: true,
                    format: ['table'],
                    handler: function (range) {
                        const tableModule = this.quill.getModule('table');
                        if (tableModule) {
                            const [table] = tableModule.getTable(range);
                            if (table) {
                                const tableEnd = table.offset() + table.length();
                                const Delta = Quill.import('delta');
                                const delta = new Delta().retain(tableEnd).insert('\n');
                                this.quill.updateContents(delta, Quill.sources.USER);
                                this.quill.setSelection(tableEnd, Quill.sources.USER);
                                return false;
                            }
                        }
                        return true;
                    }
                },
                // 🎯 [표 개선] Quill 순정 버그 수정: 첫 행에서 Enter 누를 때 표 위 빈 줄로 정상 탈출
                'table enter': {
                    key: 'Enter',
                    shiftKey: null,
                    format: ['table'],
                    handler: function (range) {
                        const tableModule = this.quill.getModule('table');
                        if (!tableModule) return true;
                        const [table, row] = tableModule.getTable(range);
                        if (!table || !row) return true;

                        const isFirstRow = (row.prev == null);
                        const isLastRow = (row.next == null);
                        const Delta = Quill.import('delta');

                        if (isFirstRow) {
                            const tableStart = table.offset();
                            const delta = new Delta();
                            if (tableStart > 0) delta.retain(tableStart);
                            delta.insert('\n');
                            this.quill.updateContents(delta, Quill.sources.USER);
                            this.quill.setSelection(tableStart, Quill.sources.USER);
                            return false;
                        } else if (isLastRow) {
                            const tableEnd = table.offset() + table.length();
                            const delta = new Delta().retain(tableEnd).insert('\n');
                            this.quill.updateContents(delta, Quill.sources.USER);
                            this.quill.setSelection(tableEnd, Quill.sources.USER);
                            return false;
                        }
                        return false; // 중간 행에서는 아무 동작도 하지 않음 (순정 동일)
                    }
                },
                // 🎯 [V4.3.5 / V1.2.2] 인용구 내부 리스트 줄바꿈 시 quote-item 및 들여쓰기 유지
                'quote-item enter': {
                    key: 'Enter',
                    collapsed: true,
                    format: ['quote-item'],
                    empty: false,
                    handler: function (range, context) {
                        const [line] = this.quill.getLine(range.index);
                        const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : {};
                        const listFormat = (context.format && context.format.list) || lineFormats.list || 'bullet';
                        const nextList = (listFormat === 'checked') ? 'unchecked' : listFormat;
                        const indentVal = (context.format && context.format.indent) || lineFormats.indent;

                        const fmtObj = {
                            'list': nextList,
                            'quote-item': true
                        };
                        if (indentVal) {
                            fmtObj.indent = indentVal;
                        }

                        this.quill.insertText(range.index, '\n', Quill.sources.USER);
                        this.quill.formatLine(range.index + 1, 1, fmtObj, Quill.sources.USER);
                        this.quill.setSelection(range.index + 1, 0, Quill.sources.SILENT);
                        return false;
                    }
                },
                // 🎯 [V4.2.0 / V4.3.5 / V1.2.2] 인용구 내부 리스트 빈 줄에서 Enter:
                // 들여쓰기가 있으면 1단계 내어쓰기, 최상위이면 일반 인용구(blockquote)로 전환
                'quote-item empty enter': {
                    key: 'Enter',
                    collapsed: true,
                    format: ['quote-item'],
                    empty: true,
                    handler: function (range, context) {
                        const [line] = this.quill.getLine(range.index);
                        const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : {};
                        const curIndent = parseInt((context.format && context.format.indent) || lineFormats.indent || 0, 10) || 0;
                        if (curIndent > 0) {
                            this.quill.formatLine(range.index, 1, 'indent', curIndent > 1 ? curIndent - 1 : false, Quill.sources.USER);
                            this.quill.formatLine(range.index, 1, 'quote-item', true, Quill.sources.USER);
                            return false;
                        }
                        this.quill.formatLine(range.index, 1, 'list', false, Quill.sources.USER);
                        this.quill.formatLine(range.index, 1, 'quote-item', false, Quill.sources.USER);
                        this.quill.formatLine(range.index, 1, 'blockquote', true, Quill.sources.USER);
                        return false;
                    }
                },
                // 🎯 [V4.2.0] 인용구 빈 줄에서 Enter: 인용구 서식 해제 및 일반 본문으로 탈출
                'blockquote empty enter': {
                    key: 'Enter',
                    collapsed: true,
                    format: ['blockquote'],
                    empty: true,
                    handler: function (range, context) {
                        this.quill.formatLine(range.index, 1, 'blockquote', false, Quill.sources.USER);
                        return false;
                    }
                },
                // 🎯 [V1.2.2] 코드블록 내부 스마트 텍스트 목록(체크/글머리/번호) 자동 이어쓰기 및 해제
                'code-block smart list enter': {
                    key: 'Enter',
                    collapsed: true,
                    shiftKey: false,
                    format: ['code-block'],
                    handler: function (range, context) {
                        const [line, offset] = this.quill.getLine(range.index);
                        const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : context.format;
                        if (!isLineCodeBlock(line, lineFormats)) return true;

                        const rawText = (line && line.domNode) ? (line.domNode.textContent || '') : '';
                        const match = rawText.match(/^([ \t]*)(\u2610 |\u2611 |\u2022 |(\d+)\. )(.*)$/);
                        if (!match) return true;

                        const indent = match[1];
                        const prefix = match[2];
                        const numStr = match[3];
                        const rest = match[4];

                        if (offset < indent.length) return true;

                        // 빈 목록 줄에서 Enter 시 기호만 깔끔히 제거 (코드블록 내부 유지)
                        if (rest.trim() === '' && offset >= indent.length + prefix.length) {
                            const lineStart = this.quill.getIndex(line);
                            this.quill.deleteText(lineStart + indent.length, prefix.length, Quill.sources.USER);
                            this.quill.setSelection(lineStart + indent.length, 0, Quill.sources.SILENT);
                            return false;
                        }

                        let nextPrefix = prefix;
                        if (prefix === '\u2611 ' || prefix === '\u2610 ') {
                            nextPrefix = '\u2610 ';
                        } else if (numStr) {
                            nextPrefix = `${parseInt(numStr, 10) + 1}. `;
                        }

                        const codeBlockVal = (lineFormats && lineFormats['code-block']) || (context.format && context.format['code-block']) || true;
                        const Delta = Quill.import('delta');
                        const delta = new Delta();
                        if (range.index > 0) delta.retain(range.index);
                        delta.insert('\n', { 'code-block': codeBlockVal });
                        delta.insert(indent + nextPrefix);
                        this.quill.updateContents(delta, Quill.sources.USER);
                        this.quill.setSelection(range.index + 1 + indent.length + nextPrefix.length, 0, Quill.sources.SILENT);
                        return false;
                    }
                }
            }
        },
        // 🎯 [신규 장착] 클립보드 복사/붙여넣기 시 강제 서식 제거 엔진 (V2.0 기능 통합본 + V1.8.11 표/형광펜 매처)
        clipboard: {
            matchers: [
                // 모든 HTML 요소(Node.ELEMENT_NODE)를 붙여넣을 때 발동
                [Node.ELEMENT_NODE, function (node, delta) {
                    const isZenHighlight = node && node.nodeType === 1 && (
                        node.tagName === 'MARK' ||
                        (typeof node.hasAttribute === 'function' && node.hasAttribute('data-zen-highlight'))
                    );
                    const hasOwnBg = node && node.nodeType === 1 && (
                        Boolean(node.style && (node.style.backgroundColor || node.style.background)) ||
                        Boolean(node.classList && Array.from(node.classList).some(c => c.startsWith('ql-bg-')))
                    );
                    const tagUpper = node && node.nodeType === 1 ? String(node.tagName || '').toUpperCase() : '';
                    const inPre = node && node.nodeType === 1 && node.closest && Boolean(node.closest('pre'));
                    const inlineWeight = node && node.nodeType === 1 && node.style ? String(node.style.fontWeight || '').trim() : '';
                    const weightNum = parseInt(inlineWeight, 10);
                    const clsStr = (node && node.nodeType === 1 && node.getAttribute) ? (node.getAttribute('class') || '') : '';
                    const hasSemiOrTailwindBold = !inPre && !/^(H[1-6]|PRE|CODE)$/.test(tagUpper) && (
                        (!Number.isNaN(weightNum) && weightNum >= 600 && weightNum < 700) ||
                        /\b(font-bold|font-semibold|font-extrabold|font-black)\b/i.test(clsStr)
                    );
                    delta.ops.forEach(op => {
                        // 만약 글자에 서식(attributes)이 묻어있다면
                        if (op.attributes) {
                            // 외부에서 묻어온 글자색, 배경색, 폰트를 삭제하여 앱 테마를 따르게 함 (형광펜 <mark> 제외)
                            delete op.attributes.color;
                            if (!isZenHighlight && hasOwnBg) {
                                if (!node.querySelector || !node.querySelector('mark, [data-zen-highlight]') || op.attributes.background !== '#fef08a') {
                                    delete op.attributes.background;
                                }
                            }
                            delete op.attributes.font;
                        }
                        if (hasSemiOrTailwindBold && typeof op.insert === 'string' && !/^\n+$/.test(op.insert)) {
                            op.attributes = { ...(op.attributes || {}), bold: true };
                        }
                    });
                    return delta;
                }],
                ['mark', function (node, delta) {
                    const Delta = Quill.import('delta');
                    return delta.reduce((acc, op) => {
                        if (!op.insert) return acc;
                        return acc.insert(op.insert, { ...(op.attributes || {}), background: '#fef08a' });
                    }, new Delta());
                }],
                ['br.ql-softbreak', function () {
                    const Delta = Quill.import('delta');
                    return new Delta().insert({ softbreak: true });
                }]
            ]
        },
        toolbar: {
            container: [
                // --- 1행 ---
                ['undo', 'redo'],
                [{ 'header': [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike', 'strike-line', 'highlight',
                    { 'color': ['#111827', '#475569', '#dc2626', '#c2410c', '#b45309', '#15803d', '#0f766e', '#1d4ed8', '#4338ca', '#7e22ce', '#be185d', false] },
                    { 'background': ['#fef08a', '#fed7aa', '#fecdd3', '#fbcfe8', '#e9d5ff', '#c7d2fe', '#bfdbfe', '#a7f3d0', '#bbf7d0', '#e2e8f0', '#fef9c3', false] }
                ],
                ['list-menu'],
                ['align-menu'],
                ['table'],
                ['special-char', 'blockquote', 'code-block', 'divider'],
                ['link', 'image', 'video'],
                ['clean'],
                ['markdown-help']
            ],
            handlers: {
                'special-char': function () {
                    openSpecialCharModal();
                },
                'markdown-help': function () {
                    openMarkdownHelpModal();
                },
                // 🎯 [V4.2.0] & [V4.3.5] 인용구 내부 리스트(글머리, 번호, 체크) 연동 툴바 핸들러
                // 🎯 [V1.11.4] PC + 모바일 목록 통합 버튼('list-menu') 및 정렬 통합 버튼('align-menu')
                'list': function (value) {
                    applyListFormat(this.quill, value);
                },
                'list-menu': function () {
                    toggleListToolbarMenu();
                },
                'align-menu': function () {
                    toggleAlignToolbarMenu();
                },
                // 🎯 [V4.2.0 / V4.3.5 / V1.2.2] 인용구 툴바 핸들러: 다중 줄·혼합 목록 일괄 전환
                'blockquote': function (value) {
                    const range = this.quill.getSelection();
                    if (!range) return;
                    const targetLen = range.length > 0 ? range.length : 1;
                    const lines = this.quill.getLines(range.index, targetLen) || [];
                    const editableLines = lines.filter((l) => !isLineCodeBlock(l, typeof l.formats === 'function' ? l.formats() : null));
                    if (editableLines.length === 0) return;

                    const allQuoted = editableLines.every((l) => isLineInQuote(l, typeof l.formats === 'function' ? l.formats() : {}));
                    const nextState = !allQuoted;

                    editableLines.forEach((l) => {
                        const idx = this.quill.getIndex(l);
                        const lf = (typeof l.formats === 'function') ? l.formats() : {};
                        const hasList = !!(lf.list || (l.domNode && l.domNode.tagName === 'LI'));
                        if (hasList) {
                            this.quill.formatLine(idx, 1, 'quote-item', nextState, Quill.sources.USER);
                        } else {
                            this.quill.formatLine(idx, 1, 'blockquote', nextState, Quill.sources.USER);
                        }
                    });
                },
                // 🎯 [V1.0.4] 스마트 하이퍼링크 연결 모달 (선택 텍스트 유무 무관, URL · 파일 · 폴더 통합)
                'link': function (value) {
                    if (value) {
                        openLinkInsertModal();
                    } else {
                        this.quill.format('link', false);
                        removeLinkSelectionHighlight();
                        activeMenuSelection = null;
                    }
                },
                'undo': function () { this.quill.history.undo(); },
                'redo': function () { this.quill.history.redo(); },
                'table': function () {
                    toggleTableToolbarMenu();
                },
                'video': customVideoHandler,

                // 🎯 [V4.8.0] 이미지/PDF 확장 삽입 핸들러 (현재 노트 '삽입 전용')
                'image': function () {
                    const input = document.createElement('input');
                    input.setAttribute('type', 'file');
                    input.setAttribute('accept', 'image/*,application/pdf,.pdf');
                    input.onchange = () => {
                        const file = input.files[0];
                        if (!file) return;
                        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
                        if (isPdf) {
                            if (typeof insertPdfIntoCurrentMemo === 'function') {
                                insertPdfIntoCurrentMemo(file);
                            } else if (typeof handleFileImport === 'function') {
                                handleFileImport({ target: { files: [file], value: '' } });
                            }
                        } else if (file.type.startsWith('image/')) {
                            handleImageFiles([file]);
                        } else {
                            if (typeof insertFileIntoCurrentMemo === 'function') {
                                insertFileIntoCurrentMemo(file);
                            }
                        }
                    };
                    if (typeof openFilePickerWithAutoLockPause === 'function') {
                        openFilePickerWithAutoLockPause(input);
                    } else {
                        input.click();
                    }
                },

                // 🎯 줄 전체 글자(Inline)에 취소선을 긋고 투명 방어막 전개
                'highlight': function () {
                    const range = this.quill.getSelection(true);
                    if (!range) return;
                    const curFmt = this.quill.getFormat(range);
                    const curBg = curFmt && curFmt.background ? String(curFmt.background).toLowerCase() : '';
                    const isYellow = curBg === '#fef08a' || curBg === 'rgb(254, 240, 138)';
                    this.quill.format('background', isYellow ? false : '#fef08a', Quill.sources.USER);
                },
                'strike-line': function () {
                    const range = this.quill.getSelection();
                    if (!range) return;
                    const isStrikeVal = (v) => v === true || v === 'true';

                    // 1. 여러 줄(또는 범위) 블록 선택 시: 선택된 모든 줄에 일괄 취소선 적용/해제
                    if (range.length > 0) {
                        const rawLines = this.quill.getLines(range.index, range.length) || [];
                        const selEnd = range.index + range.length;
                        const targets = [];
                        for (let i = 0; i < rawLines.length; i++) {
                            const ln = rawLines[i];
                            if (!ln) continue;
                            const lineIndex = this.quill.getIndex(ln);
                            // 선택 끝이 다음 줄의 정확히 0번째 오프셋(직전 줄 개행까지만 드래그)에 걸친 경우 제외
                            if (i > 0 && lineIndex >= selEnd) continue;
                            const lineLength = Math.max(0, ln.length() - 1);
                            targets.push({ index: lineIndex, length: lineLength });
                        }
                        if (targets.length > 0) {
                            const nonEmpty = targets.filter((t) => {
                                if (t.length <= 0) return false;
                                const raw = this.quill.getText(t.index, t.length);
                                return raw.replace(/\u200B/g, '').length > 0;
                            });
                            const checkList = nonEmpty.length > 0 ? nonEmpty : targets;
                            const allStruck = checkList.every((t) => {
                                if (t.length <= 0) {
                                    return isStrikeVal(this.quill.getFormat(t.index, 0)['strike-line']);
                                }
                                const raw = this.quill.getText(t.index, t.length);
                                let visibleLen = raw.length;
                                while (visibleLen > 0 && raw[visibleLen - 1] === '\u200B') {
                                    visibleLen -= 1;
                                }
                                if (visibleLen <= 0) {
                                    return isStrikeVal(this.quill.getFormat(t.index, 0)['strike-line']);
                                }
                                const fmt = this.quill.getFormat(t.index, visibleLen);
                                return Boolean(fmt && isStrikeVal(fmt['strike-line']));
                            });

                            const nextState = !allStruck;
                            for (let i = 0; i < targets.length; i++) {
                                const t = targets[i];
                                if (t.length > 0) {
                                    this.quill.formatText(t.index, t.length, 'strike-line', nextState, Quill.sources.USER);
                                }
                            }

                            if (nextState) {
                                const lastT = (nonEmpty.length > 0 ? nonEmpty[nonEmpty.length - 1] : targets[targets.length - 1]);
                                if (lastT && lastT.length > 0) {
                                    const lastEnd = lastT.index + lastT.length;
                                    const tailChar = this.quill.getText(Math.max(0, lastEnd - 1), 1);
                                    if (tailChar === '\u200B') {
                                        this.quill.formatText(lastEnd - 1, 1, 'strike-line', false, Quill.sources.SILENT);
                                    } else {
                                        this.quill.insertText(lastEnd, '\u200B', { 'strike-line': false }, Quill.sources.USER);
                                    }
                                }
                            }

                            this.quill.setSelection(range.index, range.length, Quill.sources.SILENT);
                            return;
                        }
                    }

                    // 2. 단일 커서 위치: 현재 커서가 있는 '줄' 전체에 취소선 블록 토글
                    const [line] = this.quill.getLine(range.index);
                    if (!line) return;
                    const lineIndex = this.quill.getIndex(line);
                    const lineLength = Math.max(0, line.length() - 1); // 엔터 제외

                    // 현재 줄의 글자(또는 빈 줄)가 속성을 가졌는지 확인
                    const isStruck = lineLength === 0
                        ? isStrikeVal(this.quill.getFormat(range)['strike-line'])
                        : isStrikeVal(this.quill.getFormat(lineIndex, 1)['strike-line']);

                    if (isStruck) {
                        // 끄기: 줄 전체 글자의 취소선 속성 제거
                        if (lineLength > 0) this.quill.formatText(lineIndex, lineLength, 'strike-line', false, Quill.sources.USER);
                        this.quill.format('strike-line', false, Quill.sources.USER);
                    } else {
                        // 켜기:
                        if (lineLength > 0) {
                            // 1) 글자가 있으면 줄 전체 글자에 속성을 쫙 바르고
                            this.quill.formatText(lineIndex, lineLength, 'strike-line', true, Quill.sources.USER);

                            // 2) 🎯 사용자님의 K-마크다운 방어막 전개!
                            const lineEnd = lineIndex + lineLength;
                            const tailChar = this.quill.getText(Math.max(0, lineEnd - 1), 1);
                            if (tailChar === '\u200B') {
                                this.quill.formatText(lineEnd - 1, 1, 'strike-line', false, Quill.sources.SILENT);
                                this.quill.setSelection(lineEnd, Quill.sources.SILENT);
                            } else {
                                this.quill.insertText(lineEnd, '\u200B', Quill.sources.USER); // 끝에 투명 문자 삽입
                                this.quill.setSelection(lineEnd + 1, Quill.sources.SILENT);   // 그 뒤로 커서 피신
                            }
                            this.quill.format('strike-line', false, Quill.sources.USER);  // 서식 강제 해제!
                        } else {
                            // 빈 줄이면 그냥 커서에만 켬
                            this.quill.format('strike-line', true, Quill.sources.USER);
                        }
                    }
                },

                // 🎯 스마트 가로 구분선 (원클릭 즉시 생성 + 밑에 정확히 딱 1줄만 생성)
                'divider': function () {
                    const range = this.quill.getSelection(true);
                    if (!range) return;

                    const [line] = this.quill.getLine(range.index);
                    if (!line) return;

                    const lineStart = this.quill.getIndex(line);
                    const isLineEmpty = line.length() <= 1;
                    const Delta = Quill.import('delta');

                    if (isLineEmpty) {
                        // 1) 빈 줄인 경우: 현재 빈 줄 자리에 구분선을 넣고, 바로 밑에 딱 1줄 빈 줄 생성
                        const delta = new Delta();
                        if (lineStart > 0) delta.retain(lineStart);
                        delta.delete(1).insert({ divider: true }).insert('\n');
                        this.quill.updateContents(delta, Quill.sources.USER);
                        this.quill.setSelection(lineStart + 1, 0, Quill.sources.USER);
                    } else {
                        // 2) 글을 쓰던 중인 경우: 쓰던 글 바로 아래에 구분선을 넣고, 그 아래에 딱 1줄 빈 줄 생성
                        const lineEnd = lineStart + line.length();
                        const delta = new Delta();
                        if (lineEnd > 0) delta.retain(lineEnd);
                        delta.insert({ divider: true }).insert('\n');
                        this.quill.updateContents(delta, Quill.sources.USER);
                        this.quill.setSelection(lineEnd + 1, 0, Quill.sources.USER);
                    }
                }
            }
        }
    }

});

// 🎯 [V4.6.3] 스마트 백스페이스 (자동 글머리기호/목록 변환 직후 Backspace 입력 시 원래 기호로 100% 즉시 복원)
// Quill 내부 바인딩보다 먼저 실행되도록 DOM keydown 캡처(capture) 단계에서 최우선 가로챔
quill.root.addEventListener('keydown', function (e) {
    if (e.key === 'Backspace' && !e.isComposing) {
        if (localStorage.getItem('zen_setting_smart_undo') === 'false') return;
        if (!lastAutoConvertedList) return;

        const now = Date.now();
        if (now - lastAutoConvertedList.timestamp < 10000) {
            const sel = quill.getSelection();
            if (sel) {
                const [line] = quill.getLine(sel.index);
                if (line && line.formats().list) {
                    const lineText = line.domNode ? line.domNode.textContent : '';
                    if (!lineText || lineText.trim() === '' || sel.index <= lastAutoConvertedList.lineIndex + 1) {
                        e.preventDefault();
                        e.stopPropagation();
                        e.stopImmediatePropagation();

                        const lineIndex = quill.getIndex(line);
                        const prefixToRestore = lastAutoConvertedList.prefix + ' ';
                        const isInsideQuote = lastAutoConvertedList.isInsideQuote;
                        lastAutoConvertedList = null;

                        quill.formatLine(lineIndex, 1, 'list', false, Quill.sources.USER);
                        if (isInsideQuote) {
                            quill.formatLine(lineIndex, 1, 'quote-item', false, Quill.sources.USER);
                            quill.formatLine(lineIndex, 1, 'blockquote', true, Quill.sources.USER);
                        }
                        quill.insertText(lineIndex, prefixToRestore, Quill.sources.USER);
                        quill.setSelection(lineIndex + prefixToRestore.length, Quill.sources.USER);
                        return;
                    }
                }
            }
        }
        lastAutoConvertedList = null;
    }
}, true);

// 🎯 [V4.7.0] 툴바 전체 버튼 및 피커 네이티브 툴팁(title) 전수 장착 (단축키 & 문법 안내)
function initToolbarTooltips() {
    const toolbarTitles = {
        // 실행 취소 / 다시 실행
        '.ql-toolbar button.ql-undo': '실행 취소 (Ctrl+Z)',
        '.ql-toolbar button.ql-redo': '다시 실행 (Ctrl+Y / Ctrl+Shift+Z)',

        // 제목 및 서식
        '.ql-toolbar .ql-header': '제목 크기 (H1: #, H2: ##, H3: ###)',
        '.ql-toolbar button.ql-bold': '굵게 (Ctrl+B / **텍스트**)',
        '.ql-toolbar button.ql-italic': '기울임 (Ctrl+I / *텍스트*)',
        '.ql-toolbar button.ql-underline': '밑줄 (Ctrl+U / __텍스트__)',
        '.ql-toolbar button.ql-strike': '취소선 (~~텍스트~~)',
        '.ql-toolbar button.ql-strike-line': '취소선 블록',
        '.ql-toolbar button.ql-highlight': '형광펜 (==텍스트==)',
        '.ql-toolbar .ql-color': '글자 색상',
        '.ql-toolbar .ql-background': '배경색',

        // 목록 / 체크리스트 (통합)
        '.ql-toolbar button.ql-list-menu': '목록 (체크리스트 · 글머리 숫자 · 글머리 기호)',

        // 정렬 (통합)
        '.ql-toolbar button.ql-align-menu': '문단 정렬',

        // 표 (Table 통합 드롭다운)
        '.ql-toolbar button.ql-table': '표 삽입 · 편집 (Ctrl+Alt+T)',

        // 특수 요소
        '.ql-toolbar button.ql-special-char': '특수문자 입력',
        '.ql-toolbar button.ql-blockquote': '인용구 (> 텍스트)',
        '.ql-toolbar button.ql-code-block': '코드 블록 (```언어)',
        '.ql-toolbar button.ql-divider': '구분선 (--- / ___ / ***)',

        // 미디어 / 링크
        '.ql-toolbar button.ql-link': '하이퍼링크 연결 (URL·파일·폴더) (Ctrl+K)',
        '.ql-toolbar button.ql-image': 'PDF/이미지 삽입 (Ctrl+V · 우클릭 편집 지원)',
        '.ql-toolbar button.ql-video': '동영상 링크 삽입',

        // 유틸리티
        '.ql-toolbar button.ql-clean': '서식 제거',
        '.ql-toolbar button.ql-markdown-help': '마크다운 문법 안내'
    };

    Object.entries(toolbarTitles).forEach(([selector, title]) => {
        const el = document.querySelector(selector);
        if (el) {
            el.setAttribute('title', title);
            const label = el.querySelector('.ql-picker-label');
            if (label) label.setAttribute('title', title);
        }
    });
}

initToolbarTooltips();
setTimeout(initToolbarTooltips, 100);
setTimeout(initToolbarTooltips, 500);

// 🎯 [V3.4.4] 하이퍼링크 텍스트 선택 영역 시각화 오버레이 관리자
let linkHighlightContainer = null;

function showLinkSelectionHighlight(range) {
    removeLinkSelectionHighlight();
    if (!range || range.length === 0) return;

    linkHighlightContainer = document.createElement('div');
    linkHighlightContainer.id = 'zen-link-highlight-container';
    linkHighlightContainer.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:90;';

    let rects = [];
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
        const domRange = sel.getRangeAt(0);
        const clientRects = domRange.getClientRects();
        if (clientRects && clientRects.length > 0) {
            rects = Array.from(clientRects).filter(r => r.width > 0 && r.height > 0);
        }
    }

    if (rects.length === 0 && quill && quill.container) {
        const bounds = quill.getBounds(range.index, range.length);
        if (bounds) {
            const containerRect = quill.container.getBoundingClientRect();
            rects = [{
                top: containerRect.top + bounds.top,
                left: containerRect.left + bounds.left,
                width: bounds.width,
                height: bounds.height
            }];
        }
    }

    rects.forEach(r => {
        const box = document.createElement('div');
        box.className = 'zen-link-selection-box';
        box.style.cssText = `
            position: fixed;
            top: ${r.top}px;
            left: ${r.left}px;
            width: ${r.width}px;
            height: ${r.height}px;
            background-color: rgba(56, 189, 248, 0.35);
            border: 1.5px solid rgba(56, 189, 248, 0.9);
            border-radius: 3px;
            box-sizing: border-box;
            pointer-events: none;
            box-shadow: 0 0 6px rgba(56, 189, 248, 0.4);
        `;
        linkHighlightContainer.appendChild(box);
    });

    document.body.appendChild(linkHighlightContainer);
}

function removeLinkSelectionHighlight() {
    if (linkHighlightContainer && linkHighlightContainer.parentNode) {
        linkHighlightContainer.parentNode.removeChild(linkHighlightContainer);
    }
    linkHighlightContainer = null;
}
window.removeLinkSelectionHighlight = removeLinkSelectionHighlight;

function openLocalOrExternalLink(href) {
    if (!href) return false;
    const cleaned = href.trim().replace(/^["']|["']$/g, '');
    const isLocal = isLocalFileOrFolderPath(cleaned);

    if (isLocal) {
        if (window.chrome && window.chrome.webview) {
            window.chrome.webview.postMessage(JSON.stringify({ type: 'openExternal', url: cleaned }));
        } else if (typeof showToast === 'function') {
            showToast('데스크톱 앱(MY 노트)에서 열 수 있는 로컬 파일/폴더 경로입니다.');
        }
        return true;
    }
    return false;
}

// 🎯 툴팁 닫힘 시 하이라이트 자동 해제 및 모바일 히스토리 정리 훅 + 파일/폴더 링크 브릿지
if (quill && quill.theme && quill.theme.tooltip) {
    const tooltipRoot = quill.theme.tooltip.root;
    if (tooltipRoot) {
        // 🎯 툴팁 내부(입력란, 버튼 등) 클릭/터치 시 부모(.col-center)로 이벤트가 새어나가서 quill.focus()가 발동되어 창이 닫히는 현상 완벽 차단!
        ['mousedown', 'touchstart', 'click'].forEach((evt) => {
            tooltipRoot.addEventListener(evt, (e) => {
                e.stopPropagation();
            });
        });

        // 🎯 데스크톱 WebView2 환경: 하이퍼링크 입력창에 [파일] / [폴더] 찾아보기 버튼 장착
        if (window.chrome && window.chrome.webview && !tooltipRoot.querySelector('.ql-link-pick-btn')) {
            const actionBtn = tooltipRoot.querySelector('a.ql-action');
            if (actionBtn) {
                const fileBtn = document.createElement('button');
                fileBtn.type = 'button';
                fileBtn.className = 'ql-link-pick-btn';
                fileBtn.title = '내 PC에서 파일 선택';
                fileBtn.innerHTML = '<i class="fa-regular fa-file"></i> 파일';
                fileBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.chrome.webview.postMessage(JSON.stringify({ type: 'pickLinkFile' }));
                });

                const folderBtn = document.createElement('button');
                folderBtn.type = 'button';
                folderBtn.className = 'ql-link-pick-btn';
                folderBtn.title = '내 PC에서 폴더 선택';
                folderBtn.innerHTML = '<i class="fa-regular fa-folder"></i> 폴더';
                folderBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.chrome.webview.postMessage(JSON.stringify({ type: 'pickLinkFolder' }));
                });

                actionBtn.parentNode.insertBefore(fileBtn, actionBtn);
                actionBtn.parentNode.insertBefore(folderBtn, actionBtn);
            }
        }

        // 🎯 툴팁 미리보기 링크(a.ql-preview) 클릭 시 로컬 경로 직통 열기
        const previewEl = tooltipRoot.querySelector('a.ql-preview');
        if (previewEl) {
            previewEl.addEventListener('click', (e) => {
                const rawHref = previewEl.getAttribute('href') || previewEl.textContent || '';
                if (openLocalOrExternalLink(rawHref)) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });
        }

        // 🎯 [V1.1.1] 기존 링크 툴팁의 [수정] 클릭 시 스마트 하이퍼링크 모달로 일원화
        const actionEl = tooltipRoot.querySelector('a.ql-action');
        if (actionEl) {
            actionEl.addEventListener('click', (e) => {
                if (!tooltipRoot.classList.contains('ql-editing') && quill.theme.tooltip.linkRange) {
                    e.preventDefault();
                    e.stopPropagation();
                    const r = { ...quill.theme.tooltip.linkRange };
                    quill.theme.tooltip.hide();
                    quill.setSelection(r.index, r.length, Quill.sources.SILENT);
                    openLinkInsertModal({ isEdit: true, range: r });
                }
            }, true);
        }

        if (quill.theme.tooltip.textbox) {
            quill.theme.tooltip.textbox.setAttribute('placeholder', 'https:// 또는 C:\\경로\\...');
        }
    }

    // 🎯 데스크톱 C# 네이티브 응답 수신 (찾아보기 결과 및 오류 토스트)
    if (window.chrome && window.chrome.webview && !window._zenLinkMsgBound) {
        window._zenLinkMsgBound = true;
        window.chrome.webview.addEventListener('message', (event) => {
            try {
                const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
                if (!data || !data.type) return;
                if (data.type === 'pickedLinkPath' && data.path) {
                    const linkModal = document.getElementById('link-insert-modal');
                    if (linkModal && linkModal.style.display === 'flex') {
                        const urlInp = document.getElementById('link-modal-url-input');
                        if (urlInp) {
                            urlInp.value = data.path;
                            applyAutoLinkDisplayText(data.path);
                            urlInp.focus();
                        }
                    } else {
                        const tb = quill.theme.tooltip && quill.theme.tooltip.textbox;
                        if (tb) {
                            tb.value = data.path;
                            tb.focus();
                        }
                    }
                } else if (data.type === 'openExternalError' && data.message && typeof showToast === 'function') {
                    showToast(data.message);
                } else if (data.type === 'imageEditedFromMyPdf') {
                    if (typeof window.handleImageEditedFromMyPdf === 'function') {
                        window.handleImageEditedFromMyPdf(data);
                    }
                } else if (data.type === 'myPdfLaunchError' && data.message && typeof showToast === 'function') {
                    showToast(data.message);
                } else if (data.type === 'openSharedNoteFile') {
                    if (typeof window.handleIncomingSharedNoteFile === 'function') {
                        window.handleIncomingSharedNoteFile(data);
                    }
                }
            } catch { }
        });
    }

    const origTooltipSave = quill.theme.tooltip.save.bind(quill.theme.tooltip);
    quill.theme.tooltip.save = function () {
        activeMenuSelection = null; // 링크 적용 저장이 완료되었으므로 복원 취소
        origTooltipSave();
    };

    const origTooltipHide = quill.theme.tooltip.hide.bind(quill.theme.tooltip);
    quill.theme.tooltip.hide = function () {
        removeLinkSelectionHighlight();
        if (this.textbox) {
            this.textbox.removeAttribute('readonly');
        }
        if (window.innerWidth <= 768 && window.history.state && window.history.state.modal === 'ql-tooltip') {
            if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
            history.back();
        }
        // 🎯 [핵심] 링크 팝업을 취소/닫았을 때 모바일에서도 이전 텍스트 블록 선택 완벽 복원!
        if (activeMenuSelection && activeMenuSelection.length > 0) {
            quill.setSelection(activeMenuSelection.index, activeMenuSelection.length, Quill.sources.USER);
            activeMenuSelection = null;
        }
        origTooltipHide();
    };
}

// 🎯 [V3.3.2] 편집기 스크롤 감지 및 플로팅 버튼 동기화 / 하이라이트 박스 해제 + Ctrl+클릭 로컬 링크 즉시 열기
if (quill && quill.root) {
    quill.root.addEventListener('click', (e) => {
        const anchor = e.target.closest('a');
        if (!anchor) return;
        const rawHref = anchor.getAttribute('href') || '';
        if (e.ctrlKey || e.metaKey) {
            if (openLocalOrExternalLink(rawHref)) {
                e.preventDefault();
                e.stopPropagation();
            } else if (/^(https?:\/\/|mailto:)/i.test(rawHref)) {
                e.preventDefault();
                window.open(rawHref, '_blank', 'noopener');
            }
        }
    });

    quill.root.addEventListener("scroll", () => {
        removeLinkSelectionHighlight();
        if (typeof window.updateScrollToTopBtn === "function") {
            window.updateScrollToTopBtn();
        }
    }, { passive: true });
}

// 🎯 [V1.0.4] 스마트 하이퍼링크 연결 모달 제어 (URL · 파일 · 폴더 통합 + 순수 파일/폴더명 자동 추출)
let pendingLinkModalRange = null;
let pendingLinkModalHasSelection = false;
let pendingLinkModalIsEdit = false;

function extractLeafNameFromPath(rawPath) {
    if (!rawPath || typeof rawPath !== 'string') return '';
    let cleaned = rawPath.trim().replace(/^["']|["']$/g, '');
    if (!cleaned || !isLocalFileOrFolderPath(cleaned)) return '';
    if (/^file:\/\//i.test(cleaned)) {
        try { cleaned = decodeURIComponent(cleaned.replace(/^file:\/+/i, '')); } catch { }
    }
    cleaned = cleaned.replace(/[\\/]+$/, '');
    const parts = cleaned.split(/[\\/]/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : cleaned;
}

function applyAutoLinkDisplayText(rawPath) {
    if (pendingLinkModalHasSelection) return;
    const textInp = document.getElementById('link-modal-text-input');
    if (!textInp) return;
    if (textInp.value.trim() !== '' && textInp.dataset.autoFilled !== '1') return;
    const leaf = extractLeafNameFromPath(rawPath);
    if (leaf) {
        textInp.value = leaf;
        textInp.dataset.autoFilled = '1';
    } else if (textInp.dataset.autoFilled === '1') {
        textInp.value = '';
        textInp.dataset.autoFilled = '0';
    }
}

function requestNativeLinkPick(kind) {
    if (!(window.chrome && window.chrome.webview)) return;
    window.chrome.webview.postMessage(JSON.stringify({
        type: kind === 'folder' ? 'pickLinkFolder' : 'pickLinkFile'
    }));
}

function openLinkInsertModal(opts = {}) {
    const modal = document.getElementById('link-insert-modal');
    if (!modal) return;

    let range = (opts && opts.range) ? opts.range : quill.getSelection();
    if (!range) {
        range = (quill.selection && quill.selection.savedRange)
            ? quill.selection.savedRange
            : (typeof lastValidTextSelection !== 'undefined' ? lastValidTextSelection : null);
    }
    if (!range) {
        range = { index: Math.max(0, quill.getLength() - 1), length: 0 };
    }

    const formatsAtRange = quill.getFormat(range);
    const hasExistingLink = Boolean(formatsAtRange && formatsAtRange.link);
    const isEditMode = Boolean((opts && opts.isEdit) || (range.length > 0 && hasExistingLink));

    pendingLinkModalRange = { index: range.index, length: range.length };
    pendingLinkModalHasSelection = !isEditMode && range.length > 0;
    pendingLinkModalIsEdit = isEditMode;

    const titleTextEl = document.getElementById('link-modal-title-text');
    const submitBtn = document.getElementById('link-modal-submit-btn');
    const unlinkBtn = document.getElementById('link-modal-unlink-btn');
    const hintEl = document.getElementById('link-modal-hint');
    const badge = document.getElementById('link-modal-selected-badge');
    const selectedTextEl = document.getElementById('link-modal-selected-text');
    const textGroup = document.getElementById('link-modal-text-group');
    const textInp = document.getElementById('link-modal-text-input');
    const urlInp = document.getElementById('link-modal-url-input');
    const nativePickers = document.getElementById('link-modal-native-pickers');
    const isDesktop = Boolean(window.chrome && window.chrome.webview);

    if (nativePickers) {
        nativePickers.style.display = isDesktop ? 'inline-flex' : 'none';
    }
    if (hintEl) {
        hintEl.textContent = isDesktop
            ? '※ 웹 주소(https://...), 폴더 경로(C:\\...), 파일 경로(D:\\문서.hwp) 모두 지원'
            : '※ 웹 주소(https://...) 지원 (PC 파일·폴더 연결은 데스크톱 앱 전용)';
    }
    if (titleTextEl) titleTextEl.textContent = isEditMode ? '하이퍼링크 수정' : '하이퍼링크 연결';
    if (submitBtn) submitBtn.textContent = isEditMode ? '수정 완료' : '연결하기';
    if (unlinkBtn) unlinkBtn.style.display = isEditMode ? 'inline-flex' : 'none';

    let initialUrl = '';
    if (isEditMode) {
        const selectedText = range.length > 0 ? quill.getText(range.index, range.length) : '';
        initialUrl = formatsAtRange.link || '';
        if (badge) badge.style.display = 'none';
        if (textGroup) textGroup.style.display = 'flex';
        if (textInp) {
            textInp.value = selectedText;
            textInp.dataset.autoFilled = '0';
        }
        if (range.length > 0) showLinkSelectionHighlight(range);
    } else if (pendingLinkModalHasSelection) {
        const selectedText = quill.getText(range.index, range.length).trim();
        initialUrl = formatsAtRange.link || '';
        if (!initialUrl && (/^https?:\/\//i.test(selectedText) || isLocalFileOrFolderPath(selectedText))) {
            initialUrl = selectedText;
        } else if (!initialUrl && /^\S+@\S+\.\S+$/.test(selectedText)) {
            initialUrl = 'mailto:' + selectedText;
        }
        if (badge) badge.style.display = 'block';
        if (selectedTextEl) selectedTextEl.textContent = selectedText;
        if (textGroup) textGroup.style.display = 'none';
        showLinkSelectionHighlight(range);
    } else {
        if (badge) badge.style.display = 'none';
        if (textGroup) textGroup.style.display = 'flex';
        if (textInp) {
            textInp.value = '';
            textInp.dataset.autoFilled = '0';
            if (!textInp.dataset.boundAuto) {
                textInp.dataset.boundAuto = '1';
                textInp.addEventListener('input', () => {
                    textInp.dataset.autoFilled = '0';
                });
            }
        }
    }

    if (urlInp) {
        urlInp.value = initialUrl;
        if (!urlInp.dataset.boundAuto) {
            urlInp.dataset.boundAuto = '1';
            urlInp.addEventListener('input', () => {
                applyAutoLinkDisplayText(urlInp.value);
            });
        }
    }

    modal.style.display = 'flex';
    history.pushState({ modal: 'link-insert' }, '');
    if (typeof window.dismissMobileKeyboardForModal === 'function') {
        window.dismissMobileKeyboardForModal();
    }
    setTimeout(() => {
        if (!(typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus()) && urlInp) {
            urlInp.focus();
            if (isEditMode) urlInp.select();
        }
    }, 40);
}

function closeLinkInsertModal(fromPopstate = false) {
    const modal = document.getElementById('link-insert-modal');
    if (!modal || modal.style.display === 'none' || modal.style.display === '') return;
    modal.style.display = 'none';
    removeLinkSelectionHighlight();

    if (!fromPopstate && window.history.state && window.history.state.modal === 'link-insert') {
        if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
        history.back();
    }

    if (pendingLinkModalRange) {
        const r = pendingLinkModalRange;
        pendingLinkModalRange = null;
        if (!(typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus())) {
            setTimeout(() => {
                quill.setSelection(r.index, r.length, Quill.sources.USER);
            }, 20);
        }
    }
}

function submitLinkInsertModal() {
    const urlInp = document.getElementById('link-modal-url-input');
    const textInp = document.getElementById('link-modal-text-input');
    const rawUrl = urlInp ? urlInp.value.trim() : '';
    const isMobile = typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus();
    if (!rawUrl) {
        if (typeof showToast === 'function') showToast('연결할 주소 또는 파일/폴더 경로를 입력하세요.');
        if (!isMobile && urlInp) urlInp.focus();
        return;
    }

    const cleanUrl = normalizeLinkInput(rawUrl);
    if (!cleanUrl) return;

    const r = pendingLinkModalRange || { index: Math.max(0, quill.getLength() - 1), length: 0 };
    const isEdit = pendingLinkModalIsEdit;
    const hasSel = !isEdit && pendingLinkModalHasSelection && r.length > 0;
    const customText = hasSel
        ? ''
        : ((textInp ? textInp.value.trim() : '') || extractLeafNameFromPath(cleanUrl) || cleanUrl);

    pendingLinkModalRange = null;
    pendingLinkModalIsEdit = false;
    closeLinkInsertModal();

    const selSource = isMobile ? Quill.sources.SILENT : Quill.sources.USER;
    if (isEdit && r.length > 0) {
        quill.deleteText(r.index, r.length, Quill.sources.USER);
        quill.insertText(r.index, customText, 'link', cleanUrl, Quill.sources.USER);
        if (!isMobile) quill.setSelection(r.index + customText.length, 0, selSource);
        quill.format('link', false, Quill.sources.SILENT);
    } else if (hasSel) {
        quill.formatText(r.index, r.length, 'link', cleanUrl, Quill.sources.USER);
        if (!isMobile) quill.setSelection(r.index + r.length, 0, selSource);
    } else {
        quill.insertText(r.index, customText, 'link', cleanUrl, Quill.sources.USER);
        const afterIdx = r.index + customText.length;
        quill.insertText(afterIdx, ' ', { link: false }, Quill.sources.USER);
        if (!isMobile) quill.setSelection(afterIdx + 1, 0, selSource);
        quill.format('link', false, Quill.sources.SILENT);
    }
}

function unlinkFromLinkModal() {
    const r = pendingLinkModalRange;
    const isMobile = typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus();
    pendingLinkModalRange = null;
    pendingLinkModalIsEdit = false;
    closeLinkInsertModal();
    if (r && r.length > 0) {
        quill.formatText(r.index, r.length, 'link', false, Quill.sources.USER);
        if (!isMobile) quill.setSelection(r.index + r.length, 0, Quill.sources.USER);
        if (typeof showToast === 'function') showToast('하이퍼링크가 해제되었습니다.');
    }
}

window.openLinkInsertModal = openLinkInsertModal;
window.closeLinkInsertModal = closeLinkInsertModal;
window.submitLinkInsertModal = submitLinkInsertModal;
window.unlinkFromLinkModal = unlinkFromLinkModal;
window.requestNativeLinkPick = requestNativeLinkPick;

// 🎯 [V3.4.4] 마크다운 문법 안내 모달 제어 함수
function openMarkdownHelpModal() {
    const curSel = quill.getSelection() || (typeof lastValidTextSelection !== 'undefined' ? lastValidTextSelection : null);
    if (curSel && curSel.length > 0) {
        activeMenuSelection = { index: curSel.index, length: curSel.length };
    }

    // 1. 모바일 가상 키보드가 올라오지 않도록 에디터 및 활성 요소의 포커스를 완벽히 해제
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
    }
    if (window.quill && typeof quill.blur === 'function') {
        quill.blur();
    }
    setTimeout(() => {
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        if (window.quill && typeof quill.blur === 'function') {
            quill.blur();
        }
    }, 0);

    const modal = document.getElementById('markdown-help-modal');
    if (modal) {
        modal.style.display = 'flex';
        // 모바일 뒤로가기(popstate) 대응용 히스토리 추가
        if (window.innerWidth <= 768) {
            history.pushState({ modal: 'markdown-help' }, '');
        }
    }
}

function closeMarkdownHelpModal(fromPopstate = false) {
    const modal = document.getElementById('markdown-help-modal');
    if (modal && modal.style.display === 'flex') {
        modal.style.display = 'none';
        if (!fromPopstate && window.innerWidth <= 768 && window.history.state && window.history.state.modal === 'markdown-help') {
            if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
            history.back();
        }
        // 🎯 마크다운 안내 모달을 닫았을 때 이전 블록 선택 복원!
        if (activeMenuSelection && activeMenuSelection.length > 0) {
            quill.setSelection(activeMenuSelection.index, activeMenuSelection.length, Quill.sources.USER);
            activeMenuSelection = null;
        }
    }
}

window.openMarkdownHelpModal = openMarkdownHelpModal;
window.closeMarkdownHelpModal = closeMarkdownHelpModal;

// 툴바 마크다운 버튼 툴팁 등록
const mdHelpBtn = document.querySelector('.ql-markdown-help');
if (mdHelpBtn) {
    mdHelpBtn.setAttribute('title', '마크다운 문법 (MD)');
    mdHelpBtn.setAttribute('aria-label', '마크다운 문법 안내');
}

// 🎯 [V4.4.0] 툴바 특수문자/이모티콘 버튼 툴팁 및 다이렉트 클릭 핸들러 등록
const specCharBtn = document.querySelector('.ql-special-char');
if (specCharBtn) {
    specCharBtn.setAttribute('title', '특수문자 / 이모티콘 (Ctrl+F10)');
    specCharBtn.setAttribute('aria-label', '특수문자 및 이모티콘');
    specCharBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openSpecialCharModal();
    });
}

// 🎯 [통합 완료] 이미지·PDF 클립보드 붙여넣기 완벽 제어 엔진
// (clipboard.files + clipboard.items 이중 추출, PDF 붙여넣기, HTML data:image 폴백 지원)
function extractClipboardFiles(clipboard) {
    const collected = [];
    const seen = new Set();

    const addFile = (f) => {
        if (!f) return;
        const key = `${f.name || ''}|${f.size}|${f.type || ''}`;
        if (!seen.has(key)) {
            seen.add(key);
            collected.push(f);
        }
    };

    if (clipboard.files && clipboard.files.length) {
        Array.from(clipboard.files).forEach(addFile);
    }
    if (clipboard.items && clipboard.items.length) {
        Array.from(clipboard.items).forEach(item => {
            if (item.kind === 'file') {
                const file = item.getAsFile();
                if (file) addFile(file);
            }
        });
    }
    return collected;
}

function dataUrlToImageFile(dataUrl, index = 0) {
    try {
        const parts = dataUrl.split(',');
        if (parts.length < 2) return null;
        const mimeMatch = parts[0].match(/data:(image\/[a-zA-Z0-9.+-]+);base64/i);
        if (!mimeMatch) return null;
        const mime = mimeMatch[1].toLowerCase();
        const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
        const bin = atob(parts[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new File([bytes], `pasted_image_${Date.now()}_${index}.${ext}`, { type: mime });
    } catch (e) {
        return null;
    }
}

// 🎯 [V1.8.11 / V1.9.6] AI 웹/마크다운 붙여넣기 정규화 및 확장 언어 별칭 매핑
const ZEN_QUILL_CODE_LANGUAGES = new Set(ZEN_CODE_LANGUAGE_CATALOG.map((item) => item.key));

const ZEN_CODE_LANG_ALIASES = {
    js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript', node: 'javascript',
    ts: 'typescript', tsx: 'typescript',
    py: 'python', py3: 'python', python3: 'python',
    sh: 'bash', shell: 'bash', zsh: 'bash', console: 'bash', terminal: 'bash', shellsession: 'bash',
    'bash / shell': 'bash', 'shell script': 'bash',
    cmd: 'dos', bat: 'dos', batch: 'dos', dos: 'dos', 'batch / cmd': 'dos',
    powershell: 'powershell', ps1: 'powershell', pwsh: 'powershell',
    htm: 'html', 'html / xml': 'html',
    xml: 'xml', svg: 'xml', xhtml: 'xml', tomcat: 'xml', jsp: 'xml', 'xml (tomcat / spring)': 'xml',
    scss: 'scss', sass: 'scss', less: 'scss', 'scss / sass': 'scss',
    jsonc: 'json', json5: 'json',
    c: 'cpp', 'c++': 'cpp', cc: 'cpp', cxx: 'cpp', h: 'cpp', hpp: 'cpp', 'c / c++': 'cpp',
    'c#': 'csharp', cs: 'csharp', dotnet: 'csharp',
    mysql: 'sql', postgresql: 'sql', postgres: 'sql', pgsql: 'sql', sqlite: 'sql', tsql: 'sql', plsql: 'sql',
    yml: 'yaml',
    md: 'markdown', mdx: 'markdown',
    rs: 'rust',
    golang: 'go',
    kt: 'kotlin', kts: 'kotlin',
    rb: 'ruby',
    pl: 'perl',
    gvy: 'groovy', gradle: 'groovy', 'groovy / gradle': 'groovy',
    nginx: 'nginx', nginxconf: 'nginx', 'nginx.conf': 'nginx',
    apache: 'apache', apacheconf: 'apache', httpd: 'apache', 'httpd.conf': 'apache', htaccess: 'apache', '.htaccess': 'apache',
    accesslog: 'accesslog', 'access log': 'accesslog', log: 'accesslog', logs: 'accesslog',
    properties: 'properties', prop: 'properties', dotenv: 'properties', env: 'properties', 'properties (tomcat / spring)': 'properties',
    ini: 'ini', toml: 'ini', conf: 'ini', cfg: 'ini', cnf: 'ini', 'ini / toml': 'ini',
    dockerfile: 'dockerfile', docker: 'dockerfile',
    makefile: 'makefile', make: 'makefile', mk: 'makefile',
    http: 'http', https: 'http',
    gql: 'graphql',
    patch: 'diff', 'diff (git)': 'diff',
    txt: 'plain', text: 'plain', plaintext: 'plain', 'plain text': 'plain', nohighlight: 'plain', none: 'plain'
};

function normalizePastedCodeLanguage(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const cleaned = raw.toLowerCase().trim().replace(/^[.:#]+/, '');
    if (!cleaned) return '';
    if (ZEN_QUILL_CODE_LANGUAGES.has(cleaned)) return cleaned;
    if (ZEN_CODE_LANG_ALIASES[cleaned]) return ZEN_CODE_LANG_ALIASES[cleaned];
    return '';
}

function detectCodeLanguageFromElement(el) {
    if (!el || el.nodeType !== 1) return '';
    const attrNames = ['data-language', 'data-lang', 'lang', 'data-code-language'];
    for (const attr of attrNames) {
        const val = el.getAttribute && el.getAttribute(attr);
        const norm = normalizePastedCodeLanguage(val);
        if (norm) return norm;
    }
    const cls = (el.getAttribute && el.getAttribute('class')) || '';
    if (cls) {
        const tokens = cls.split(/\s+/);
        for (const tok of tokens) {
            const m = tok.match(/^(?:language-|lang-|brush:|highlight-source-)([a-zA-Z0-9_+#.-]+)$/i);
            if (m && m[1]) {
                const norm = normalizePastedCodeLanguage(m[1]);
                if (norm) return norm;
            }
        }
        if (/\bhljs\b/i.test(cls)) {
            for (const tok of tokens) {
                if (tok === 'hljs') continue;
                const norm = normalizePastedCodeLanguage(tok);
                if (norm && norm !== 'plain') return norm;
            }
        }
    }
    return '';
}

function tryParseCodeHeaderText(headerEl) {
    if (!headerEl || headerEl.nodeType !== 1) return { matched: false, lang: '' };
    if (headerEl.querySelector && headerEl.querySelector('table, pre, ul, ol, h1, h2, h3, h4, h5, h6')) {
        return { matched: false, lang: '' };
    }
    const rawText = (headerEl.textContent || '').replace(/\s+/g, ' ').trim();
    if (!rawText || rawText.length > 45) return { matched: false, lang: '' };

    const copyRegex = /(코드\s*복사|복사하기|복사됨|복사|copy\s*code|copied!?|copy|자동\s*줄바꿈|줄바꿈|wrap|다운로드|download|실행|run|접기|펼치기|확장|expand|collapse|미리보기|preview)/gi;
    const hasCopyWord = copyRegex.test(rawText) || Boolean(headerEl.querySelector && headerEl.querySelector('button'));
    const remainder = rawText
        .replace(copyRegex, ' ')
        .replace(/[|·•:/\\()[\]]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    if (hasCopyWord) {
        if (!remainder || remainder === '코드' || remainder.toLowerCase() === 'code') {
            return { matched: true, lang: '' };
        }
        const norm = normalizePastedCodeLanguage(remainder);
        if (norm) return { matched: true, lang: norm };
        return { matched: false, lang: '' };
    }

    const exactLang = normalizePastedCodeLanguage(rawText);
    if (exactLang && rawText.length <= 24 && !/[.?!,:;]/.test(rawText)) {
        return { matched: true, lang: exactLang };
    }
    return { matched: false, lang: '' };
}

function isEmptyDecorativeEl(el) {
    if (!el || el.nodeType !== 1) return false;
    if ((el.textContent || '').trim()) return false;
    return !el.querySelector || !el.querySelector('img, table, pre, hr');
}

function tryExtractAndRemoveCodeHeaderSibling(preEl, doc) {
    if (!preEl || !doc || !doc.body) return '';
    let cur = preEl;
    let foundLang = '';
    for (let depth = 0; depth < 6 && cur && cur !== doc.body; depth++) {
        let prev = cur.previousElementSibling;
        while (prev && isEmptyDecorativeEl(prev)) {
            prev = prev.previousElementSibling;
        }
        if (prev) {
            const parsed = tryParseCodeHeaderText(prev);
            if (parsed.matched) {
                if (!foundLang && parsed.lang) foundLang = parsed.lang;
                let prev2 = prev.previousElementSibling;
                while (prev2 && isEmptyDecorativeEl(prev2)) {
                    prev2 = prev2.previousElementSibling;
                }
                prev.remove();
                if (prev2) {
                    const parsed2 = tryParseCodeHeaderText(prev2);
                    if (parsed2.matched) {
                        if (!foundLang && parsed2.lang) foundLang = parsed2.lang;
                        prev2.remove();
                    }
                }
                return foundLang;
            }
            break;
        }
        cur = cur.parentElement;
    }
    return '';
}

function extractCodeLinesFromElement(rootEl) {
    const clone = rootEl.cloneNode(true);
    clone.querySelectorAll(
        'button, svg, select, .ql-ui, .copy-button, .hljs-ln-numbers, .line-numbers-rows, .gutter, [aria-label*="복사" i], [aria-label*="copy" i]'
    ).forEach(el => el.remove());

    let out = '';
    let justClosedLineWrapper = false;
    const lineWrapperClassRe = /\b(line|code-line|token-line|cm-line|view-line|hljs-ln-code|ec-line|shiki-line|ql-code-block)\b/i;

    function isLineWrapper(el) {
        const tag = el.tagName;
        if (tag === 'DIV' || tag === 'P' || tag === 'LI' || tag === 'TR') return true;
        if (tag === 'SPAN') {
            const cls = (el.getAttribute && el.getAttribute('class')) || '';
            if (lineWrapperClassRe.test(cls)) return true;
            const style = (el.getAttribute && el.getAttribute('style')) || '';
            if (/display\s*:\s*(block|flex|table-row)\b/i.test(style)) return true;
        }
        return false;
    }

    function walk(node) {
        if (!node) return;
        if (node.nodeType === 3) {
            let text = (node.nodeValue || '').replace(/\r\n?/g, '\n').replace(/\u00A0/g, ' ');
            if (justClosedLineWrapper && text.startsWith('\n')) {
                text = text.slice(1);
            }
            if (text.length > 0) {
                out += text;
                justClosedLineWrapper = false;
            }
            return;
        }
        if (node.nodeType !== 1) return;
        const tag = node.tagName;
        if (tag === 'BR') {
            out += '\n';
            justClosedLineWrapper = false;
            return;
        }
        if (isLineWrapper(node)) {
            if (out.length > 0 && !out.endsWith('\n')) {
                out += '\n';
            }
            const lenBefore = out.length;
            Array.from(node.childNodes).forEach(walk);
            if (out.length === lenBefore || !out.endsWith('\n')) {
                out += '\n';
            }
            justClosedLineWrapper = true;
            return;
        }
        Array.from(node.childNodes).forEach(walk);
    }

    Array.from(clone.childNodes).forEach(walk);

    let normalized = out.replace(/\r\n?/g, '\n');
    if (normalized.endsWith('\n')) {
        normalized = normalized.slice(0, -1);
    }
    return normalized ? normalized.split('\n') : [''];
}

function detectInlineTextFormatFromElement(el) {
    if (!el || el.nodeType !== 1 || !el.getAttribute) {
        return { bold: false, italic: false, underline: false, strike: false };
    }
    const style = el.getAttribute('style') || '';
    const cls = el.getAttribute('class') || '';
    return {
        bold: /font-weight\s*:\s*(?:bold|bolder|[6-9]\d\d)\b/i.test(style) || /\b(font-bold|font-semibold|font-extrabold|font-black)\b/i.test(cls),
        italic: /font-style\s*:\s*(?:italic|oblique)\b/i.test(style) || /\bitalic\b/i.test(cls),
        underline: /text-decoration(?:-line)?\s*:[^;]*\bunderline\b/i.test(style) || /\bunderline\b/i.test(cls),
        strike: /text-decoration(?:-line)?\s*:[^;]*\bline-through\b/i.test(style) || /\bline-through\b/i.test(cls)
    };
}

function wrapNodeWithFormats(doc, nodeToWrap, fmt, skipTag) {
    let wrapped = nodeToWrap;
    const skip = String(skipTag || '').toUpperCase();
    if (fmt.strike && skip !== 'S' && skip !== 'DEL' && skip !== 'STRIKE') {
        const s = doc.createElement('s');
        s.appendChild(wrapped);
        wrapped = s;
    }
    if (fmt.underline && skip !== 'U') {
        const u = doc.createElement('u');
        u.appendChild(wrapped);
        wrapped = u;
    }
    if (fmt.italic && skip !== 'EM' && skip !== 'I') {
        const em = doc.createElement('em');
        em.appendChild(wrapped);
        wrapped = em;
    }
    if (fmt.bold && skip !== 'STRONG' && skip !== 'B') {
        const strong = doc.createElement('strong');
        strong.appendChild(wrapped);
        wrapped = strong;
    }
    return wrapped;
}

function flattenCellContentForQuill(srcCell, destTd, doc) {
    const blockTags = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'LI']);
    const inlineTags = new Set(['STRONG', 'B', 'EM', 'I', 'U', 'S', 'DEL', 'STRIKE', 'CODE', 'A', 'MARK', 'SPAN', 'SUB', 'SUP', 'SMALL']);

    function appendSoftBreakIfNeeded() {
        const last = destTd.lastChild;
        if (!last) return;
        if (last.nodeType === 1 && last.tagName === 'BR') return;
        const br = doc.createElement('br');
        br.className = 'ql-softbreak';
        destTd.appendChild(br);
    }

    function hasMeaningfulContent(container) {
        return Array.from(container.childNodes).some(n => {
            if (n.nodeType === 3) return (n.nodeValue || '').trim().length > 0;
            if (n.nodeType === 1) return n.tagName !== 'BR' || n.classList.contains('ql-softbreak');
            return false;
        });
    }

    function walkCell(node, target) {
        if (!node) return;
        if (node.nodeType === 3) {
            const val = (node.nodeValue || '').replace(/\r?\n/g, ' ');
            if (val.trim().length > 0 || (val === ' ' && target.lastChild && target.lastChild.nodeType === 1)) {
                target.appendChild(doc.createTextNode(val));
            }
            return;
        }
        if (node.nodeType !== 1) return;
        const tag = node.tagName;
        if (tag === 'BR') {
            if (target === destTd) {
                appendSoftBreakIfNeeded();
            } else {
                const br = doc.createElement('br');
                br.className = 'ql-softbreak';
                target.appendChild(br);
            }
            return;
        }
        if (tag === 'IMG') {
            const src = node.getAttribute('src') || '';
            if (/^(data:image\/|https?:\/\/)/i.test(src)) {
                const img = doc.createElement('img');
                img.setAttribute('src', src);
                if (node.hasAttribute('alt')) img.setAttribute('alt', node.getAttribute('alt'));
                target.appendChild(img);
            }
            return;
        }
        if (blockTags.has(tag)) {
            if (hasMeaningfulContent(destTd)) {
                appendSoftBreakIfNeeded();
            }
            if (tag === 'LI' && node.parentElement && node.parentElement.tagName === 'UL') {
                destTd.appendChild(doc.createTextNode('• '));
            }
            const blockFmt = detectInlineTextFormatFromElement(node);
            if (blockFmt.bold || blockFmt.italic || blockFmt.underline || blockFmt.strike) {
                const span = doc.createElement('span');
                Array.from(node.childNodes).forEach(ch => walkCell(ch, span));
                if (span.childNodes.length > 0) {
                    destTd.appendChild(wrapNodeWithFormats(doc, span, blockFmt, ''));
                }
            } else {
                Array.from(node.childNodes).forEach(ch => walkCell(ch, destTd));
            }
            return;
        }
        if (inlineTags.has(tag)) {
            const el = doc.createElement(tag.toLowerCase());
            if (tag === 'A' && node.hasAttribute('href')) {
                el.setAttribute('href', node.getAttribute('href'));
            }
            if (tag === 'MARK') {
                el.setAttribute('data-zen-highlight', '1');
            }
            Array.from(node.childNodes).forEach(ch => walkCell(ch, el));
            if (el.childNodes.length > 0) {
                const fmt = detectInlineTextFormatFromElement(node);
                target.appendChild(wrapNodeWithFormats(doc, el, fmt, tag));
            }
            return;
        }
        Array.from(node.childNodes).forEach(ch => walkCell(ch, target));
    }

    Array.from(srcCell.childNodes).forEach(ch => walkCell(ch, destTd));

    while (destTd.lastChild && destTd.lastChild.nodeType === 1 && destTd.lastChild.tagName === 'BR') {
        destTd.removeChild(destTd.lastChild);
    }

    const cellFmt = detectInlineTextFormatFromElement(srcCell);
    if (srcCell.tagName === 'TH') {
        cellFmt.bold = true;
    }
    if ((destTd.textContent || '').trim().length > 0 &&
        (cellFmt.bold || cellFmt.italic || cellFmt.underline || cellFmt.strike)) {
        const onlyChild = destTd.childNodes.length === 1 ? destTd.firstChild : null;
        const onlyTag = onlyChild && onlyChild.nodeType === 1 ? String(onlyChild.tagName || '').toUpperCase() : '';
        const wrapFmt = {
            bold: cellFmt.bold && onlyTag !== 'STRONG' && onlyTag !== 'B',
            italic: cellFmt.italic && onlyTag !== 'EM' && onlyTag !== 'I',
            underline: cellFmt.underline && onlyTag !== 'U',
            strike: cellFmt.strike && onlyTag !== 'S' && onlyTag !== 'DEL' && onlyTag !== 'STRIKE'
        };
        if (wrapFmt.bold || wrapFmt.italic || wrapFmt.underline || wrapFmt.strike) {
            const frag = doc.createDocumentFragment();
            while (destTd.firstChild) frag.appendChild(destTd.firstChild);
            destTd.appendChild(wrapNodeWithFormats(doc, frag, wrapFmt, ''));
        }
    }

    if (destTd.childNodes.length === 0) {
        destTd.appendChild(doc.createElement('br'));
    }
}

function normalizePastedHtmlForQuill(htmlData) {
    const doc = new DOMParser().parseFromString(htmlData, 'text/html');
    if (!doc || !doc.body) return htmlData;

    // 1. 비-<pre> 코드블록 컨테이너(.ql-code-block-container, white-space: pre, prism/shiki/hljs 등)를 <pre>로 통합
    const nonPreCandidates = Array.from(doc.body.querySelectorAll(
        '.ql-code-block-container, [style*="white-space"], .prism-code, .shiki, .hljs, .code-block, .codeblock'
    ));
    for (const el of nonPreCandidates) {
        if (!el.isConnected) continue;
        if (el.closest('pre, table')) continue;
        if (el.querySelector('pre')) continue;

        const isQuillBlock = el.classList.contains('ql-code-block-container');
        const styleAttr = el.getAttribute('style') || '';
        const hasWhiteSpacePre = /white-space\s*:\s*(?:pre|pre-wrap|break-spaces)\b/i.test(styleAttr);
        const isCodeClass = /\b(prism-code|shiki|hljs|code-block|codeblock)\b/i.test(el.getAttribute('class') || '');
        const hasLineChildren = Boolean(el.querySelector('.ql-code-block, .line, .code-line, .token-line, .cm-line, .view-line, br'));
        const hasNewlines = (el.textContent || '').includes('\n');

        if (!isQuillBlock && !((hasWhiteSpacePre || isCodeClass) && (hasNewlines || hasLineChildren))) {
            continue;
        }
        if (el.tagName === 'SPAN' && !hasNewlines && !hasLineChildren) continue;

        let lang = detectCodeLanguageFromElement(el);
        if (!lang && isQuillBlock) {
            const firstCodeLine = el.querySelector('.ql-code-block[data-language]');
            if (firstCodeLine) lang = detectCodeLanguageFromElement(firstCodeLine);
        }
        const siblingLang = tryExtractAndRemoveCodeHeaderSibling(el, doc);
        if (!lang && siblingLang) lang = siblingLang;
        const lines = extractCodeLinesFromElement(el);
        const pre = doc.createElement('pre');
        pre.setAttribute('data-language', lang || 'plain');
        pre.textContent = (lines[0] === '' ? '\n' : '') + lines.join('\n');
        el.replaceWith(pre);
    }

    // 2. 모든 <pre> 코드블록 언어/줄바꿈 정규화
    const preEls = Array.from(doc.body.querySelectorAll('pre')).filter(p => !p.parentElement.closest('pre'));
    for (const preEl of preEls) {
        if (!preEl.isConnected) continue;
        let lang = detectCodeLanguageFromElement(preEl);
        if (!lang) {
            const codeChild = preEl.querySelector('code');
            if (codeChild) lang = detectCodeLanguageFromElement(codeChild);
        }
        if (preEl.firstElementChild && preEl.firstElementChild.tagName !== 'CODE') {
            const innerHeader = tryParseCodeHeaderText(preEl.firstElementChild);
            if (innerHeader.matched) {
                if (!lang && innerHeader.lang) lang = innerHeader.lang;
                preEl.firstElementChild.remove();
            }
        }
        if (!lang && preEl.parentElement && preEl.parentElement !== doc.body) {
            lang = detectCodeLanguageFromElement(preEl.parentElement);
        }
        const siblingLang = tryExtractAndRemoveCodeHeaderSibling(preEl, doc);
        if (!lang && siblingLang) lang = siblingLang;

        const lines = extractCodeLinesFromElement(preEl);
        const cleanPre = doc.createElement('pre');
        cleanPre.setAttribute('data-language', lang || 'plain');
        cleanPre.textContent = (lines[0] === '' ? '\n' : '') + lines.join('\n');
        preEl.replaceWith(cleanPre);
    }

    // 3. 모든 <table>의 <thead>/<th> -> Quill 2 표준 <tbody>/<tr>/<td data-row="...">로 정규화
    const tables = Array.from(doc.body.querySelectorAll('table'));
    for (const table of tables) {
        if (!table.isConnected) continue;
        const rows = Array.from(table.querySelectorAll('tr')).filter(tr => tr.closest('table') === table);
        if (rows.length === 0) continue;

        const newTbody = doc.createElement('tbody');
        for (const srcRow of rows) {
            const cellNodes = Array.from(srcRow.children).filter(ch => ch.tagName === 'TD' || ch.tagName === 'TH');
            if (cellNodes.length === 0) continue;

            const rowId = 'row-' + Math.random().toString(36).slice(2, 8);
            const cleanTr = doc.createElement('tr');
            for (const srcCell of cellNodes) {
                const td = doc.createElement('td');
                td.setAttribute('data-row', rowId);
                flattenCellContentForQuill(srcCell, td, doc);
                cleanTr.appendChild(td);

                const colspan = Math.min(20, Math.max(1, parseInt(srcCell.getAttribute('colspan') || '1', 10) || 1));
                for (let k = 1; k < colspan; k++) {
                    const padTd = doc.createElement('td');
                    padTd.setAttribute('data-row', rowId);
                    padTd.appendChild(doc.createElement('br'));
                    cleanTr.appendChild(padTd);
                }
            }
            newTbody.appendChild(cleanTr);
        }

        if (newTbody.children.length > 0) {
            table.innerHTML = '';
            table.appendChild(newTbody);
        }
    }

    // 4. <pre>/<table> 바깥 UI 컨트롤 제거, 빈 래퍼 정리 및 표·코드블록 직전 유령 빈 줄 제거
    cleanupEmptyWrappersAndLeadingBlanks(doc);

    return doc.body.innerHTML;
}

function cleanupEmptyWrappersAndLeadingBlanks(doc) {
    if (!doc || !doc.body) return;
    const isBlankText = (str) => String(str || '').replace(/[\u200B-\u200D\uFEFF\u00A0\s]/g, '') === '';

    // 4-1. <pre> 바깥의 비콘텐츠 웹 UI 컨트롤(표/코드 복사 아이콘 버튼 등) 제거
    doc.body.querySelectorAll('button, svg, select, input, textarea, script, style, noscript').forEach(el => {
        if (!el.closest('pre')) {
            el.remove();
        }
    });

    // 4-2. 하위에서 상위로 올라가며 비어버린 래퍼 컨테이너 제거
    const wrappers = Array.from(doc.body.querySelectorAll('div, header, section, aside, nav, figure, figcaption, footer, span')).reverse();
    for (const el of wrappers) {
        if (!el.isConnected || el.closest('pre, table')) continue;
        if (isBlankText(el.textContent) && !el.querySelector('img, table, pre, hr, video, iframe, br')) {
            el.remove();
        }
    }

    // 4-3. <table>과 <pre> 바로 앞의 빈 문단/래퍼/<br>/공백 텍스트 노드 제거 (일반 문단 사이 빈 줄은 보존)
    const blockTargets = Array.from(doc.body.querySelectorAll('table, pre'));
    for (const targetEl of blockTargets) {
        if (!targetEl.isConnected) continue;
        let cur = targetEl;
        for (let depth = 0; depth < 6 && cur && cur !== doc.body; depth++) {
            while (cur.previousSibling) {
                const prev = cur.previousSibling;
                if (prev.nodeType === 8) {
                    prev.remove();
                    continue;
                }
                if (prev.nodeType === 3) {
                    if (isBlankText(prev.nodeValue)) {
                        prev.remove();
                        continue;
                    }
                    cur = null;
                    break;
                }
                if (prev.nodeType === 1) {
                    if (prev.tagName === 'BR') {
                        prev.remove();
                        continue;
                    }
                    if (/^(P|DIV|HEADER|SECTION|FIGURE|SPAN)$/.test(prev.tagName) &&
                        isBlankText(prev.textContent) &&
                        !prev.querySelector('img, table, pre, hr, video, iframe')) {
                        prev.remove();
                        continue;
                    }
                    cur = null;
                    break;
                }
                cur = null;
                break;
            }
            if (!cur) break;
            cur = cur.parentElement;
        }
    }
}

function looksLikeMarkdownText(plainText) {
    if (!plainText || typeof plainText !== 'string') return false;
    const text = plainText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (!text.trim()) return false;

    let score = 0;

    // 1. 코드펜스 쌍 (``` ... ```)
    const fenceLines = text.match(/^```[a-zA-Z0-9_\-+]*\s*$/gm);
    if (fenceLines && fenceLines.length >= 2) score += 3;

    // 2. 마크다운 표 (헤더 + 구분선)
    if (/^\|.+\|\s*\n\|(\s*:?-{2,}:?\s*\|)+\s*$/m.test(text)) score += 3;

    // 3. ATX 제목 (# ~ ###### 뒤 공백)
    if (/^#{1,6}\s+\S/m.test(text)) score += 2;

    // 4. 체크리스트 (- [ ] / [x])
    if (/^\s*(?:[-*+]\s+)?\[[ xX]\]\s+\S/m.test(text)) score += 2;

    // 5. 마크다운 링크 / 이미지 ([label](url))
    if (/!?\[[^\]\n]+\]\((?:https?:\/\/|mailto:|file:\/\/|[a-zA-Z]:[\\/])[^)\n]+\)/.test(text)) score += 2;

    // 6. 인라인 강조 (**굵게**, ==형광펜==, ~~취소선~~)
    if (/\*\*[^*\n]+?\*\*/.test(text)) score += 2;
    if (/==[^=\n]+?==/.test(text)) score += 2;
    if (/~~[^~\n]+?~~/.test(text)) score += 2;

    // 7. 인용구 (> text)
    if (/^>\s+\S/m.test(text)) score += 1.5;

    // 8. 가로 구분선 (전체 문서에 다른 줄이 있는 경우)
    if (text.includes('\n') && /^(?:---+|\*\*\*+|___+)\s*$/m.test(text)) score += 1.5;

    // 9. 인라인 코드 (`code`)
    if (/`[^`\n]+`/.test(text)) score += 1;

    // 10. 글머리 기호 (* / - / +) 및 번호 목록
    const bulletMatches = text.match(/^\s*[-*+]\s+\S/gm);
    if (bulletMatches) score += bulletMatches.length >= 2 ? 1 : 0.5;
    const orderedMatches = text.match(/^\s*\d+\.\s+\S/gm);
    if (orderedMatches && orderedMatches.length >= 2) score += 0.5;

    return score >= 2;
}

let plainPasteRequestedUntil = 0;
quill.root.addEventListener('keydown', function (e) {
    const isV = (e.code === 'KeyV') || (String(e.key || '').toLowerCase() === 'v');
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && isV) {
        plainPasteRequestedUntil = Date.now() + 800;
    }
}, true);

quill.root.addEventListener('paste', function (e) {
    const clipboard = e.clipboardData || window.clipboardData;
    if (!clipboard) return;

    const isShiftPlainPaste = Date.now() <= plainPasteRequestedUntil;
    plainPasteRequestedUntil = 0;
    const plainText = clipboard.getData ? clipboard.getData('text/plain') : '';

    // 0. Ctrl+Shift+V: 마크다운/HTML 서식 변환 없이 순수 원문 텍스트로 붙여넣기
    if (isShiftPlainPaste && plainText) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const range = quill.getSelection(true);
        if (range) {
            quill.clipboard.onPaste(range, { html: '', text: plainText });
        }
        setTimeout(() => {
            if (typeof triggerAutoSave === 'function') triggerAutoSave();
        }, 30);
        return;
    }

    const files = extractClipboardFiles(clipboard);
    const imageFiles = files.filter(f => f.type && f.type.startsWith('image/'));
    const pdfFiles = files.filter(f => f.type === 'application/pdf' || (f.name && f.name.toLowerCase().endsWith('.pdf')));

    // 1. PDF 파일 붙여넣기
    if (pdfFiles.length > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();

        if (imageFiles.length > 0) {
            handleImageFiles(imageFiles);
        }
        if (typeof insertPdfIntoCurrentMemo === 'function') {
            insertPdfIntoCurrentMemo(pdfFiles[0]);
        }
        return;
    }

    // 2. HTML 클립보드 검사: 표/코드블록 정규화 후 Quill 붙여넣기 (에디터 이미지 복사본 보존)
    const htmlData = clipboard.getData ? clipboard.getData('text/html') : '';
    if (htmlData) {
        const doc = new DOMParser().parseFromString(htmlData, 'text/html');
        const body = doc.body;
        const cleanedText = (body ? body.textContent : '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
        const hasTextContent = cleanedText.length > 0;
        const hasStructure = Boolean(body && body.querySelector('table, ul, ol, blockquote, pre, hr, h1, h2, h3, h4, h5, h6'));
        const dataImgEls = body ? Array.from(body.querySelectorAll('img[src^="data:image/"]')) : [];
        const isEditorImageCopy = dataImgEls.length > 0 && (
            dataImgEls.length > 1 ||
            dataImgEls.some(img => img.hasAttribute('data-size') || img.hasAttribute('style'))
        );

        if (hasTextContent || hasStructure || isEditorImageCopy) {
            // 단일 에디터 이미지(크기 비율 포함) 복사 시 imageFiles가 동반되면 Quill uploader가 크기를 초기화하므로 직접 HTML 붙여넣기
            if (isEditorImageCopy && imageFiles.length > 0 && body && body.childElementCount === 1 && body.firstElementChild && body.firstElementChild.tagName === 'IMG') {
                e.preventDefault();
                e.stopImmediatePropagation();
                const range = quill.getSelection(true);
                if (range) {
                    quill.clipboard.onPaste(range, {
                        html: htmlData,
                        text: plainText
                    });
                }
                setTimeout(() => {
                    if (typeof triggerAutoSave === 'function') triggerAutoSave();
                }, 30);
                return;
            }

            const curRange = quill.getSelection(true);
            let inCodeBlock = false;
            if (curRange) {
                const [curLine] = quill.getLine(curRange.index);
                const curFormats = (curLine && typeof curLine.formats === 'function') ? curLine.formats() : quill.getFormat(curRange.index);
                inCodeBlock = isLineCodeBlock(curLine, curFormats);
            }
            const needsHtmlNorm = Boolean(body && body.querySelector(
                'table, pre, [style*="white-space"], .ql-code-block-container, .hljs, .shiki, .prism-code, .code-block, .codeblock'
            ));

            if (!inCodeBlock && needsHtmlNorm) {
                const normalizedHtml = normalizePastedHtmlForQuill(htmlData);
                e.preventDefault();
                e.stopImmediatePropagation();
                if (curRange) {
                    quill.clipboard.onPaste(curRange, {
                        html: normalizedHtml,
                        text: plainText
                    });
                }
            }
            setTimeout(() => {
                if (typeof triggerAutoSave === 'function') triggerAutoSave();
            }, 30);
            return;
        }

        // 텍스트/구조 없는 순수 단일 data:image/* HTML 폴백
        if (imageFiles.length === 0 && dataImgEls.length > 0) {
            const extracted = dataImgEls
                .map((img, idx) => dataUrlToImageFile(img.getAttribute('src'), idx))
                .filter(Boolean);

            if (extracted.length > 0) {
                e.preventDefault();
                e.stopImmediatePropagation();
                handleImageFiles(extracted);
                return;
            }
        }
    }

    // 3. 순수 외부 이미지 파일(캡처 도구, 탐색기, 웹 이미지 복사 등) 붙여넣기
    if (imageFiles.length > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        handleImageFiles(imageFiles);
        return;
    }

    // 4. 순수 텍스트(text/plain) 마크다운 원문 스마트 자동 변환 (AI 본문 복사 등)
    if ((!htmlData || !htmlData.trim()) && plainText && typeof convertMarkdownToHTML === 'function') {
        const range = quill.getSelection(true);
        if (range) {
            const [line] = quill.getLine(range.index);
            const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : quill.getFormat(range.index);
            const inCodeBlock = isLineCodeBlock(line, lineFormats);
            const inTable = Boolean(
                (lineFormats && lineFormats.table) ||
                (line && line.domNode && line.domNode.closest && line.domNode.closest('table'))
            );
            if (!inCodeBlock && !inTable && looksLikeMarkdownText(plainText)) {
                e.preventDefault();
                e.stopImmediatePropagation();
                const mdHtml = convertMarkdownToHTML(plainText, { forClipboard: true });
                quill.clipboard.onPaste(range, {
                    html: mdHtml,
                    text: plainText
                });
                setTimeout(() => {
                    if (typeof triggerAutoSave === 'function') triggerAutoSave();
                }, 30);
                return;
            }
        }
    }
    // 💡 일반 텍스트/서식 붙여넣기라면 Quill의 기본 텍스트 세탁 로직이 작동합니다.
}, true);

// 🎯 [Pro 통합 버전] 마크다운 자동 변환 엔진 (밑줄, 취소선, 코드블록 추가)
quill.on('text-change', function (delta, oldDelta, source) {
    if (source !== 'user') return;

    const ops = delta.ops;
    if (!ops || ops.length < 2) return;
    const lastOp = ops[ops.length - 1];

    if (lastOp.insert === ' ') {
        const range = quill.getSelection();
        if (!range) return;

        const [line, offset] = quill.getLine(range.index);
        if (!line || !line.domNode) return;

        const text = line.domNode.textContent.substring(0, offset);
        const lineStart = quill.getIndex(line);
        const lineFormats = (line && typeof line.formats === 'function') ? line.formats() : quill.getFormat(lineStart);

        // 🎯 코드블록 내부는 마크다운 자동 서식 변환 제외 (원본 코드 및 스마트 텍스트 목록 보호)
        if (isLineCodeBlock(line, lineFormats)) return;

        // 🎯 [V4.3.7] 키보드로 표(Table) 즉시 생성: |제목|내용| 또는 |3x3| 입력 후 스페이스 시 발동!
        const tableMatch = text.match(/^\|(.+)\|\s$/);
        if (tableMatch) {
            const inner = tableMatch[1].trim();
            let rows = 2;
            let cols = 2;
            let headers = [];
            const dimMatch = inner.match(/^(\d+)[xX](\d+)$/);
            if (dimMatch) {
                rows = Math.min(10, Math.max(1, parseInt(dimMatch[1], 10)));
                cols = Math.min(10, Math.max(1, parseInt(dimMatch[2], 10)));
            } else {
                headers = inner.split('|').map(c => c.trim()).filter(c => c.length > 0);
                cols = Math.max(2, headers.length);
                rows = 2;
            }
            const tableModule = quill.getModule('table');
            if (tableModule) {
                quill.deleteText(lineStart, offset, Quill.sources.USER);
                tableModule.insertTable(rows, cols);
                if (headers.length > 0 && !dimMatch) {
                    setTimeout(() => {
                        const sel = quill.getSelection();
                        const anchor = sel ? sel.index : lineStart;
                        const [curLine] = quill.getLine(anchor);
                        const tableNode = curLine?.domNode?.closest('table') || quill.root.querySelector('table:last-of-type');
                        if (tableNode) {
                            const firstRowCells = tableNode.querySelectorAll('tr:first-child td');
                            firstRowCells.forEach((td, idx) => {
                                if (headers[idx]) td.textContent = headers[idx];
                            });
                        }
                    }, 20);
                }
                return;
            }
        }

        // --- [A. 블록 포맷 감지: H1-H6, 인용구, 리스트(*, -, +), 구분선(---, ___, ***), 코드블록] ---
        // 🎯 [V4.3.3] 체크리스트 글머리기호 버그 해결: [ ], [x], - [ ], - [x], * [ ], * [x] 모두 인식
        // 🎯 [V4.3.5] 인용구 내부 리스트 단축키 지원 (> -, > *, > 1., > [ ], > - [ ] 등)
        // 🎯 [V4.3.6] 마크다운 표준(CommonMark & GFM) 100% 완전무결: H1~H6, + 글머리, ___, *** 구분선
        const blockMatch = text.match(/^(#{1,6}|>\s*(?:\*|-|\+)\s+\[\s?\]|>\s*(?:\*|-|\+)\s+\[x\]|>\s*\[\s?\]|>\s*\[x\]|>\s*\d+\.|>\s*(?:\*|-|\+)|>|(?:\*|-|\+)\s+\[\s?\]|(?:\*|-|\+)\s+\[x\]|\*|-|\+|\d+\.|\-{3}|_{3}|\*{3}|`{3}[a-zA-Z0-9_\-+]*|\[\s?\]|\[x\])\s$/i);
        if (blockMatch) {
            const prefix = blockMatch[1];

            // 🎯 [V4.6.0] 옵션 B: 자동 목록 변환 설정(ON/OFF) 검사 (리스트 계열 단축키 차단)
            const isListPrefix = /^(\*|-|\+|\d+\.|\[\s?\]|\[x\]|(?:\*|-|\+)\s+\[\s?\]|(?:\*|-|\+)\s+\[x\]|>\s*(?:\*|-|\+)|>\s*\d+\.|>\s*(?:\*|-|\+)\s+\[\s?\]|>\s*(?:\*|-|\+)\s+\[x\]|>\s*\[\s?\]|>\s*\[x\])$/i.test(prefix);
            if (isListPrefix && localStorage.getItem('zen_setting_auto_list') === 'false') {
                lastAutoConvertedList = null;
                return; // 사용자가 자동 목록 변환을 껐으므로 일반 텍스트(- 등)로 유지!
            }

            const deleteLength = prefix.length + 1;
            const formatIndex = range.index - deleteLength;

            const curLineFormats = (line && typeof line.formats === 'function') ? line.formats() : quill.getFormat(formatIndex);
            const isInsideQuote = isLineInQuote(line, curLineFormats);

            quill.deleteText(formatIndex, deleteLength, Quill.sources.USER);

            // 🎯 [V4.6.0] 스마트 백스페이스 추적 정보 등록
            if (isListPrefix) {
                lastAutoConvertedList = {
                    lineIndex: formatIndex,
                    prefix: prefix,
                    isInsideQuote: isInsideQuote,
                    timestamp: Date.now()
                };
            } else {
                lastAutoConvertedList = null;
            }

            if (/^#{1,6}$/.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'header', prefix.length, Quill.sources.SILENT);
            }
            else if (/^>\s*(?:\*|-|\+)\s+\[\s?\]$/i.test(prefix) || /^>\s*\[\s?\]$/i.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'unchecked', Quill.sources.USER);
                quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (/^>\s*(?:\*|-|\+)\s+\[x\]$/i.test(prefix) || /^>\s*\[x\]$/i.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'checked', Quill.sources.USER);
                quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (/^>\s*\d+\.$/i.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'ordered', Quill.sources.USER);
                quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (/^>\s*(\*|-|\+)$/i.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'bullet', Quill.sources.USER);
                quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (prefix === '>') quill.formatLine(formatIndex, 1, 'blockquote', true, Quill.sources.SILENT);
            else if (/^(\*|-|\+)\s+\[\s?\]$/i.test(prefix) || /^\[\s?\]$/.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'unchecked', Quill.sources.USER);
                if (isInsideQuote) quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (/^(\*|-|\+)\s+\[x\]$/i.test(prefix) || /^\[x\]$/i.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'checked', Quill.sources.USER);
                if (isInsideQuote) quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (prefix === '*' || prefix === '-' || prefix === '+') {
                quill.formatLine(formatIndex, 1, 'list', 'bullet', Quill.sources.USER);
                if (isInsideQuote) quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (/^\d+\.$/.test(prefix)) {
                quill.formatLine(formatIndex, 1, 'list', 'ordered', Quill.sources.USER);
                if (isInsideQuote) quill.formatLine(formatIndex, 1, 'quote-item', true, Quill.sources.USER);
            }
            else if (prefix === '---' || prefix === '___' || prefix === '***') {
                const Delta = Quill.import('delta');
                const delta = new Delta();
                if (formatIndex > 0) delta.retain(formatIndex);
                delta.insert({ divider: true });
                if (formatIndex >= quill.getLength() - 1) {
                    delta.insert('\n');
                }
                quill.updateContents(delta, Quill.sources.USER);
                quill.setSelection(formatIndex + 1, 0, Quill.sources.USER);
            }
            else if (/^`{3}/.test(prefix)) {
                const rawLang = prefix.replace(/^`{3}/, '').trim();
                const lang = normalizePastedCodeLanguage(rawLang);
                quill.formatLine(formatIndex, 1, 'code-block', lang || true, Quill.sources.USER);
            }

            return;
        }

        // --- [B. 인라인 포맷 감지: 굵게, 밑줄, 취소선, 기울임] ---
        const fullText = quill.getText(lineStart, offset);

        // 🎯 [K-마크다운 하이브리드 엔진] 스페이스 역주행 및 커서 튕김 완벽 해결 버전
        function applyInlineFormat(matchText, content, formatName, formatValue = true) {
            const start = lineStart + offset - matchText.length;
            const hasKorean = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(content);

            // 비동기 처리(10ms)를 통해 브라우저가 한글 조합을 끝낼 시간을 줍니다.
            setTimeout(() => {
                // 1. 기존 마크다운 기호 및 트리거 공백 삭제
                quill.deleteText(start, matchText.length, Quill.sources.USER);

                // 2. 본문 삽입 및 서식 적용
                quill.insertText(start, content, { [formatName]: formatValue }, Quill.sources.USER);

                if (hasKorean) {
                    // [한국어 전용 로직]
                    // 역주행 방지용 투명 방어막(\u200B) 삽입 (서식은 끔)
                    quill.insertText(start + content.length, '\u200B', { [formatName]: false }, Quill.sources.USER);

                    // 커서를 투명 방어막 바로 뒤로 이동
                    const newCursorPos = start + content.length + 1;
                    quill.setSelection(newCursorPos, Quill.sources.SILENT);

                    // 다음 입력(조사 등)에 서식이 전염되지 않도록 강제 해제
                    quill.format(formatName, false, Quill.sources.USER);
                } else {
                    // [영어/글로벌 로직] 상용 앱 표준(공백 한 칸 유지)
                    quill.insertText(start + content.length, ' ', { [formatName]: false }, Quill.sources.USER);
                    const newCursorPos = start + content.length + 1;
                    quill.setSelection(newCursorPos, Quill.sources.SILENT);
                }
            }, 10);
        }

        // 1. 굵게 (**내용**)
        const boldMatch = fullText.match(/\*\*(.+?)\*\* $/);
        if (boldMatch) { applyInlineFormat(boldMatch[0], boldMatch[1], 'bold'); return; }

        // 2. 취소선 (~~내용~~)
        const strikeMatch = fullText.match(/~~(.+?)~~ $/);
        if (strikeMatch) { applyInlineFormat(strikeMatch[0], strikeMatch[1], 'strike'); return; }

        // 2-1. 형광펜 (==내용==)
        const highlightMatch = fullText.match(/==(.+?)== $/);
        if (highlightMatch) { applyInlineFormat(highlightMatch[0], highlightMatch[1], 'background', '#fef08a'); return; }

        // 3. 밑줄 (__내용__)
        const underMatch = fullText.match(/__(.+?)__ $/);
        if (underMatch) { applyInlineFormat(underMatch[0], underMatch[1], 'underline'); return; }

        // 4. 기울임 (*내용* 또는 _내용_)
        const italicMatch = fullText.match(/(\*|_)(.+?)\1 $/);
        if (italicMatch) { applyInlineFormat(italicMatch[0], italicMatch[2], 'italic'); return; }

        // 5. 🎯 [V4.3.4] 인라인 코드 (`내용`)
        const codeMatch = fullText.match(/`([^`]+)` $/);
        if (codeMatch) { applyInlineFormat(codeMatch[0], codeMatch[1], 'code'); return; }

        // 6. 🎯 [V1.1.1] 마크다운 하이퍼링크 ([이름](링크) ) 즉시 변환 (URL + 로컬 파일/폴더 지원)
        const linkMdMatch = fullText.match(/\[([^\]]+)\]\(([^)]+)\) $/);
        if (linkMdMatch) {
            const matchedStr = linkMdMatch[0];
            const label = linkMdMatch[1].trim();
            const rawUrl = linkMdMatch[2].trim();
            if (label && rawUrl) {
                const cleanUrl = normalizeLinkInput(rawUrl);
                const start = selection.index - matchedStr.length;
                setTimeout(() => {
                    quill.deleteText(start, matchedStr.length, Quill.sources.USER);
                    quill.insertText(start, label, 'link', cleanUrl, Quill.sources.USER);
                    quill.insertText(start + label.length, ' ', { link: false }, Quill.sources.USER);
                    quill.setSelection(start + label.length + 1, 0, Quill.sources.SILENT);
                    quill.format('link', false, Quill.sources.SILENT);
                }, 10);
                return;
            }
        }
    }
});

// [수정] 모바일 툴바 헤더 드롭다운 메뉴 잘림 방지 로직 (MutationObserver 적용)
// const toolbarElement = document.querySelector('.ql-toolbar.ql-snow');
// const headerPicker = document.querySelector('.ql-header.ql-picker');

// if (headerPicker && toolbarElement) {
//     const observer = new MutationObserver(function (mutations) {
//         mutations.forEach(function (mutation) {
//             if (mutation.attributeName === 'class') {
//                 if (window.innerWidth <= 768) {
//                     if (headerPicker.classList.contains('ql-expanded')) {
//                         toolbarElement.classList.add('ql-toolbar-dropdown-open');
//                     } else {
//                         toolbarElement.classList.remove('ql-toolbar-dropdown-open');
//                     }
//                 }
//             }
//         });
//     });
//     // 헤더 픽커의 클래스 변화만 조용히 감시합니다.
//     observer.observe(headerPicker, { attributes: true });
// }

// [3] 이미지 파일 처리 함수 (복수 이미지 순차 삽입 보장)
const handleImageFiles = async (files) => {
    const imgFiles = Array.from(files || []).filter(file => file && file.type && file.type.startsWith('image/'));
    if (imgFiles.length === 0) return;

    const readAsDataUrl = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    for (const file of imgFiles) {
        try {
            const dataUrl = await readAsDataUrl(file);
            if (!dataUrl) continue;
            const range = quill.getSelection(true) || { index: Math.max(0, quill.getLength() - 1), length: 0 };
            const insertAt = range.index;
            if (range.length > 0) {
                quill.deleteText(insertAt, range.length, Quill.sources.USER);
            }

            // 1. 이미지 삽입 (1칸 차지)
            quill.insertEmbed(insertAt, 'image', dataUrl, Quill.sources.USER);

            // 2. 이미지 바로 뒤에 엔터(\n) 삽입 (1칸 차지)
            quill.insertText(insertAt + 1, '\n', Quill.sources.USER);

            // 3. 커서를 이미지(1칸)+엔터(1칸) 다음 새 줄로 이동
            quill.setSelection(insertAt + 2, 0, Quill.sources.SILENT);
        } catch (err) {
            console.warn('이미지 삽입 실패:', err);
        }
    }
    triggerAutoSave(); // 자동 저장 강제 실행
};

// 🎯 [V4.8.0] 파일 드래그 앤 드롭 지원 및 "새 노트 열기 vs 여기에 삽입" 모달 연동
['dragover', 'drop'].forEach(ev => {
    quill.root.addEventListener(ev, (e) => {
        // 브라우저 기본 동작 차단
        e.preventDefault();

        // 🎯 핵심: Quill 에디터가 내부적으로 가지고 있는 기본 드롭 동작을 완전히 멈춤 (중복 생성 방어)
        e.stopImmediatePropagation();

        if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files.length > 0) {
            const files = Array.from(e.dataTransfer.files);
            if (typeof promptFileDropAction === 'function') {
                promptFileDropAction(files);
            } else if (typeof handleImageFiles === 'function') {
                handleImageFiles(files);
            }
        }
    }, true); // 👈 true(캡처링 단계)를 추가하여 Quill 엔진보다 먼저 이벤트를 낚아챕니다.
});

// ============================================================================
// 🎯 [이벤트 로직] 에디터 및 단축키 제어 (순서 무관)
// ============================================================================

// 1. 빈 공간 클릭 시 에디터 포커스 (모든 모달/오버레이 및 파일 관리창 열려있을 땐 철통 방어)
document.querySelector('.col-center').addEventListener('click', e => {
    // 🎯 [완벽 방어] 모달(.fm-modal-overlay, .fm-modal, .special-char-overlay), 파일관리창, 툴팁, 리사이저, 라이트박스, 헤더, 툴바, 에디터 내부 클릭 시 포커스 탈취 절대 차단!
    if (e.target.closest('.fm-modal-overlay') || 
        e.target.closest('.fm-modal') || 
        e.target.closest('.special-char-overlay') || 
        e.target.closest('#fm-security-modal') || 
        e.target.closest('#fm-move-modal') || 
        e.target.closest('#reset-confirm-modal') || 
        e.target.closest('#video-insert-modal') || 
        e.target.closest('#zen-table-toolbar-menu') || 
        e.target.closest('#zen-align-toolbar-menu') || 
        e.target.closest('#zen-list-toolbar-menu') || 
        e.target.closest('#zen-image-resizer') || 
        e.target.closest('#zen-image-lightbox') || 
        e.target.closest('.editor-header') || 
        e.target.closest('.ql-toolbar') || 
        e.target.closest('.ql-editor') || 
        e.target.closest('.ql-tooltip') || 
        e.target.closest('#zen-mobile-overlay') || 
        e.target.closest('.file-manager-pane')) {
        return;
    }
    quill.focus();
});

// 3. 제목 입력칸에서 Tab 키 누르면 에디터로 자연스럽게 이동
document.getElementById('memo-title-input').addEventListener('keydown', e => {
    if (e.key === 'Tab') {
        e.preventDefault();
        quill.focus();
    }
});

// 🎯 [안전장치] 분리된 다른 js 파일들에서 에디터를 읽고 쓸 수 있도록 전역으로 열어줍니다.
window.quill = quill;

// 🎯 [신규] 블록 지정 시 가상 키보드 스마트 통제 엔진
quill.on("selection-change", function (range, oldRange, source) {
    if (range) {
        if (range.length > 0) {
            // 텍스트/블록 범위 선택(드래그, Ctrl+A 등) 시 이미지 단독/다중 선택 해제하여 복사/잘라내기 충돌 방지
            if (typeof hideZenImageResizer === 'function') hideZenImageResizer();

            // 1. 블록이 잡혔을 때 (드래그 했을 때)
            // 🎯 기존에 만들어둔 Visual Viewport 센서로 현재 키보드가 켜져 있는지 확인합니다.
            const isKeyboardUp =
                window.visualViewport &&
                window.visualViewport.height < window.screen.height * 0.75;

            if (!isKeyboardUp) {
                // 💡 기획자님 시나리오 A: "키보드가 안 올라온 상태면 안 올라온 그대로 있게 해라"
                // 브라우저에게 "나 지금 모바일 키보드 안 쓸 거니까 올리지 마!" 라고 속입니다.
                quill.root.setAttribute("inputmode", "none");
            }
            // 💡 기획자님 시나리오 B: "키보드가 올라온 상태면 올라온 그대로 둬라"
            // (isKeyboardUp이 true이면 inputmode를 건드리지 않으므로 키보드가 유지됩니다!)
        } else {
            // 2. 단일 커서(클릭)일 때
            // 블록을 풀고 글자 사이 특정 위치를 콕 터치했다면 타자를 칠 확률이 높으므로, 차단막을 즉시 해제합니다.
            quill.root.removeAttribute("inputmode");
        }
    }
});

quill.on("text-change", (delta, old, source) => {
    if (source === "user") triggerAutoSave();
});

document
    .getElementById("memo-title-input")
    .addEventListener("input", triggerAutoSave);

// 🎯 [추가] 파일 관리창 검색창 입력 시 에디터로 이벤트가 새나가지 않도록 차단
const fmSearchInput = document.getElementById("fm-search-input");
if (fmSearchInput) {
    ["keydown", "keyup", "keypress"].forEach((evName) => {
        fmSearchInput.addEventListener(evName, (e) => e.stopPropagation());
    });
}

// 🎯 [V1.9.0 / V1.11.4] 에디터 툴바 통합 드롭다운 팝오버 제어 (표 · 문단 정렬 · 목록)
let pendingTableToolbarRange = null;
let pendingAlignToolbarRange = null;
let pendingListToolbarRange = null;

function isMobileToolbarPopupMode() {
    return !window.ZEN_DESKTOP_ONLY && window.innerWidth <= 768 && typeof window.openZenMobileMenuPopup === 'function';
}

function getCurrentEditorSelectionFallback() {
    return quill.getSelection()
        || (quill.selection && quill.selection.savedRange)
        || (typeof lastValidTextSelection !== 'undefined' ? lastValidTextSelection : null);
}

function restoreEditorSelectionRange(savedRange) {
    if (!savedRange) return;
    try {
        quill.setSelection(savedRange.index, savedRange.length, Quill.sources.SILENT);
    } catch (_) {}
}

function positionToolbarDropdownMenu(menu, btn, fallbackW, fallbackH) {
    if (!menu || !btn) return;
    const rect = btn.getBoundingClientRect();
    menu.style.display = 'block';
    const menuWidth = menu.offsetWidth || fallbackW || 210;
    const menuHeight = menu.offsetHeight || fallbackH || 220;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8));
    const top = Math.min(rect.bottom + 6, window.innerHeight - menuHeight - 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
}

function closeTableToolbarMenu() {
    const menu = document.getElementById('zen-table-toolbar-menu');
    const btn = document.querySelector('.ql-toolbar button.ql-table');
    if (menu) menu.style.display = 'none';
    if (btn) btn.classList.remove('ql-active');
}

function executeTableToolbarAction(action, savedRange) {
    restoreEditorSelectionRange(savedRange);

    if (action === 'insert-table') {
        if (typeof createDefaultTable === 'function') createDefaultTable();
        else {
            const tableModule = quill.getModule('table');
            if (tableModule) tableModule.insertTable(3, 3);
        }
    } else if (action === 'insert-row') {
        if (typeof tableInsertRowBelowSafe === 'function') tableInsertRowBelowSafe();
        else {
            const tableModule = quill.getModule('table');
            if (tableModule) tableModule.insertRowBelow();
        }
    } else if (action === 'delete-row') {
        if (typeof tableDeleteRowSafe === 'function') tableDeleteRowSafe();
        else {
            const tableModule = quill.getModule('table');
            if (tableModule) tableModule.deleteRow();
        }
    } else if (action === 'insert-col') {
        if (typeof tableInsertColumnRightSafe === 'function') tableInsertColumnRightSafe();
        else {
            const tableModule = quill.getModule('table');
            if (tableModule) tableModule.insertColumnRight();
        }
    } else if (action === 'delete-col') {
        if (typeof tableDeleteColumnSafe === 'function') tableDeleteColumnSafe();
        else {
            const tableModule = quill.getModule('table');
            if (tableModule) tableModule.deleteColumn();
        }
    }
}

function toggleTableToolbarMenu() {
    const menu = document.getElementById('zen-table-toolbar-menu');
    const btn = document.querySelector('.ql-toolbar button.ql-table');
    if (!menu || !btn) {
        if (typeof createDefaultTable === 'function') createDefaultTable();
        return;
    }

    if (menu.style.display === 'block') {
        closeTableToolbarMenu();
        return;
    }
    closeAlignToolbarMenu();
    closeListToolbarMenu();

    const curSel = getCurrentEditorSelectionFallback();
    const savedRange = curSel ? { index: curSel.index, length: curSel.length } : null;
    pendingTableToolbarRange = savedRange;

    if (isMobileToolbarPopupMode()) {
        btn.classList.add('ql-active');
        window.openZenMobileMenuPopup('table', menu, savedRange, (action, range) => {
            executeTableToolbarAction(action, range);
        });
        return;
    }

    positionToolbarDropdownMenu(menu, btn, 214, 220);
    btn.classList.add('ql-active');
}

function updateAlignButtonState() {
    const btn = document.querySelector('.ql-toolbar button.ql-align-menu');
    if (!btn) return;
    let curAlign = '';
    try {
        const range = quill.getSelection() || (quill.selection && quill.selection.savedRange);
        if (range) {
            const fmt = quill.getFormat(range);
            curAlign = fmt && fmt.align ? String(fmt.align) : '';
        }
    } catch (_) {}
    const iconClassMap = {
        '': 'fa-align-left',
        'center': 'fa-align-center',
        'right': 'fa-align-right',
        'justify': 'fa-align-justify'
    };
    const iconEl = btn.querySelector('i');
    if (iconEl) {
        iconEl.className = `fa-solid ${iconClassMap[curAlign] || 'fa-align-left'}`;
    }
    const menu = document.getElementById('zen-align-toolbar-menu');
    const isOpen = menu && menu.style.display === 'block';
    btn.classList.toggle('ql-active', Boolean(curAlign) || isOpen);
}

function closeAlignToolbarMenu() {
    const menu = document.getElementById('zen-align-toolbar-menu');
    if (menu) menu.style.display = 'none';
    updateAlignButtonState();
}

function executeAlignToolbarAction(alignAction, savedRange) {
    restoreEditorSelectionRange(savedRange);
    if (!quill.getSelection()) {
        const fallbackIdx = Math.max(0, quill.getLength() - 1);
        quill.setSelection(fallbackIdx, 0, Quill.sources.SILENT);
    }
    const alignVal = alignAction ? alignAction : false;
    quill.format('align', alignVal, Quill.sources.USER);
    updateAlignButtonState();
}

function toggleAlignToolbarMenu() {
    const menu = document.getElementById('zen-align-toolbar-menu');
    const btn = document.querySelector('.ql-toolbar button.ql-align-menu');
    if (!menu || !btn) return;

    if (menu.style.display === 'block') {
        closeAlignToolbarMenu();
        return;
    }
    closeTableToolbarMenu();
    closeListToolbarMenu();

    const curSel = getCurrentEditorSelectionFallback();
    const savedRange = curSel ? { index: curSel.index, length: curSel.length } : null;
    pendingAlignToolbarRange = savedRange;

    let curAlign = '';
    try {
        if (curSel) {
            const fmt = quill.getFormat(curSel);
            curAlign = fmt && fmt.align ? String(fmt.align) : '';
        }
    } catch (_) {}
    menu.querySelectorAll('[data-align-action]').forEach((item) => {
        item.classList.toggle('is-active', item.dataset.alignAction === curAlign);
    });

    if (isMobileToolbarPopupMode()) {
        btn.classList.add('ql-active');
        window.openZenMobileMenuPopup('align', menu, savedRange, (alignAction, range) => {
            executeAlignToolbarAction(alignAction, range);
        });
        return;
    }

    positionToolbarDropdownMenu(menu, btn, 174, 168);
    btn.classList.add('ql-active');
}

function getNormalizedListKind(range) {
    if (!range) return '';
    try {
        const fmt = quill.getFormat(range);
        const [line] = quill.getLine(range.index);
        const lineFmt = (line && typeof line.formats === 'function') ? line.formats() : fmt;
        if (isLineCodeBlock(line, lineFmt)) {
            const text = line && line.domNode ? (line.domNode.textContent || '') : '';
            const m = text.match(/^([ \t]*)(\u2610 |\u2611 |\u2022 |\d+\. )/);
            return (m && m[2]) ? (getCodeBlockPrefixKind(m[2]) || '') : '';
        }
        const cur = fmt.list || lineFmt.list || '';
        if (cur === 'checked' || cur === 'unchecked' || cur === 'check') return 'check';
        if (cur === 'ordered' || cur === 'bullet') return cur;
    } catch (_) {}
    return '';
}

function updateListMenuButtonState() {
    const btn = document.querySelector('.ql-toolbar button.ql-list-menu');
    if (!btn) return;
    const range = quill.getSelection() || (quill.selection && quill.selection.savedRange);
    const curKind = getNormalizedListKind(range);
    const iconClassMap = {
        'check': 'fa-list-check',
        'ordered': 'fa-list-ol',
        'bullet': 'fa-list-ul'
    };
    const iconEl = btn.querySelector('i');
    if (iconEl) {
        iconEl.className = `fa-solid ${iconClassMap[curKind] || 'fa-list-check'}`;
    }
    const menu = document.getElementById('zen-list-toolbar-menu');
    const isOpen = menu && menu.style.display === 'block';
    btn.classList.toggle('ql-active', Boolean(curKind) || isOpen);
}

function closeListToolbarMenu() {
    const menu = document.getElementById('zen-list-toolbar-menu');
    if (menu) menu.style.display = 'none';
    updateListMenuButtonState();
}

function executeListToolbarAction(action, savedRange) {
    restoreEditorSelectionRange(savedRange);
    applyListFormat(quill, action);
    updateListMenuButtonState();
}

function toggleListToolbarMenu() {
    const menu = document.getElementById('zen-list-toolbar-menu');
    const btn = document.querySelector('.ql-toolbar button.ql-list-menu');
    if (!menu || !btn) return;

    if (menu.style.display === 'block') {
        closeListToolbarMenu();
        return;
    }
    closeTableToolbarMenu();
    closeAlignToolbarMenu();

    const curSel = getCurrentEditorSelectionFallback();
    const savedRange = curSel ? { index: curSel.index, length: curSel.length } : null;
    pendingListToolbarRange = savedRange;

    const curKind = getNormalizedListKind(curSel);
    menu.querySelectorAll('[data-list-action]').forEach((item) => {
        item.classList.toggle('is-active', item.dataset.listAction === curKind);
    });

    if (isMobileToolbarPopupMode()) {
        btn.classList.add('ql-active');
        window.openZenMobileMenuPopup('list', menu, savedRange, (action, range) => {
            executeListToolbarAction(action, range);
        });
        return;
    }

    positionToolbarDropdownMenu(menu, btn, 176, 134);
    btn.classList.add('ql-active');
}

function closeAllToolbarMenus() {
    closeTableToolbarMenu();
    closeAlignToolbarMenu();
    closeListToolbarMenu();
}

(function bindToolbarDropdownMenuEvents() {
    const tableMenu = document.getElementById('zen-table-toolbar-menu');
    const alignMenu = document.getElementById('zen-align-toolbar-menu');
    const listMenu = document.getElementById('zen-list-toolbar-menu');

    if (tableMenu) {
        tableMenu.addEventListener('click', (e) => {
            const item = e.target.closest('[data-table-action]');
            if (!item) return;
            const action = item.dataset.tableAction;
            const savedRange = pendingTableToolbarRange;
            closeTableToolbarMenu();
            executeTableToolbarAction(action, savedRange);
        });
    }

    if (alignMenu) {
        alignMenu.addEventListener('click', (e) => {
            const item = e.target.closest('[data-align-action]');
            if (!item) return;
            const alignAction = item.dataset.alignAction || '';
            const savedRange = pendingAlignToolbarRange;
            closeAlignToolbarMenu();
            executeAlignToolbarAction(alignAction, savedRange);
        });
    }

    if (listMenu) {
        listMenu.addEventListener('click', (e) => {
            const item = e.target.closest('[data-list-action]');
            if (!item) return;
            const action = item.dataset.listAction;
            const savedRange = pendingListToolbarRange;
            closeListToolbarMenu();
            executeListToolbarAction(action, savedRange);
        });
    }

    const syncToolbarMenuButtonStates = () => {
        updateAlignButtonState();
        updateListMenuButtonState();
    };
    quill.on('selection-change', syncToolbarMenuButtonStates);
    quill.on('text-change', syncToolbarMenuButtonStates);

    document.addEventListener('click', (e) => {
        if (tableMenu && tableMenu.style.display === 'block' &&
            !e.target.closest('#zen-table-toolbar-menu') &&
            !e.target.closest('.ql-toolbar button.ql-table')) {
            closeTableToolbarMenu();
        }
        if (alignMenu && alignMenu.style.display === 'block' &&
            !e.target.closest('#zen-align-toolbar-menu') &&
            !e.target.closest('.ql-toolbar button.ql-align-menu')) {
            closeAlignToolbarMenu();
        }
        if (listMenu && listMenu.style.display === 'block' &&
            !e.target.closest('#zen-list-toolbar-menu') &&
            !e.target.closest('.ql-toolbar button.ql-list-menu')) {
            closeListToolbarMenu();
        }
    });
    window.addEventListener('resize', closeAllToolbarMenus, { passive: true });
})();

window.toggleTableToolbarMenu = toggleTableToolbarMenu;
window.closeTableToolbarMenu = closeTableToolbarMenu;
window.toggleAlignToolbarMenu = toggleAlignToolbarMenu;
window.closeAlignToolbarMenu = closeAlignToolbarMenu;
window.toggleListToolbarMenu = toggleListToolbarMenu;
window.closeListToolbarMenu = closeListToolbarMenu;
window.closeAllToolbarMenus = closeAllToolbarMenus;

// 🎯 [V1.9.0] 전용 Zen 동영상 삽입 모달 (브라우저 기본 prompt() 제거 + 이모지 없는 깔끔한 H3 제목)
let pendingVideoModalRange = null;

function openVideoInsertModal() {
    const modal = document.getElementById('video-insert-modal');
    if (!modal) return;

    let range = quill.getSelection();
    if (!range) {
        range = (quill.selection && quill.selection.savedRange)
            ? quill.selection.savedRange
            : (typeof lastValidTextSelection !== 'undefined' ? lastValidTextSelection : null);
    }
    if (!range) {
        range = { index: Math.max(0, quill.getLength() - 1), length: 0 };
    }
    pendingVideoModalRange = { index: range.index, length: range.length };

    const urlInp = document.getElementById('video-modal-url-input');
    const titleInp = document.getElementById('video-modal-title-input');
    if (urlInp) urlInp.value = '';
    if (titleInp) {
        titleInp.value = '';
        titleInp.dataset.autoFilled = '1';
        if (!titleInp.dataset.boundAuto) {
            titleInp.dataset.boundAuto = '1';
            titleInp.addEventListener('input', () => {
                titleInp.dataset.autoFilled = titleInp.value.trim() === '' ? '1' : '0';
            });
        }
    }

    modal.style.display = 'flex';
    history.pushState({ modal: 'video-insert' }, '');
    if (typeof window.dismissMobileKeyboardForModal === 'function') {
        window.dismissMobileKeyboardForModal();
    }
    setTimeout(() => {
        if (!(typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus()) && urlInp) urlInp.focus();
    }, 40);
}

function handleVideoModalUrlInput() {
    const urlInp = document.getElementById('video-modal-url-input');
    const titleInp = document.getElementById('video-modal-title-input');
    if (!urlInp || !titleInp) return;

    const raw = urlInp.value || '';
    if (raw.includes('<iframe')) {
        const titleMatch = raw.match(/title=["'](.*?)["']/);
        if (titleMatch && titleMatch[1]) {
            const extracted = titleMatch[1].trim();
            if (extracted && !extracted.toLowerCase().includes('youtube video player')) {
                if (titleInp.value.trim() === '' || titleInp.dataset.autoFilled === '1') {
                    titleInp.value = extracted;
                    titleInp.dataset.autoFilled = '1';
                }
            }
        }
    }
}

function closeVideoInsertModal(fromPopstate = false) {
    const modal = document.getElementById('video-insert-modal');
    if (!modal || modal.style.display === 'none' || modal.style.display === '') return;
    modal.style.display = 'none';

    if (!fromPopstate && window.history.state && window.history.state.modal === 'video-insert') {
        if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
        history.back();
    }

    if (pendingVideoModalRange) {
        const r = pendingVideoModalRange;
        pendingVideoModalRange = null;
        if (!(typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus())) {
            setTimeout(() => {
                try {
                    quill.setSelection(r.index, r.length, Quill.sources.USER);
                } catch (_) {}
            }, 20);
        }
    }
}

function submitVideoInsertModal() {
    const urlInp = document.getElementById('video-modal-url-input');
    const titleInp = document.getElementById('video-modal-title-input');
    const input = urlInp ? urlInp.value.trim() : '';
    const isMobile = typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus();

    if (!input) {
        if (typeof showToast === 'function') showToast('동영상 주소 또는 iframe 코드를 입력하세요.');
        if (!isMobile && urlInp) urlInp.focus();
        return;
    }

    let url = input;
    let videoTitle = titleInp ? titleInp.value.trim() : '';

    if (input.includes('<iframe')) {
        const srcMatch = input.match(/src=["'](.*?)["']/);
        if (srcMatch && srcMatch[1]) {
            url = srcMatch[1];
        }
        if (!videoTitle) {
            const titleMatch = input.match(/title=["'](.*?)["']/);
            if (titleMatch && titleMatch[1]) {
                videoTitle = titleMatch[1].trim();
                if (videoTitle.toLowerCase().includes('youtube video player')) {
                    videoTitle = '';
                }
            }
        }
    }

    if (url.includes('youtube.com/watch?v=')) {
        url = url.replace('watch?v=', 'embed/').split('&')[0];
    } else if (url.includes('youtu.be/')) {
        url = url.replace('youtu.be/', 'youtube.com/embed/').split('?')[0];
    } else if (url.includes('youtube.com/shorts/')) {
        url = url.replace('youtube.com/shorts/', 'youtube.com/embed/').split('?')[0];
    }

    if (!videoTitle) {
        videoTitle = '첨부된 동영상';
    }

    const r = pendingVideoModalRange || (!isMobile ? quill.getSelection(true) : getCurrentEditorSelectionFallback()) || { index: Math.max(0, quill.getLength() - 1), length: 0 };
    pendingVideoModalRange = null;
    closeVideoInsertModal();

    quill.insertText(r.index, videoTitle + '\n', Quill.sources.USER);
    quill.formatLine(r.index, 1, 'header', 3, Quill.sources.USER);

    const nextIndex = r.index + videoTitle.length + 1;
    quill.insertEmbed(nextIndex, 'video', url, Quill.sources.USER);
    quill.insertText(nextIndex + 1, '\n', Quill.sources.USER);
    if (!isMobile) {
        quill.setSelection(nextIndex + 2, Quill.sources.SILENT);
    }

    triggerAutoSave();
    showToast('동영상이 삽입되었습니다.');
}

function customVideoHandler() {
    openVideoInsertModal();
}

window.openVideoInsertModal = openVideoInsertModal;
window.closeVideoInsertModal = closeVideoInsertModal;
window.handleVideoModalUrlInput = handleVideoModalUrlInput;
window.submitVideoInsertModal = submitVideoInsertModal;

/* ==========================================
           1. 헬퍼 함수: 가상 클릭 및 스마트 탈출
           ========================================== */

// [기존 유지] 인용구/코드블록 탈출 (공백 추가 로직)
function escapeFormattingBlock() {
    const range = quill.getSelection(true);
    if (!range) return false;
    const formats = quill.getFormat(range.index);
    if (formats.blockquote || formats["code-block"]) {
        let [line, offset] = quill.getLine(range.index);
        while (line && line.next) {
            let nextIdx = quill.getIndex(line.next);
            let nextFmt = quill.getFormat(nextIdx);
            if (!nextFmt.blockquote && !nextFmt["code-block"]) break;
            line = line.next;
        }
        if (line && line.next) {
            quill.setSelection(quill.getIndex(line.next), 0, Quill.sources.USER);
        } else {
            let escapeIndex = quill.getIndex(line) + line.length();
            quill.insertText(escapeIndex, "\n", Quill.sources.USER);
            quill.setSelection(escapeIndex, Quill.sources.SILENT);
            quill.removeFormat(escapeIndex, 1);
        }
        return true;
    }
    return false;
}

quill.on("selection-change", (range) => {
    if (range) {
        lastSelection = range;
        if (range.length > 0) {
            lastValidTextSelection = { index: range.index, length: range.length };
        }
    }
});

// 🎯 모바일 툴바 터치 시 블록 선택 유실 방지 리스너
const tbEl = document.querySelector(".ql-toolbar");
if (tbEl) {
    tbEl.addEventListener("touchstart", () => {
        const sel = quill.getSelection();
        if (sel && sel.length > 0) {
            lastValidTextSelection = { index: sel.index, length: sel.length };
        }
    }, { passive: true });
}

/* ==========================================
           2. 전 환경: ESC 키 및 뒤로가기 통합 제어 허브
           ========================================== */
document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key || "").toLowerCase() === "z") {
        if (typeof isAppScreenLocked === "function" && isAppScreenLocked()) return;
        const ae = document.activeElement;
        const isTypingInInput = ae && (
            ae.tagName === "INPUT" ||
            ae.tagName === "TEXTAREA" ||
            ae.tagName === "SELECT" ||
            ae.isContentEditable ||
            (ae.closest && ae.closest(".ql-editor"))
        );
        if (!isTypingInInput && Array.isArray(lastUndoData) && lastUndoData.length > 0 && typeof executeUndo === "function") {
            e.preventDefault();
            executeUndo();
        }
        return;
    }

    if (e.key === "Escape") {
        // [V1.2.0 / V1.4.0] 앱 화면 잠금 오버레이 표시 중 ESC: 마스터 복구 모달만 닫고 잠금은 유지
        if (typeof isAppScreenLocked === "function" && isAppScreenLocked()) {
            const setupModal = document.getElementById("app-lock-setup-modal");
            if (setupModal && setupModal.style.display === "flex") {
                if (typeof closeAppLockSetupModal === "function") closeAppLockSetupModal();
            }
            e.preventDefault();
            e.stopPropagation();
            return;
        }

        // 🎯 [V4.9.0] 전체화면 이미지 돋보기 뷰어(Lightbox) 닫기 (최우선)
        const lbModal = document.getElementById("zen-image-lightbox");
        if (lbModal && lbModal.classList.contains("is-open")) {
            if (typeof closeZenImageLightbox === "function") closeZenImageLightbox();
            return;
        }

        // 🎯 [V1.1.4] 이미지 우클릭 메뉴 닫기 우선
        const imgMenuEl = document.getElementById("image-context-menu");
        if (imgMenuEl && imgMenuEl.style.display === "block") {
            imgMenuEl.style.display = "none";
            return;
        }

        // [V1.9.6] 코드블록 언어 선택 Zen 팝오버 닫기
        if (typeof window.closeZenCodeLanguagePopover === "function" && window.closeZenCodeLanguagePopover()) {
            return;
        }

        // [V1.3.0] 좌측 사이드바 폴더 트리 컨텍스트 메뉴 닫기
        const sidebarMenuEl = document.getElementById("sidebar-context-menu");
        if (sidebarMenuEl && sidebarMenuEl.style.display === "block") {
            if (typeof closeSidebarContextMenu === "function") closeSidebarContextMenu();
            else sidebarMenuEl.style.display = "none";
            return;
        }

        // 🎯 [V4.9.0] 이미지 크기 조절 핸들(Resizer) 및 다중 이미지 선택 해제
        const imgResizer = document.getElementById("zen-image-resizer");
        const hasImgSel = (imgResizer && imgResizer.style.display === "block") ||
            (typeof window.hasSelectedImages === "function" && window.hasSelectedImages());
        if (hasImgSel) {
            if (typeof hideZenImageResizer === "function") hideZenImageResizer();
            return;
        }

        // [V1.2.0] 비밀번호 입력 설정/변경/해제 모달 닫기 (환경설정 모달보다 우선)
        const appLockSetupModal = document.getElementById("app-lock-setup-modal");
        if (appLockSetupModal && appLockSetupModal.style.display === "flex") {
            if (typeof closeAppLockSetupModal === "function") closeAppLockSetupModal();
            return;
        }

        const zenDialogModal = document.getElementById("zen-dialog-modal");
        if (zenDialogModal && zenDialogModal.style.display === "flex") {
            if (typeof closeActiveZenDialog === "function") closeActiveZenDialog(false);
            return;
        }

        const bhPrivModal = document.getElementById("bh-privacy-settings-modal");
        if (bhPrivModal && bhPrivModal.style.display === "flex") {
            if (typeof closeBlackHolePrivacySettingsModal === "function") closeBlackHolePrivacySettingsModal();
            else bhPrivModal.style.display = "none";
            return;
        }

        const bhPromptModal = document.getElementById("bh-prompt-modal");
        if (bhPromptModal && bhPromptModal.style.display === "flex") {
            if (typeof closeBlackHolePromptModal === "function") closeBlackHolePromptModal();
            else bhPromptModal.style.display = "none";
            return;
        }

        // [V1.6.0] 블랙홀 포털 및 일정관리 보내기 모달 닫기
        const bhLayer = document.getElementById("zen-blackhole-portal-layer");
        if (bhLayer && bhLayer.style.display !== "none" && bhLayer.style.display !== "") {
            if (typeof window.closeBlackHolePortal === "function") window.closeBlackHolePortal();
            else bhLayer.style.display = "none";
            return;
        }

        const stsModal = document.getElementById("send-to-schedule-modal");
        if (stsModal && stsModal.style.display === "flex") {
            if (typeof window.closeSendToScheduleModal === "function") window.closeSendToScheduleModal();
            else stsModal.style.display = "none";
            return;
        }

        // [0순위] 환경설정 모달 닫기
        const settingsModal = document.getElementById("settings-modal");
        if (settingsModal && settingsModal.style.display === "flex") {
            closeSettingsModal();
            return;
        }

        // [0.5순위] 에디터 툴팁, 모바일 색상표/서식 팝업, 마크다운 안내 모달, PDF 모달 및 일반 노트 메뉴 닫기
        const zenOverlayEl = document.getElementById("zen-mobile-overlay");
        if (zenOverlayEl && zenOverlayEl.style.display !== "none" && zenOverlayEl.style.display !== "") {
            if (typeof window.closeZenPopup === "function") window.closeZenPopup();
            else zenOverlayEl.style.display = "none";
            return;
        }

        const mdModal = document.getElementById("markdown-help-modal");
        if (mdModal && mdModal.style.display === "flex") {
            closeMarkdownHelpModal();
            return;
        }

        const tableToolbarMenu = document.getElementById("zen-table-toolbar-menu");
        const alignToolbarMenu = document.getElementById("zen-align-toolbar-menu");
        const listToolbarMenu = document.getElementById("zen-list-toolbar-menu");
        if ((tableToolbarMenu && tableToolbarMenu.style.display === "block") ||
            (alignToolbarMenu && alignToolbarMenu.style.display === "block") ||
            (listToolbarMenu && listToolbarMenu.style.display === "block")) {
            closeAllToolbarMenus();
            return;
        }

        const linkInsertModal = document.getElementById("link-insert-modal");
        if (linkInsertModal && linkInsertModal.style.display === "flex") {
            closeLinkInsertModal();
            return;
        }

        const videoInsertModal = document.getElementById("video-insert-modal");
        if (videoInsertModal && videoInsertModal.style.display === "flex") {
            closeVideoInsertModal();
            return;
        }

    const fmNamePromptModal = document.getElementById("fm-name-prompt-modal");
        if (fmNamePromptModal && fmNamePromptModal.style.display === "flex") {
            if (typeof closeFmTextInputModal === "function") closeFmTextInputModal(null, false);
            return;
        }

        const specModal = document.getElementById("special-char-modal");
        if (specModal && (specModal.style.display === "flex" || specModal.classList.contains("is-open"))) {
            closeSpecialCharModal();
            return;
        }

        // 🎯 [V4.8.0] 외부 파일 드래그앤드롭 선택 모달 닫기
        const dropModal = document.getElementById("file-drop-action-modal");
        if (dropModal && dropModal.style.display === "flex") {
            if (typeof closeFileDropActionModal === "function") closeFileDropActionModal();
            else dropModal.style.display = "none";
            return;
        }

        const pdfModal = document.getElementById("pdf-import-modal");
        if (pdfModal && pdfModal.style.display === "flex") {
            const cancelBtn = document.getElementById("pdf-modal-cancel-btn");
            if (cancelBtn) cancelBtn.click();
            return;
        }

        const tooltip = document.querySelector(".ql-tooltip");
        if (tooltip && !tooltip.classList.contains("ql-hidden")) {
            tooltip.classList.add("ql-hidden");
            removeLinkSelectionHighlight();
            return;
        }
        const openMenus = document.querySelectorAll(
            ".memo-actions-wrap.is-menu-open",
        );
        if (openMenus.length > 0) {
            closeAllMemoMenus();
            return;
        }

        // [1순위] 입력창(검색창, 비번창) 포커스 및 내용 초기화
        const activeId = document.activeElement ? document.activeElement.id : "";
        if (
            activeId.includes("search-input") ||
            activeId.includes("sec-password")
        ) {
            if (document.activeElement.value !== "") {
                document.activeElement.value = "";
                document.activeElement.dispatchEvent(new Event("input"));
                return; // 글자만 지우고 커서 유지 (창 안 닫힘)
            } else {
                document.activeElement.blur(); // 빈칸이면 커서 빼고 창 닫기로 직행
                if (activeId === "list-search-input" && typeof closeSidebarSearchBar === "function") {
                    closeSidebarSearchBar(true);
                }
                return;
            }
        }

        // [1.2순위] 좌측 사이드바 토글형 검색바 닫기
        const sidebarSearchBarEl = document.getElementById("sidebar-search-bar");
        if (sidebarSearchBarEl && sidebarSearchBarEl.classList.contains("is-open")) {
            if (typeof closeSidebarSearchBar === "function") closeSidebarSearchBar(true);
            return;
        }

        // [1.5순위] 파일관리창 팝업 메뉴 및 좌측 삼선 노트 메뉴 수동 닫기 (히스토리를 남기지 않는 UI)
        const globalMenu = document.getElementById("fm-global-menu");
        const itemMenu = document.getElementById("fm-item-menu");
        const leftNoteMenu = document.getElementById("left-note-menu");
        if (
            (globalMenu && globalMenu.classList.contains("is-active")) ||
            (itemMenu && itemMenu.classList.contains("is-active")) ||
            (leftNoteMenu && leftNoteMenu.classList.contains("is-active"))
        ) {
            if (globalMenu) globalMenu.classList.remove("is-active");
            if (itemMenu) itemMenu.classList.remove("is-active");
            if (leftNoteMenu) leftNoteMenu.classList.remove("is-active");
            return;
        }

        // 🎯 [핵심] 화면에 열려있는 UI가 '히스토리 스택(뒤로가기 기록)'을 사용하는지 판별
        const fmPane = document.getElementById("file-manager-pane");
        const isFmOpen = fmPane && fmPane.style.display === "flex"; // 파일관리창이 열려있으면 모두 히스토리 지배를 받음
        const moveModalEl = document.getElementById("fm-move-modal");
        const secModalEl = document.getElementById("fm-security-modal");
        const isGlobalFmModalOpen =
            (moveModalEl && moveModalEl.style.display === "flex") ||
            (secModalEl && secModalEl.style.display === "flex");

        // 메인/휴지통 창 다중선택
        const inMainMulti = isMultiSelectMode || selectedMemos.size > 1;
        const inTrashMulti = isTrashMultiSelectMode || selectedTrashMemos.size > 1;

        // 모바일 전용 사이드 패널 열림 상태
        const isMobile = window.innerWidth <= 768;
        const isMobilePanelOpen =
            isMobile &&
            (document
                .getElementById("col-left")
                .classList.contains("is-mobile-open") ||
                !document.getElementById("col-right").classList.contains("is-closed") ||
                document.getElementById("trash-pane").classList.contains("is-open"));

        // 🎯 1. 히스토리를 쓰는 UI라면? ESC 키 = 물리적 뒤로가기 버튼 강제 실행! (통합 엔진 작동)
        if (
            isFmOpen ||
            isGlobalFmModalOpen ||
            (isMobile && (inMainMulti || inTrashMulti || isMobilePanelOpen))
        ) {
            if (document.activeElement) document.activeElement.blur();
            history.back(); // 우리가 공들여 만든 popstate 엔진으로 처리를 토스합니다.
            return;
        }

        // 🎯 2. 히스토리를 쓰지 않는 PC 전용 UI들 수동 닫기
        if (!isMobile) {
            if (inMainMulti || inTrashMulti) {
                if (inMainMulti) {
                    isMultiSelectMode = false;
                    selectedMemos.clear();
                    if (currentMemoId) selectedMemos.add(currentMemoId);
                    loadMemoList(false);
                }
                if (inTrashMulti) {
                    isTrashMultiSelectMode = false;
                    selectedTrashMemos.clear();
                    loadTrashList();
                }
                if (document.activeElement) document.activeElement.blur();
                return;
            }
            const trashPane = document.getElementById("trash-pane");
            const rightPane = document.getElementById("col-right");

            if (trashPane.classList.contains("is-open")) {
                toggleTrashPane();
                return;
            } else if (!rightPane.classList.contains("is-closed")) {
                toggleRightPane();
                return;
            }
        }

        // 🎯 3. 에디터 서식 블록(인용구 등) 탈출
        if (escapeFormattingBlock()) {
            return;
        }
    }
});

/* ==========================================
           3. 모바일 환경: 뒤로가기(popstate) 통합 제어
           ========================================== */
window.addEventListener("popstate", (e) => {
    // 1. [1칸 전용 방어막] (기존에 있던 코드)
    if (typeof programmaticBackCount !== 'undefined' && programmaticBackCount > 0) {
        programmaticBackCount--;
        return;
    }
    // 2. 🚀 [다중 칸 전용 스위치 방어막 추가]
    if (typeof isProgrammaticBack !== 'undefined' && isProgrammaticBack) {
        isProgrammaticBack = false;
        return;
    }

    // [V1.2.0 / V1.4.0] 앱 화면 잠금 오버레이 표시 중 뒤로가기: 마스터 복구 모달만 닫고 잠금은 유지
    if (typeof isAppScreenLocked === "function" && isAppScreenLocked()) {
        const setupModal = document.getElementById("app-lock-setup-modal");
        if (setupModal && setupModal.style.display === "flex") {
            if (typeof closeAppLockSetupModal === "function") closeAppLockSetupModal(true);
            else setupModal.style.display = "none";
        }
        return;
    }

    // 🎯 [V4.9.0] 전체화면 이미지 돋보기 뷰어(Lightbox) 닫기
    const lbModal = document.getElementById("zen-image-lightbox");
    if (lbModal && lbModal.classList.contains("is-open")) {
        if (typeof closeZenImageLightbox === "function") closeZenImageLightbox(true);
        return;
    }

    // [V1.9.6] 코드블록 언어 선택 Zen 팝오버 닫기
    if (typeof window.closeZenCodeLanguagePopover === "function" && window.closeZenCodeLanguagePopover()) {
        history.pushState({ page: "main" }, "");
        return;
    }

    // [V1.3.0] 좌측 사이드바 컨텍스트 메뉴 닫기
    const sidebarCtxMenu = document.getElementById("sidebar-context-menu");
    if (sidebarCtxMenu && sidebarCtxMenu.style.display === "block") {
        if (typeof closeSidebarContextMenu === "function") closeSidebarContextMenu();
        else sidebarCtxMenu.style.display = "none";
        history.pushState({ page: "main" }, "");
        return;
    }

    // 🎯 [V4.9.0] 모바일에서 이미지 리사이저가 켜져 있을 때 뒤로가기 시 리사이저만 안전하게 닫기
    const imgResizer = document.getElementById("zen-image-resizer");
    if (imgResizer && imgResizer.style.display === "block") {
        if (typeof hideZenImageResizer === "function") hideZenImageResizer();
        history.pushState({ page: "main" }, "");
        return;
    }

    // 🎯 [0순위 최우선] 모바일 색상표/서식 팝업, 마크다운 안내 모달, PDF 모달, 에디터 툴팁 닫기
    const zenOverlayEl = document.getElementById("zen-mobile-overlay");
    if (zenOverlayEl && zenOverlayEl.style.display !== "none" && zenOverlayEl.style.display !== "") {
        if (typeof window.closeZenPopup === "function") window.closeZenPopup(true);
        else zenOverlayEl.style.display = "none";
        return;
    }

    const mdModal = document.getElementById("markdown-help-modal");
    if (mdModal && mdModal.style.display === "flex") {
        closeMarkdownHelpModal(true);
        return;
    }

    const linkInsertModal = document.getElementById("link-insert-modal");
    if (linkInsertModal && linkInsertModal.style.display === "flex") {
        closeLinkInsertModal(true);
        return;
    }

    const videoInsertModal = document.getElementById("video-insert-modal");
    if (videoInsertModal && videoInsertModal.style.display === "flex") {
        closeVideoInsertModal(true);
        return;
    }

    const zenDialogModal = document.getElementById("zen-dialog-modal");
    if (zenDialogModal && zenDialogModal.style.display === "flex") {
        if (typeof closeActiveZenDialog === "function") closeActiveZenDialog(true);
        return;
    }

    const bhPrivModal = document.getElementById("bh-privacy-settings-modal");
    if (bhPrivModal && bhPrivModal.style.display === "flex") {
        if (typeof closeBlackHolePrivacySettingsModal === "function") closeBlackHolePrivacySettingsModal(true);
        else bhPrivModal.style.display = "none";
        return;
    }

    const bhPromptModal = document.getElementById("bh-prompt-modal");
    if (bhPromptModal && bhPromptModal.style.display === "flex") {
        if (typeof closeBlackHolePromptModal === "function") closeBlackHolePromptModal(true);
        else bhPromptModal.style.display = "none";
        return;
    }

    const fmNamePromptModal = document.getElementById("fm-name-prompt-modal");
    if (fmNamePromptModal && fmNamePromptModal.style.display === "flex") {
        if (typeof closeFmTextInputModal === "function") closeFmTextInputModal(null, true);
        return;
    }

    // [V1.2.0] 비밀번호 입력 설정/변경/해제 모달 닫기
    const appLockSetupModal = document.getElementById("app-lock-setup-modal");
    if (appLockSetupModal && appLockSetupModal.style.display === "flex") {
        if (typeof closeAppLockSetupModal === "function") closeAppLockSetupModal(true);
        else appLockSetupModal.style.display = "none";
        return;
    }

    // [V1.6.0] 블랙홀 포털 및 일정관리 보내기 모달 뒤로가기 닫기
    const bhLayer = document.getElementById("zen-blackhole-portal-layer");
    if (bhLayer && bhLayer.style.display !== "none" && bhLayer.style.display !== "") {
        if (typeof window.closeBlackHolePortal === "function") window.closeBlackHolePortal(true);
        else bhLayer.style.display = "none";
        return;
    }

    const stsModal = document.getElementById("send-to-schedule-modal");
    if (stsModal && stsModal.style.display === "flex") {
        if (typeof window.closeSendToScheduleModal === "function") window.closeSendToScheduleModal(true);
        else stsModal.style.display = "none";
        return;
    }

    // 🎯 [V4.6.0] 환경설정 모달 닫기
    const settingsModal = document.getElementById("settings-modal");
    if (settingsModal && settingsModal.style.display === "flex") {
        if (typeof closeSettingsModal === "function") closeSettingsModal(true);
        else settingsModal.style.display = "none";
        return;
    }

    const specModal = document.getElementById("special-char-modal");
    if (specModal && (specModal.style.display === "flex" || specModal.classList.contains("is-open"))) {
        closeSpecialCharModal(true);
        return;
    }

    // 🎯 [V4.8.0] 외부 파일 드래그앤드롭 선택 모달 닫기
    const dropModal = document.getElementById("file-drop-action-modal");
    if (dropModal && dropModal.style.display === "flex") {
        if (typeof closeFileDropActionModal === "function") closeFileDropActionModal();
        else dropModal.style.display = "none";
        return;
    }

    const pdfModal = document.getElementById("pdf-import-modal");
    if (pdfModal && pdfModal.style.display === "flex") {
        const cancelBtn = document.getElementById("pdf-modal-cancel-btn");
        if (cancelBtn) cancelBtn.click();
        return;
    }

    const tooltip = document.querySelector(".ql-tooltip");
    if (tooltip && !tooltip.classList.contains("ql-hidden")) {
        tooltip.classList.add("ql-hidden");
        removeLinkSelectionHighlight();
        return;
    }

    // 🎯 [V4.2.2] 메인 편집창/FM 공통 최상단 모달(이동 모달, 보안 비번 모달) 및 좌측 삼선 메뉴 최우선 닫기
    const globalMoveModal = document.getElementById("fm-move-modal");
    const globalSecurityModal = document.getElementById("fm-security-modal");
    const leftNoteMenu = document.getElementById("left-note-menu");
    if (leftNoteMenu && leftNoteMenu.classList.contains("is-active")) {
        leftNoteMenu.classList.remove("is-active");
    }
    if (
        (globalMoveModal && globalMoveModal.style.display === "flex") ||
        (globalSecurityModal && globalSecurityModal.style.display === "flex")
    ) {
        if (globalMoveModal && globalMoveModal.style.display === "flex") closeMoveModal(true);
        if (globalSecurityModal && globalSecurityModal.style.display === "flex") closeSecurityModal(true);
        return;
    }

    const fmPane = document.getElementById("file-manager-pane");
    if (fmPane && fmPane.style.display === "flex") {
        const searchInput = document.getElementById("fm-search-input");
        const isSearching = searchInput && searchInput.value !== "";

        // 🎯 2. 순서 교정 1순위: 화면 최상단 팝업/메뉴부터 닫기
        const globalMenu = document.getElementById("fm-global-menu");
        const itemMenu = document.getElementById("fm-item-menu");

        const isMenuOpen =
            (globalMenu && globalMenu.classList.contains("is-active")) ||
            (itemMenu && itemMenu.classList.contains("is-active"));

        if (isMenuOpen) {
            if (globalMenu) globalMenu.classList.remove("is-active");
            if (itemMenu) itemMenu.classList.remove("is-active");
            return; // 팝업만 닫고 멈춤
        }

        // 🎯 3. 순서 교정 2순위: 팝업이 닫혀있다면 다중 선택 바 닫기
        if (isFmMultiSelectMode) {
            cancelFmMultiSelect(true);
            return;
        }

        // 4. 검색 중일 때 뒤로가기
        if (isSearching) {
            if (typeof clearFmSearch === "function") clearFmSearch();
            history.pushState({ fmOpen: true, fmFolderId: currentFmFolderId, fmPath: fmPath }, "");
            return;
        }

        // 5. 전체 폴더관리 종료
        closeFileManager(true);
        return;
    }

    const trashPane = document.getElementById("trash-pane");
    const rightPane = document.getElementById("col-right");
    const leftPane = document.getElementById("col-left");
    const activeId = document.activeElement ? document.activeElement.id : "";

    // [1순위] 검색창 처리
    if (activeId.includes("search-input")) {
        if (document.activeElement.value !== "") {
            document.activeElement.value = "";
            document.activeElement.dispatchEvent(new Event("input"));
            return;
        } else {
            document.activeElement.blur();
        }
    }

    // [2순위] 메인/휴지통 다중 선택 모드 해제
    const inMainMulti = isMultiSelectMode || selectedMemos.size > 1;
    const inTrashMulti = isTrashMultiSelectMode || selectedTrashMemos.size > 1;

    if (inMainMulti || inTrashMulti) {
        if (inMainMulti) {
            isMultiSelectMode = false;
            selectedMemos.clear();
            if (currentMemoId) selectedMemos.add(currentMemoId);
            loadMemoList(false);
        }
        if (inTrashMulti) {
            isTrashMultiSelectMode = false;
            selectedTrashMemos.clear();
            loadTrashList();
        }
        if (document.activeElement) document.activeElement.blur();
        return;
    }

    // [3순위] 패널 닫기 (휴지통 -> 우측/좌측)
    if (trashPane.classList.contains("is-open")) {
        trashPane.classList.remove("is-open");
        if (rightPane.classList.contains("is-closed")) {
            const mobOv = document.getElementById("mobile-overlay");
            if (mobOv) mobOv.classList.remove("is-active");
        }
        return;
    }
    if (
        !rightPane.classList.contains("is-closed") ||
        leftPane.classList.contains("is-mobile-open")
    ) {
        closeAllPanelsMobile();
        return;
    }

    // [4순위] 서식 블록 탈출
    if (escapeFormattingBlock()) {
        return;
    }

    // [5순위] 앱 종료 방어
    if (window.innerWidth <= 768) {
        const now = Date.now();
        if (now - backPressTimer < 2000) {
            if (typeof purgeEmptyMemos === "function") purgeEmptyMemos();
            if (typeof executeSave === "function") executeSave();
            history.back();
        } else {
            backPressTimer = now;
            if (document.activeElement) document.activeElement.blur();
            const isOnline = typeof window.isZenOnline === "function" && window.isZenOnline();
            const syncStatusMsg = isOnline
                ? "(클라우드 동기화 완료됨)"
                : "(오프라인: 재연결 시 자동 동기화)";

            showToast(
                `뒤로가기 버튼을 한 번 더 누르면 종료됩니다.\n${syncStatusMsg}`,
            );
            history.pushState({ page: "main" }, "");
        }
    }
});

if (window.visualViewport) {
    const toolbar = document.querySelector(".ql-toolbar.ql-snow");
    let isDocked = false;

    // 🎯 [추가] 프레임 동기화 타이머 (울렁거림 방지용)
    let viewportHandler = null;

    const updateToolbarPosition = () => {
        // 🎯 애니메이션 프레임 동기화: 브라우저 주사율(60Hz/120Hz)에 맞춰 부드럽게 렌더링
        if (viewportHandler) cancelAnimationFrame(viewportHandler);
        viewportHandler = requestAnimationFrame(() => {
            if (window.innerWidth > 768 || !toolbar) {
                if (isDocked) {
                    toolbar.style.cssText = "";
                    isDocked = false;
                }
                return;
            }

            const isTyping =
                quill.hasFocus() ||
                document.activeElement === document.getElementById("memo-title-input");
            const isKeyboardUp =
                isTyping && window.visualViewport.height < window.screen.height * 0.75;

            if (isKeyboardUp) {
                // 🚀 [틈새 방어 마법] 계산된 위치에 '+ 2'를 더해 키보드 안쪽으로 2px 밀어 넣습니다.
                // (OS 가상 키보드가 웹 브라우저보다 무조건 위에 뜨기 때문에 깔끔하게 틈새만 밀봉됩니다!)
                const topPosition =
                    window.visualViewport.offsetTop +
                    window.visualViewport.height -
                    toolbar.offsetHeight +
                    2;

                toolbar.style.setProperty("position", "fixed", "important");
                toolbar.style.setProperty("top", `${topPosition}px`, "important");
                toolbar.style.setProperty("bottom", "auto", "important");
                toolbar.style.setProperty("z-index", "9999", "important");

                // 🚀 [울렁거림 방어 마법] GPU 하드웨어 가속 강제 가동 & 틈새 메꿈용 그림자
                toolbar.style.setProperty(
                    "box-shadow",
                    "0 4px 0 var(--bg)",
                    "important",
                ); // 밑단에 배경색 그림자를 덧대어 철통 방어
                toolbar.style.setProperty("transform", "translateZ(0)", "important"); // GPU 가동!
                toolbar.style.setProperty("transition", "none", "important");

                isDocked = true;
            } else {
                if (isDocked) {
                    toolbar.style.cssText = "";
                    isDocked = false;
                }
            }
        });
    };

    // 화면 줌, 텍스트 스크롤, 키보드 애니메이션 등 '시야'가 변하는 모든 순간을 1밀리초 단위로 감지
    window.visualViewport.addEventListener("resize", updateToolbarPosition);
    window.visualViewport.addEventListener("scroll", updateToolbarPosition);

    // 사용자가 글씨를 쓰려고 화면을 터치하는 순간 즉각 반응
    quill.root.addEventListener("focus", updateToolbarPosition);
    document
        .getElementById("memo-title-input")
        .addEventListener("focus", updateToolbarPosition);

    // 키보드가 닫히는 애니메이션 시간을 고려해 0.1초 뒤에 복귀(천장에 다시 붙임) 계산
    quill.root.addEventListener("blur", () =>
        setTimeout(updateToolbarPosition, 100),
    );
    document
        .getElementById("memo-title-input")
        .addEventListener("blur", () => {
            setTimeout(updateToolbarPosition, 100);
            const titleInput = document.getElementById("memo-title-input");
            if (titleInput) titleInput.scrollLeft = 0;
        });
}







// 🎯 [완벽본] 툴바 감옥 탈출! 모바일 전용 독립 팝업(Modal) 엔진 (데스크톱 전용 MY 노트 제외)
if (!window.ZEN_DESKTOP_ONLY) {
const zenOverlay = document.createElement('div');
zenOverlay.id = 'zen-mobile-overlay';
zenOverlay.innerHTML = '<div id="zen-mobile-popup"></div>';
document.body.appendChild(zenOverlay);

const zenPopup = zenOverlay.querySelector('#zen-mobile-popup');
let activeQuillPicker = null;
let activeMobileMenuState = null;

function blurMobileEditorForPopup() {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
    }
    if (window.quill && typeof quill.blur === 'function') {
        quill.blur();
    }
    setTimeout(() => {
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        if (window.quill && typeof quill.blur === 'function') {
            quill.blur();
        }
    }, 0);
}

function openZenMobileMenuPopup(menuType, sourceMenuEl, savedRange, onSelect) {
    if (!sourceMenuEl) return;
    const wasOpen = zenOverlay.style.display === 'block';
    if (activeQuillPicker) {
        activeQuillPicker.classList.remove('ql-expanded');
        activeQuillPicker = null;
    }

    const clonedRange = savedRange ? { index: savedRange.index, length: savedRange.length } : null;
    if (clonedRange && clonedRange.length > 0) {
        activeMenuSelection = { index: clonedRange.index, length: clonedRange.length };
    } else {
        activeMenuSelection = null;
    }

    blurMobileEditorForPopup();

    activeMobileMenuState = {
        type: menuType,
        savedRange: clonedRange,
        onSelect: onSelect
    };
    zenPopup.innerHTML = sourceMenuEl.innerHTML;
    zenPopup.className = `zen-mobile-toolbar-menu is-${menuType}`;
    zenOverlay.style.display = 'block';
    if (!wasOpen) {
        history.pushState({ modal: 'zen-picker' }, '');
    }
}
window.openZenMobileMenuPopup = openZenMobileMenuPopup;

// 1. 툴바 버튼을 누를 때 (색상 · 배경색 · 제목 크기 Picker)
document.querySelector('.ql-toolbar').addEventListener('click', (e) => {
    // PC 화면에서는 작동하지 않음 (기존 드롭다운 유지)
    if (window.innerWidth > 768) return;

    const label = e.target.closest('.ql-picker-label');
    if (!label) return;

    const picker = label.closest('.ql-picker');

    setTimeout(() => {
        // Quill이 툴바 안에 팝업을 열면 (CSS로 화면엔 안 보이게 숨겨둠)
        if (picker.classList.contains('ql-expanded')) {
            // 🎯 팝업이 열리기 전 현재 선택 영역을 백업!
            const curSel = quill.getSelection() || (typeof lastValidTextSelection !== 'undefined' ? lastValidTextSelection : null);
            if (curSel && curSel.length > 0) {
                activeMenuSelection = { index: curSel.index, length: curSel.length };
            }

            // 모바일 가상 키보드가 올라와 있다면 포커스 해제하여 내리기
            blurMobileEditorForPopup();

            activeMobileMenuState = null;
            activeQuillPicker = picker;
            const options = picker.querySelector('.ql-picker-options');

            // 내용물(색상표 등)을 복사해서 body에 띄운 자유로운 팝업창에 붙여넣기!
            zenPopup.innerHTML = options.innerHTML;

            // 색상인지, 정렬인지 모양을 맞추기 위해 클래스 이름 복사
            zenPopup.className = picker.className.replace('ql-picker', '').replace('ql-expanded', '').trim();

            zenOverlay.style.display = 'block'; // 팝업 짠!
            history.pushState({ modal: 'zen-picker' }, '');
        }
    }, 10);
});

// 2. 분리된 팝업 안에서 항목 선택 시 (표/정렬/목록 메뉴 및 색상/제목 피커 통합 처리)
zenPopup.addEventListener('click', (e) => {
    if (activeMobileMenuState) {
        const menuItem = e.target.closest('.table-menu-item');
        if (!menuItem) return;
        let actionVal = '';
        if (menuItem.hasAttribute('data-table-action')) {
            actionVal = menuItem.getAttribute('data-table-action') || '';
        } else if (menuItem.hasAttribute('data-align-action')) {
            actionVal = menuItem.getAttribute('data-align-action') || '';
        } else if (menuItem.hasAttribute('data-list-action')) {
            actionVal = menuItem.getAttribute('data-list-action') || '';
        }
        const state = activeMobileMenuState;
        activeMobileMenuState = null;
        activeMenuSelection = null;
        closeZenPopup(false);
        if (typeof state.onSelect === 'function') {
            state.onSelect(actionVal, state.savedRange);
        }
        return;
    }

    const item = e.target.closest('.ql-picker-item');
    if (!item || !activeQuillPicker) return;

    const value = item.getAttribute('data-value') || '';
    let formatType = '';

    // 내가 누른 팝업이 어떤 종류인지 파악
    // 🚀 [완벽 교정] 공통 클래스(ql-color-picker) 대신, Quill이 부여한 고유 기능 클래스로 정확히 분기!
    if (activeQuillPicker.classList.contains('ql-background')) formatType = 'background';
    else if (activeQuillPicker.classList.contains('ql-color')) formatType = 'color';
    else if (activeQuillPicker.classList.contains('ql-align')) formatType = 'align';
    else if (activeQuillPicker.classList.contains('ql-header')) formatType = 'header';

    // 🚀 원본 에디터에 원격으로 서식 적용 명령! (파란불 안 꺼짐)
    if (formatType) {
        if (activeMenuSelection && activeMenuSelection.length > 0) {
            quill.setSelection(activeMenuSelection.index, activeMenuSelection.length, Quill.sources.SILENT);
        }
        quill.format(formatType, value === 'selected' ? false : value, Quill.sources.USER);
    }

    closeZenPopup(false);
});

// 3. 팝업 뒷배경 빈 곳 누르면 닫기
zenOverlay.addEventListener('click', (e) => {
    if (e.target === zenOverlay) closeZenPopup(false);
});

// 팝업 닫기 함수
function closeZenPopup(fromPopstate = false) {
    if (zenOverlay.style.display === 'none') return;
    zenOverlay.style.display = 'none';
    activeMobileMenuState = null;
    if (activeQuillPicker) {
        activeQuillPicker.classList.remove('ql-expanded'); // 툴바 원본도 같이 닫아줌
        activeQuillPicker = null;
    }
    if (typeof closeAllToolbarMenus === 'function') {
        closeAllToolbarMenus();
    }
    if (!fromPopstate && window.innerWidth <= 768) {
        if (window.history.state && window.history.state.modal === 'zen-picker') {
            if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
            history.back();
        }
    }
    // 🎯 [핵심] 팝업이 닫힐 때 모바일에서도 블록 선택 영역을 완벽 복원!
    if (activeMenuSelection && activeMenuSelection.length > 0) {
        quill.setSelection(activeMenuSelection.index, activeMenuSelection.length, Quill.sources.USER);
        activeMenuSelection = null;
    }
}
window.closeZenPopup = closeZenPopup;
}

/* ==========================================
   🎯 코드블록 전용: 스마트 복사 버튼 로직
   ========================================== */
document.querySelector('.ql-editor').addEventListener('click', function (e) {
    // 1. 클릭된 곳이 코드블록 컨테이너 내부인지 확인
    const container = e.target.closest('.ql-code-block-container');
    if (!container) return;

    // 2. 클릭한 좌표 계산 (컨테이너의 왼쪽 상단 0,0 기준)
    const rect = container.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // 3. 우측 상단 가상요소(::after) 영역인지 판별 (터치하기 쉽도록 여유 공간 40x40px 할당)
    const isCopyArea = (clickX > rect.width - 40) && (clickY < 40);

    if (isCopyArea) {
        e.preventDefault();
        e.stopPropagation(); // 에디터 커서 이동 및 다른 이벤트 차단

        // 4. 컨테이너 안의 실제 코드(.ql-code-block) 텍스트만 추출
        const codeLines = container.querySelectorAll('.ql-code-block');
        const codeText = Array.from(codeLines).map(line => line.textContent).join('\n');

        // 5. 클립보드에 복사 및 시각적 피드백
        navigator.clipboard.writeText(codeText).then(() => {
            // CSS를 통해 우측 상단 아이콘을 '체크(Check)' 표시로 변경
            container.classList.add('is-copied');

            // 앱에 이미 내장된 토스트 알림 활용
            if (typeof showToast === 'function') {
                showToast("코드블록이 클립보드에 복사되었습니다.");
            }

            // 2초 뒤에 원래 '복사' 아이콘으로 원복
            setTimeout(() => {
                container.classList.remove('is-copied');
            }, 2000);
        }).catch(err => {
            console.error("복사 실패:", err);
            if (typeof showToast === 'function') showToast("복사에 실패했습니다.");
        });
        return;
    }

    // 6. [V1.2.2] 코드블록 내부 스마트 텍스트 체크박스(☐ / ☑) 클릭 토글
    if (e.target.closest('select.ql-ui') || e.shiftKey || e.ctrlKey || e.metaKey) return;
    const domSel = window.getSelection();
    if (domSel && !domSel.isCollapsed) return;

    const codeLineEl = e.target.closest('.ql-code-block');
    if (!codeLineEl) return;

    const rawLineText = codeLineEl.textContent || '';
    const cbMatch = rawLineText.match(/^([ \t]*)([\u2610\u2611])(?=\s|$)/);
    if (!cbMatch) return;

    let caretNode = null;
    let caretOffset = 0;
    if (typeof document.caretRangeFromPoint === 'function') {
        const cr = document.caretRangeFromPoint(e.clientX, e.clientY);
        if (cr) {
            caretNode = cr.startContainer;
            caretOffset = cr.startOffset;
        }
    } else if (typeof document.caretPositionFromPoint === 'function') {
        const cp = document.caretPositionFromPoint(e.clientX, e.clientY);
        if (cp) {
            caretNode = cp.offsetNode;
            caretOffset = cp.offset;
        }
    }
    if (!caretNode || !codeLineEl.contains(caretNode)) return;

    let charOffset = 0;
    try {
        const preRange = document.createRange();
        preRange.selectNodeContents(codeLineEl);
        preRange.setEnd(caretNode, caretOffset);
        charOffset = preRange.toString().length;
    } catch {
        return;
    }

    const checkboxRelIdx = cbMatch[1].length;
    if (charOffset < checkboxRelIdx || charOffset > checkboxRelIdx + 1) return;

    const blot = Quill.find(codeLineEl);
    if (!blot) return;

    e.preventDefault();
    const lineStart = quill.getIndex(blot);
    const absIdx = lineStart + checkboxRelIdx;
    const nextChar = cbMatch[2] === '\u2610' ? '\u2611' : '\u2610';

    const Delta = Quill.import('delta');
    const delta = new Delta();
    if (absIdx > 0) delta.retain(absIdx);
    delta.delete(1).insert(nextChar);
    quill.updateContents(delta, Quill.sources.USER);
    quill.setSelection(absIdx + 1, 0, Quill.sources.SILENT);
});

/* ============================================================================
   🎯 [V4.0.9] 코드블록 언어 선택 시 스크롤 튐 / 최상단 포커스 강탈 방지
   ============================================================================ */
document.querySelector('.ql-editor').addEventListener('change', function (e) {
    if (!e.target || !e.target.matches('.ql-code-block-container select.ql-ui')) return;

    // 1. 현재 에디터 및 컨테이너의 스크롤 위치 백업
    const editorEl = document.querySelector('.ql-editor');
    const containerEl = document.querySelector('#editor');
    const centerEl = document.querySelector('.col-center');
    const scrollEditor = editorEl ? editorEl.scrollTop : 0;
    const scrollContainer = containerEl ? containerEl.scrollTop : 0;
    const scrollCenter = centerEl ? centerEl.scrollTop : 0;
    const scrollWindow = window.scrollY || document.documentElement.scrollTop || 0;

    // 2. Quill 내부의 change 핸들러에서 실행하는 root.focus()에 의한 최상단 점프 및 키보드 팝업 차단
    const restoreScrollAndBlur = () => {
        if (quill && typeof quill.blur === 'function') quill.blur();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        if (editorEl) editorEl.scrollTop = scrollEditor;
        if (containerEl) containerEl.scrollTop = scrollContainer;
        if (centerEl) centerEl.scrollTop = scrollCenter;
        window.scrollTo(0, scrollWindow);
    };

    // 마이크로태스크 및 이벤트 루프 직후 복원
    restoreScrollAndBlur();
    setTimeout(restoreScrollAndBlur, 0);
    setTimeout(restoreScrollAndBlur, 50);
}, true);

// [V1.3.0] 코드블록 언어 선택 / 복사 버튼 부유 Zen 툴팁
window.getCodeBlockTooltipLabel = function (targetKind) {
    if (targetKind === 'lang') return '코드 언어 선택';
    if (targetKind === 'copy') return '코드 전체 복사';
    return '';
};

function initCodeBlockFloatingTooltips() {
    if (window.__zenCodeBlockTooltipsBound) return;
    window.__zenCodeBlockTooltipsBound = true;

    const editorEl = (typeof quill !== 'undefined' && quill && quill.root) ? quill.root : document.querySelector('.ql-editor');
    if (!editorEl || !document.body) return;

    let tooltipEl = document.getElementById('zen-codeblock-tooltip');
    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'zen-codeblock-tooltip';
        tooltipEl.className = 'zen-codeblock-tooltip';
        tooltipEl.setAttribute('role', 'tooltip');
        tooltipEl.setAttribute('aria-hidden', 'true');
        document.body.appendChild(tooltipEl);
    }

    let currentKey = '';

    function hideCodeBlockTooltip() {
        currentKey = '';
        tooltipEl.classList.remove('is-visible');
        tooltipEl.setAttribute('aria-hidden', 'true');
    }

    function showTooltipAtRect(text, anchorRect, key) {
        if (!text || !anchorRect) {
            hideCodeBlockTooltip();
            return;
        }
        if (currentKey !== key || tooltipEl.textContent !== text) {
            tooltipEl.textContent = text;
            currentKey = key;
        }
        tooltipEl.classList.add('is-visible');
        tooltipEl.setAttribute('aria-hidden', 'false');

        const tipW = tooltipEl.offsetWidth || 104;
        const tipH = tooltipEl.offsetHeight || 28;
        const maxLeft = Math.max(8, (window.innerWidth || 1024) - tipW - 8);
        const rawLeft = anchorRect.left + (anchorRect.width - tipW) / 2;
        const left = Math.max(8, Math.min(maxLeft, rawLeft));
        let top = anchorRect.top - tipH - 7;
        if (top < 8) {
            top = anchorRect.bottom + 7;
        }
        tooltipEl.style.left = `${Math.round(left)}px`;
        tooltipEl.style.top = `${Math.round(top)}px`;
    }

    editorEl.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const container = e.target && e.target.closest ? e.target.closest('.ql-code-block-container') : null;
        if (!container) {
            if (currentKey) hideCodeBlockTooltip();
            return;
        }

        const selectEl = e.target && e.target.closest ? e.target.closest('select.ql-ui') : null;
        if (selectEl) {
            if (selectEl.hasAttribute('title')) selectEl.removeAttribute('title');
            if (!selectEl.getAttribute('aria-label')) selectEl.setAttribute('aria-label', '코드 언어 선택');
            if (document.activeElement === selectEl) {
                hideCodeBlockTooltip();
                return;
            }
            const sRect = selectEl.getBoundingClientRect();
            showTooltipAtRect(window.getCodeBlockTooltipLabel('lang'), sRect, 'lang');
            return;
        }

        const rect = container.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        const isCopyArea = (clickX >= rect.width - 44) && (clickX <= rect.width) && (clickY >= 0) && (clickY <= 40);
        if (isCopyArea) {
            const copyAnchorRect = {
                left: rect.right - 40,
                right: rect.right - 14,
                top: rect.top + 8,
                bottom: rect.top + 32,
                width: 26,
                height: 24
            };
            showTooltipAtRect(window.getCodeBlockTooltipLabel('copy'), copyAnchorRect, 'copy');
            return;
        }

        if (currentKey) hideCodeBlockTooltip();
    });

    editorEl.addEventListener('mouseleave', hideCodeBlockTooltip);
    editorEl.addEventListener('pointerdown', hideCodeBlockTooltip, true);
    editorEl.addEventListener('focusin', (e) => {
        if (e.target && e.target.matches && e.target.matches('select.ql-ui')) {
            if (e.target.hasAttribute('title')) e.target.removeAttribute('title');
            if (!e.target.getAttribute('aria-label')) e.target.setAttribute('aria-label', '코드 언어 선택');
            hideCodeBlockTooltip();
        }
    });
    editorEl.addEventListener('scroll', hideCodeBlockTooltip, { passive: true });
    const centerEl = document.querySelector('.col-center');
    if (centerEl) centerEl.addEventListener('scroll', hideCodeBlockTooltip, { passive: true });
    window.addEventListener('scroll', hideCodeBlockTooltip, { passive: true });
    window.addEventListener('keydown', hideCodeBlockTooltip, { passive: true });
}

initCodeBlockFloatingTooltips();

// 🎯 [V1.9.6] 코드블록 언어 선택 Zen 검색형 팝오버
function initZenCodeLanguagePopover() {
    if (window.__zenCodeLangPopoverBound) return;
    window.__zenCodeLangPopoverBound = true;

    const editorEl = (typeof quill !== 'undefined' && quill && quill.root) ? quill.root : document.querySelector('.ql-editor');
    if (!editorEl || !document.body) return;

    let popoverEl = document.getElementById('zen-code-lang-popover');
    if (!popoverEl) {
        popoverEl = document.createElement('div');
        popoverEl.id = 'zen-code-lang-popover';
        popoverEl.className = 'zen-code-lang-popover';
        popoverEl.setAttribute('role', 'dialog');
        popoverEl.setAttribute('aria-label', '코드 언어 선택');
        popoverEl.style.display = 'none';
        popoverEl.innerHTML = `
            <div class="zen-clp-search-wrap">
                <i class="fa-solid fa-magnifying-glass zen-clp-search-icon" aria-hidden="true"></i>
                <input type="text" id="zen-code-lang-search" class="zen-clp-search-input" placeholder="언어 검색 (예: nginx, php, tomcat...)" autocomplete="off" spellcheck="false" />
            </div>
            <div id="zen-code-lang-list" class="zen-clp-list" role="listbox"></div>
        `;
        document.body.appendChild(popoverEl);
    }

    const searchInput = popoverEl.querySelector('#zen-code-lang-search');
    const listEl = popoverEl.querySelector('#zen-code-lang-list');
    let activeSelect = null;
    let focusedIndex = -1;
    let lastMousedownHandledAt = 0;

    function isOpen() {
        return popoverEl.style.display === 'flex';
    }

    function closePopover() {
        if (!isOpen()) return false;
        popoverEl.style.display = 'none';
        activeSelect = null;
        focusedIndex = -1;
        return true;
    }

    window.closeZenCodeLanguagePopover = closePopover;

    function selectLanguage(key) {
        if (!activeSelect) {
            closePopover();
            return;
        }
        const targetSelect = activeSelect;
        closePopover();
        if (targetSelect.value !== key) {
            targetSelect.value = key;
            targetSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }

    function updateFocusedItem(nextIdx) {
        const items = Array.from(listEl.querySelectorAll('.zen-clp-item'));
        if (items.length === 0) {
            focusedIndex = -1;
            return;
        }
        focusedIndex = ((nextIdx % items.length) + items.length) % items.length;
        items.forEach((btn, idx) => {
            btn.classList.toggle('is-focused', idx === focusedIndex);
        });
        items[focusedIndex].scrollIntoView({ block: 'nearest' });
    }

    function renderLanguageList(queryText) {
        const q = (queryText || '').trim().toLowerCase();
        const currentVal = activeSelect ? (activeSelect.value || 'plain') : 'plain';
        listEl.innerHTML = '';
        focusedIndex = -1;

        const filtered = ZEN_CODE_LANGUAGE_CATALOG.filter((item) => {
            if (!q) return true;
            return (
                item.label.toLowerCase().includes(q) ||
                item.key.toLowerCase().includes(q) ||
                (item.keywords && item.keywords.toLowerCase().includes(q)) ||
                item.category.toLowerCase().includes(q)
            );
        });

        if (filtered.length === 0) {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'zen-clp-empty';
            emptyEl.textContent = '일치하는 언어가 없습니다.';
            listEl.appendChild(emptyEl);
            return;
        }

        let lastCat = null;
        filtered.forEach((item) => {
            if (!q && item.category !== lastCat) {
                lastCat = item.category;
                const catEl = document.createElement('div');
                catEl.className = 'zen-clp-category';
                catEl.textContent = item.category;
                listEl.appendChild(catEl);
            }

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'zen-clp-item';
            btn.setAttribute('role', 'option');
            btn.dataset.lang = item.key;
            const isSelected = item.key === currentVal;
            if (isSelected) {
                btn.classList.add('is-selected');
                btn.setAttribute('aria-selected', 'true');
            }

            const labelSpan = document.createElement('span');
            labelSpan.className = 'zen-clp-item-label';
            labelSpan.textContent = item.label;
            btn.appendChild(labelSpan);

            const checkEl = document.createElement('i');
            checkEl.className = 'fa-solid fa-check zen-clp-check';
            checkEl.setAttribute('aria-hidden', 'true');
            btn.appendChild(checkEl);

            btn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                selectLanguage(item.key);
            });

            listEl.appendChild(btn);
        });

        if (q) {
            updateFocusedItem(0);
        } else {
            const selectedBtn = listEl.querySelector('.zen-clp-item.is-selected');
            if (selectedBtn) {
                requestAnimationFrame(() => {
                    selectedBtn.scrollIntoView({ block: 'center' });
                });
            }
        }
    }

    function positionPopover(anchorEl) {
        const anchorRect = anchorEl.getBoundingClientRect();
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        const margin = 8;

        popoverEl.style.display = 'flex';
        popoverEl.style.visibility = 'hidden';

        const popW = popoverEl.offsetWidth || 256;
        const popH = popoverEl.offsetHeight || 340;

        let left = anchorRect.left;
        if (left + popW > vw - margin) {
            left = vw - popW - margin;
        }
        left = Math.max(margin, left);

        let top = anchorRect.bottom + 6;
        if (top + popH > vh - margin && anchorRect.top - popH - 6 >= margin) {
            top = anchorRect.top - popH - 6;
        } else if (top + popH > vh - margin) {
            top = Math.max(margin, vh - popH - margin);
        }

        popoverEl.style.left = `${Math.round(left)}px`;
        popoverEl.style.top = `${Math.round(top)}px`;
        popoverEl.style.visibility = 'visible';
    }

    function openPopoverForSelect(selectEl) {
        if (!selectEl) return;
        if (isOpen() && activeSelect === selectEl) {
            closePopover();
            return;
        }
        const tip = document.getElementById('zen-codeblock-tooltip');
        if (tip) tip.classList.remove('is-visible');

        activeSelect = selectEl;
        searchInput.value = '';
        renderLanguageList('');
        positionPopover(selectEl);

        if (typeof window.dismissMobileKeyboardForModal === 'function') {
            window.dismissMobileKeyboardForModal();
        }
        if ((window.innerWidth || 1024) > 768) {
            requestAnimationFrame(() => {
                if (isOpen()) searchInput.focus({ preventScroll: true });
            });
        }
    }

    editorEl.addEventListener('mousedown', (e) => {
        const selectEl = e.target && e.target.closest ? e.target.closest('.ql-code-block-container select.ql-ui') : null;
        if (!selectEl) return;
        e.preventDefault();
        e.stopPropagation();
        lastMousedownHandledAt = Date.now();
        openPopoverForSelect(selectEl);
    }, true);

    editorEl.addEventListener('click', (e) => {
        const selectEl = e.target && e.target.closest ? e.target.closest('.ql-code-block-container select.ql-ui') : null;
        if (!selectEl) return;
        e.preventDefault();
        e.stopPropagation();
        if (Date.now() - lastMousedownHandledAt < 350) return;
        openPopoverForSelect(selectEl);
    }, true);

    editorEl.addEventListener('keydown', (e) => {
        const selectEl = e.target && e.target.closest ? e.target.closest('.ql-code-block-container select.ql-ui') : null;
        if (!selectEl) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            openPopoverForSelect(selectEl);
        }
    }, true);

    popoverEl.addEventListener('mousedown', (e) => e.stopPropagation());
    popoverEl.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });

    searchInput.addEventListener('input', () => {
        renderLanguageList(searchInput.value);
    });

    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            updateFocusedItem(focusedIndex + 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            updateFocusedItem(focusedIndex <= 0 ? listEl.querySelectorAll('.zen-clp-item').length - 1 : focusedIndex - 1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const items = listEl.querySelectorAll('.zen-clp-item');
            const target = (focusedIndex >= 0 && items[focusedIndex]) ? items[focusedIndex] : items[0];
            if (target && target.dataset.lang) {
                selectLanguage(target.dataset.lang);
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closePopover();
        }
    });

    document.addEventListener('mousedown', (e) => {
        if (!isOpen()) return;
        if (e.target.closest('#zen-code-lang-popover') || e.target.closest('.ql-code-block-container select.ql-ui')) return;
        closePopover();
    });

    document.addEventListener('touchstart', (e) => {
        if (!isOpen()) return;
        if (e.target.closest('#zen-code-lang-popover') || e.target.closest('.ql-code-block-container select.ql-ui')) return;
        closePopover();
    }, { passive: true });

    editorEl.addEventListener('scroll', closePopover, { passive: true });
    const centerEl = document.querySelector('.col-center');
    if (centerEl) centerEl.addEventListener('scroll', closePopover, { passive: true });
    window.addEventListener('resize', closePopover, { passive: true });
}

initZenCodeLanguagePopover();

// ============================================================================
// 🎯 [V3.3.1] 표 셀 내부 줄바꿈(Shift+Enter) 엔진 (방향키/탈출/삭제는 100% Quill 순정 보장)
// ============================================================================
quill.root.addEventListener("keydown", function (e) {
    // Shift + Enter 가 아니면 일절 가로채지 않음 -> Quill 순정 로직(상하 셀 이동, 표 탈출 등)이 100% 작동
    if (e.key !== "Enter" || !e.shiftKey) return;

    // 커서가 표의 셀(TD 또는 TH) 내부에 있는지 확인
    const selection = window.getSelection();
    let cell = null;
    if (selection && selection.rangeCount > 0) {
        const node = selection.anchorNode;
        cell = node?.nodeType === 1 ? node.closest("td, th") : node?.parentElement?.closest("td, th");
    }
    if (!cell) {
        const range = quill.getSelection() || quill.getSelection(true);
        if (range) {
            const [line] = quill.getLine(range.index);
            cell = line?.domNode?.closest("td, th");
        }
    }

    let inQuote = false;
    const curRange = quill.getSelection(true) || quill.getSelection();
    if (curRange) {
        const formats = quill.getFormat(curRange);
        inQuote = !!(formats.blockquote || formats['quote-item']);
    }

    if (!cell && !inQuote) return;

    // 🚀 Shift + Enter: 셀 또는 인용구 내부에 SoftBreak Blot (<br class="ql-softbreak">) 삽입
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    if (curRange) {
        quill.insertEmbed(curRange.index, "softbreak", true, Quill.sources.USER);
        quill.setSelection(curRange.index + 1, 0, Quill.sources.USER);
    }
}, true); // 👈 capture: true로 Quill의 'table enter'(표 탈출) 바인딩만 정확히 차단

// ============================================================================
// 🎯 [V3.3.1] 표 전용 세련된 우클릭 & 모바일 롱프레스 컨텍스트 메뉴 엔진
// ============================================================================
window.addEventListener("DOMContentLoaded", () => {
    const tableContextMenu = document.getElementById("table-context-menu");
    if (!tableContextMenu || !window.quill) return;

    // 🎯 팝업 메뉴 위치 보정 및 표시 통합 헬퍼
    function showTableContextMenu(cell, clientX, clientY) {
        // 커서가 이미 해당 셀 안에 있다면 현재 텍스트 위치를 유지하고,
        // 다른 곳에 있었다면 해당 셀의 맨 앞으로 포커스
        const curSel = quill.getSelection();
        let isInsideCell = false;
        if (curSel) {
            const [line] = quill.getLine(curSel.index);
            isInsideCell = (line?.domNode?.closest("td, th") === cell);
        }
        if (!isInsideCell) {
            const blot = Quill.find(cell);
            if (blot && typeof blot.offset === 'function') {
                quill.setSelection(blot.offset(quill.scroll), 0, Quill.sources.USER);
            }
        }

        // 2. 팝업 메뉴 위치 보정 (화면 경계선 방어)
        const menuWidth = 175;
        const menuHeight = 310;
        let x = clientX;
        let y = clientY;

        if (x + menuWidth > window.innerWidth) x = window.innerWidth - menuWidth - 10;
        if (y + menuHeight > window.innerHeight) y = window.innerHeight - menuHeight - 10;

        tableContextMenu.style.left = `${Math.max(10, x)}px`;
        tableContextMenu.style.top = `${Math.max(10, y)}px`;
        tableContextMenu.style.display = "block";
    }

    // 1. PC: 마우스 오른쪽 버튼(우클릭) 메뉴
    quill.root.addEventListener("contextmenu", (e) => {
        const cell = e.target.closest("td, th");
        if (!cell) {
            tableContextMenu.style.display = "none";
            return;
        }

        e.preventDefault();
        e.stopPropagation();
        showTableContextMenu(cell, e.clientX, e.clientY);
    });

    // 2. 모바일: 450ms 롱프레스(길게 누르기) 메뉴 지원
    let touchTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    quill.root.addEventListener("touchstart", (e) => {
        const cell = e.target.closest("td, th");
        if (!cell || e.touches.length > 1) return;

        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;

        touchTimer = setTimeout(() => {
            if (navigator.vibrate) navigator.vibrate(40); // 부드러운 햅틱 반응
            showTableContextMenu(cell, touchStartX, touchStartY);
        }, 450);
    }, { passive: true });

    quill.root.addEventListener("touchmove", (e) => {
        if (touchTimer && e.touches.length > 0) {
            const moveX = Math.abs(e.touches[0].clientX - touchStartX);
            const moveY = Math.abs(e.touches[0].clientY - touchStartY);
            // 손가락이 10px 이상 움직이면 스크롤로 간주하여 메뉴 취소
            if (moveX > 10 || moveY > 10) {
                clearTimeout(touchTimer);
                touchTimer = null;
            }
        }
    }, { passive: true });

    quill.root.addEventListener("touchend", () => {
        if (touchTimer) {
            clearTimeout(touchTimer);
            touchTimer = null;
        }
    }, { passive: true });

    // 화면 아무 곳이나 누르면 컨텍스트 메뉴 닫기
    document.addEventListener("click", (e) => {
        if (!e.target.closest("#table-context-menu")) {
            tableContextMenu.style.display = "none";
        }
    });

    // 컨텍스트 메뉴 항목 클릭 동작
    tableContextMenu.querySelectorAll(".table-menu-item").forEach((item) => {
        item.addEventListener("click", async () => {
            const action = item.dataset.action;
            tableContextMenu.style.display = "none";
            const tableModule = quill.getModule("table");
            if (!tableModule) return;

            quill.focus();

            switch (action) {
                case "insert-softbreak": {
                    const sel = quill.getSelection(true) || quill.getSelection();
                    if (sel) {
                        quill.insertEmbed(sel.index, "softbreak", true, Quill.sources.USER);
                        quill.setSelection(sel.index + 1, 0, Quill.sources.USER);
                    }
                    break;
                }
                case "insert-row-above":
                    tableModule.insertRowAbove();
                    break;
                case "insert-row-below":
                    tableInsertRowBelowSafe();
                    break;
                case "insert-col-left":
                    tableModule.insertColumnLeft();
                    break;
                case "insert-col-right":
                    tableInsertColumnRightSafe();
                    break;
                case "delete-row":
                    tableDeleteRowSafe();
                    break;
                case "delete-col":
                    tableDeleteColumnSafe();
                    break;
                case "delete-table":
                    if (await zenConfirm("현재 표를 전체 삭제하시겠습니까?", { title: "표 삭제", confirmText: "삭제", danger: true })) {
                        tableModule.deleteTable();
                    }
                    break;
            }
        });
    });

    // 🎯 [V4.3.3] 레거시 data-list="check" 클릭 시 정상 체크 토글 지원 및 자동 정규화
    quill.root.addEventListener('click', (e) => {
        const ui = e.target.closest('.ql-ui');
        const li = e.target.closest('li[data-list="check"]');
        if (li && (ui || e.target === li)) {
            li.setAttribute('data-list', 'checked');
            if (typeof triggerAutoSave === 'function') triggerAutoSave();
        }
    }, true);
});

// ============================================================================
// 🎯 [V4.3.8] 특수문자 및 이모티콘 입력 엔진 (Ctrl+F10 / 인용구 앞 툴바 버튼)
// ============================================================================
const SPECIAL_CHARS_1 = [
    '·', '•', '□', '■', '○', '●', '※',
    '▶', '▷', '▲', '▼', '◆', '◇', '★',
    '☆', '✓', '✔', '✕', '→', '←', '↑',
    '↓', '↔', '―', '~', '℃', '±', '◈',
    '▣', '◐', '◑', '☎', '☞', '㈜', '№'
];

const SPECIAL_CHARS_2 = [
    '①', '②', '③', '④', '⑤', '⑥', '⑦',
    '⑧', '⑨', '⑩', '⑴', '⑵', '⑶', '⑷',
    '⑸', '㈎', '㈏', '㈐', '㈑', '㈒', '㉠',
    '㉡', '㉢', '㉣', '㉤', '『', '』', '「',
    '」', '【', '】', '《', '》', '§', '¶'
];

// 알록달록 귀여운 이모티콘 35선 (7열 x 5행 대칭)
const SPECIAL_CHARS_3 = [
    '😀', '😊', '🥰', '😎', '🥳', '🤔', '👍',
    '👏', '🙌', '💪', '❤️', '🧡', '💛', '💚',
    '🐶', '🐱', '🐰', '🍀', '🌸', '⭐', '✨',
    '🎉', '🎁', '🎈', '☕', '🍰', '🍔', '🍕',
    '🔥', '💡', '📌', '🚀', '🎯', '⏰', '🏆'
];

let currentSpecTab = 1;
const MAX_RECENT_CHARS = 8;
let recentSpecialChars = [];
try {
    const stored = localStorage.getItem('mynotes_recent_special_chars') || localStorage.getItem('zennotes_recent_special_chars');
    if (stored) recentSpecialChars = JSON.parse(stored);
} catch (e) {
    recentSpecialChars = [];
}

let savedSpecialCharRange = null;

function renderSpecialCharRecent() {
    const listEl = document.getElementById('recentCharList');
    if (!listEl) return;
    if (!recentSpecialChars || recentSpecialChars.length === 0) {
        listEl.innerHTML = '<span style="color:var(--text-muted);font-size:11px;padding-left:4px;">최근 입력 없음</span>';
        return;
    }
    listEl.innerHTML = recentSpecialChars.map(ch => 
        `<button type="button" class="recent-char-chip" data-char="${ch}" title="${ch}">${ch}</button>`
    ).join('');

    listEl.querySelectorAll('.recent-char-chip').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            insertSpecialChar(btn.dataset.char);
        };
    });
}

function renderSpecialCharGrid() {
    const grid = document.getElementById('specialCharGrid');
    if (!grid) return;
    let list = SPECIAL_CHARS_1;
    if (currentSpecTab === 2) list = SPECIAL_CHARS_2;
    else if (currentSpecTab === 3) list = SPECIAL_CHARS_3;

    grid.innerHTML = list.map(ch => 
        `<button type="button" class="spec-btn" data-char="${ch}" title="${ch}">${ch}</button>`
    ).join('');

    grid.querySelectorAll('.spec-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            insertSpecialChar(btn.dataset.char);
        };
    });
}

function switchSpecTab(tabNum) {
    currentSpecTab = tabNum;
    const tab1 = document.getElementById('tabSpecialChar1');
    const tab2 = document.getElementById('tabSpecialChar2');
    const tab3 = document.getElementById('tabSpecialChar3');
    if (tab1) tab1.classList.toggle('active', tabNum === 1);
    if (tab2) tab2.classList.toggle('active', tabNum === 2);
    if (tab3) tab3.classList.toggle('active', tabNum === 3);
    renderSpecialCharGrid();
}

function insertSpecialChar(ch) {
    if (!ch || !quill) return;
    const isMobile = typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus();
    if (!isMobile) {
        quill.focus();
    }
    let index = 0;
    if (savedSpecialCharRange && typeof savedSpecialCharRange.index === 'number') {
        index = savedSpecialCharRange.index;
    } else {
        const curSel = getCurrentEditorSelectionFallback();
        index = curSel ? curSel.index : Math.max(0, quill.getLength() - 1);
    }

    quill.insertText(index, ch, Quill.sources.USER);
    savedSpecialCharRange = { index: index + ch.length, length: 0 };
    if (!isMobile) {
        quill.setSelection(savedSpecialCharRange.index, 0, Quill.sources.SILENT);
    }

    recentSpecialChars = [ch, ...recentSpecialChars.filter(c => c !== ch)];
    if (recentSpecialChars.length > MAX_RECENT_CHARS) {
        recentSpecialChars = recentSpecialChars.slice(0, MAX_RECENT_CHARS);
    }
    try {
        localStorage.setItem('mynotes_recent_special_chars', JSON.stringify(recentSpecialChars));
    } catch (e) {}
    renderSpecialCharRecent();

    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

function openSpecialCharModal() {
    const curSel = getCurrentEditorSelectionFallback();
    savedSpecialCharRange = curSel
        ? { index: curSel.index, length: curSel.length }
        : { index: Math.max(0, quill.getLength() - 1), length: 0 };
    if (typeof window.dismissMobileKeyboardForModal === 'function') {
        window.dismissMobileKeyboardForModal();
    }
    const modal = document.getElementById('special-char-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    modal.classList.add('is-open');
    if (window.innerWidth <= 768) {
        history.pushState({ modal: 'special-char' }, '');
    }
    switchSpecTab(currentSpecTab || 1);
    renderSpecialCharRecent();
}

function closeSpecialCharModal(fromPopstate = false) {
    const modal = document.getElementById('special-char-modal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('is-open');
        if (!fromPopstate && window.innerWidth <= 768 && window.history.state && window.history.state.modal === 'special-char') {
            if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
            history.back();
        }
    }
    if (quill && !(typeof window.isMobileNoAutoFocus === 'function' && window.isMobileNoAutoFocus())) {
        quill.focus();
        if (savedSpecialCharRange) {
            quill.setSelection(savedSpecialCharRange.index, 0);
        }
    }
}

window.openSpecialCharModal = openSpecialCharModal;
window.closeSpecialCharModal = closeSpecialCharModal;
window.switchSpecTab = switchSpecTab;
window.insertSpecialChar = insertSpecialChar;

// ============================================================================
// 🎯 [V4.4.3] 표(Table) 고도화 제어 엔진 (행/열 생성·삭제 무결성 및 커서 이탈 방어)
// ============================================================================
let lastActiveTableCellTd = null;

function updateLastActiveTableCell() {
    if (!quill) return;
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
        const node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
        if (node && quill.root.contains(node)) {
            const td = node.closest('td');
            lastActiveTableCellTd = td || null;
            return;
        }
    }
    const range = quill.getSelection();
    if (range) {
        try {
            const [line] = quill.getLine(range.index);
            const td = line?.domNode?.closest?.('td');
            lastActiveTableCellTd = td || null;
        } catch (e) {}
    }
}

document.addEventListener('selectionchange', updateLastActiveTableCell);
if (quill && quill.root) {
    quill.root.addEventListener('mousedown', () => setTimeout(updateLastActiveTableCell, 0));
    quill.root.addEventListener('keyup', updateLastActiveTableCell);
}

function isCursorInTable() {
    if (!quill) return false;
    const tableModule = quill.getModule('table');
    const range = quill.getSelection();
    if (tableModule && range) {
        try {
            const [table] = tableModule.getTable(range);
            if (table) return true;
        } catch (e) {}
    }
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
        const node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
        if (node && node.closest('table')) return true;
    }
    if (lastActiveTableCellTd && lastActiveTableCellTd.isConnected && quill.root.contains(lastActiveTableCellTd)) {
        return true;
    }
    return false;
}

function getValidTableContext() {
    if (!quill) return null;
    const tableModule = quill.getModule('table');
    if (!tableModule) return null;

    let range = quill.getSelection();
    if (!range) {
        const sel = window.getSelection();
        if (sel && sel.anchorNode) {
            const td = sel.anchorNode.nodeType === 1 ? sel.anchorNode.closest('td') : sel.anchorNode.parentElement?.closest('td');
            if (td) {
                const blot = Quill.find(td);
                if (blot) {
                    const idx = blot.offset(quill.scroll);
                    range = { index: idx, length: 0 };
                    quill.setSelection(idx, 0, Quill.sources.SILENT);
                }
            }
        }
    }
    if (!range && lastActiveTableCellTd && lastActiveTableCellTd.isConnected) {
        const blot = Quill.find(lastActiveTableCellTd);
        if (blot) {
            const idx = blot.offset(quill.scroll);
            range = { index: idx, length: 0 };
            quill.setSelection(idx, 0, Quill.sources.SILENT);
        }
    }
    if (!range) {
        quill.focus();
        range = quill.getSelection();
    }
    if (!range) return null;

    try {
        const [table, row, cell] = tableModule.getTable(range);
        if (table && row && cell) {
            if (cell.domNode) lastActiveTableCellTd = cell.domNode;
            return { tableModule, table, row, cell, range };
        }
    } catch (e) {}
    return null;
}

function tableInsertRowBelowSafe() {
    const ctx = getValidTableContext();
    if (!ctx) return;
    const { table, row, cell } = ctx;
    const rows = table.rows();
    const rowIndex = rows.indexOf(row);
    const colIndex = Math.max(0, row.children.indexOf(cell));

    table.insertRow(rowIndex + 1);
    quill.update(Quill.sources.USER);

    try {
        const updatedRows = table.rows();
        const newRow = updatedRows[rowIndex + 1];
        if (newRow && newRow.children) {
            const targetCell = newRow.children.at(colIndex) || newRow.children.head;
            if (targetCell) {
                const targetOffset = targetCell.offset(quill.scroll);
                quill.setSelection(targetOffset, 0, Quill.sources.USER);
                quill.focus();
                if (targetCell.domNode) lastActiveTableCellTd = targetCell.domNode;
            }
        }
    } catch (e) {
        console.error("tableInsertRowBelowSafe selection error:", e);
    }
    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

function tableDeleteRowSafe() {
    const ctx = getValidTableContext();
    if (!ctx) return;
    const { tableModule, table, row, cell } = ctx;
    const rows = table.rows();

    // 🎯 [V4.4.4] 마지막 1행 1열 상태에서 행 삭제 시 표 전체 삭제
    const isOneByOne = (rows.length === 1 && row.children.length === 1);
    if (isOneByOne) {
        tableModule.deleteTable();
        lastActiveTableCellTd = null;
        quill.focus();
        if (typeof triggerAutoSave === 'function') triggerAutoSave();
        return;
    }
    if (rows.length <= 1) return; // 다열 표에서 1행만 남은 경우 방어

    const rowIndex = rows.indexOf(row);
    const colIndex = Math.max(0, row.children.indexOf(cell));
    const survivingRowIndex = Math.min(rowIndex, rows.length - 2);

    row.remove();
    quill.update(Quill.sources.USER);

    try {
        const survivingRows = table.rows();
        const targetRow = survivingRows[survivingRowIndex];
        if (targetRow && targetRow.children) {
            const targetCell = targetRow.children.at(colIndex) || targetRow.children.head;
            if (targetCell) {
                const targetOffset = targetCell.offset(quill.scroll);
                quill.setSelection(targetOffset, 0, Quill.sources.USER);
                quill.focus();
                if (targetCell.domNode) lastActiveTableCellTd = targetCell.domNode;
            }
        }
    } catch (e) {
        console.error("tableDeleteRowSafe selection error:", e);
    }
    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

function tableInsertColumnRightSafe() {
    const ctx = getValidTableContext();
    if (!ctx) return;
    const { table, row, cell } = ctx;
    const rows = table.rows();
    const rowIndex = Math.max(0, rows.indexOf(row));
    const colIndex = Math.max(0, row.children.indexOf(cell));

    table.insertColumn(colIndex + 1);
    quill.update(Quill.sources.USER);

    try {
        const updatedRows = table.rows();
        const curRow = updatedRows[rowIndex] || updatedRows[0];
        if (curRow && curRow.children) {
            const targetCell = curRow.children.at(colIndex + 1) || curRow.children.at(colIndex) || curRow.children.head;
            if (targetCell) {
                const targetOffset = targetCell.offset(quill.scroll);
                quill.setSelection(targetOffset, 0, Quill.sources.USER);
                quill.focus();
                if (targetCell.domNode) lastActiveTableCellTd = targetCell.domNode;
            }
        }
    } catch (e) {}
    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

function tableDeleteColumnSafe() {
    const ctx = getValidTableContext();
    if (!ctx) return;
    const { tableModule, table, row, cell } = ctx;
    const rows = table.rows();

    // 🎯 [V4.4.4] 마지막 1행 1열 상태에서 열 삭제 시 표 전체 삭제
    const isOneByOne = (rows.length === 1 && row.children.length === 1);
    if (isOneByOne) {
        tableModule.deleteTable();
        lastActiveTableCellTd = null;
        quill.focus();
        if (typeof triggerAutoSave === 'function') triggerAutoSave();
        return;
    }
    if (row.children.length <= 1) return; // 다행 표에서 1열만 남았을 때 방어

    const rowIndex = Math.max(0, rows.indexOf(row));
    const colIndex = Math.max(0, row.children.indexOf(cell));
    const beforeCols = row.children.length;
    const survivingColIndex = Math.min(colIndex, beforeCols - 2);

    table.deleteColumn(colIndex);
    quill.update(Quill.sources.USER);

    try {
        const survivingRows = table.rows();
        const curRow = survivingRows[rowIndex] || survivingRows[0];
        if (curRow && curRow.children) {
            const targetCell = curRow.children.at(survivingColIndex) || curRow.children.head;
            if (targetCell) {
                const targetOffset = targetCell.offset(quill.scroll);
                quill.setSelection(targetOffset, 0, Quill.sources.USER);
                quill.focus();
                if (targetCell.domNode) lastActiveTableCellTd = targetCell.domNode;
            }
        }
    } catch (e) {}
    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

function createDefaultTable() {
    const tableModule = quill.getModule('table');
    if (!tableModule) return;
    let range = quill.getSelection();
    if (!range) {
        quill.focus();
        range = quill.getSelection();
        if (!range) {
            const len = quill.getLength();
            const fallbackIdx = Math.max(0, len - 1);
            quill.setSelection(fallbackIdx, 0);
        }
    }
    tableModule.insertTable(3, 3);
    setTimeout(() => {
        quill.focus();
        updateLastActiveTableCell();
    }, 10);
    if (typeof triggerAutoSave === 'function') triggerAutoSave();
}

window.isCursorInTable = isCursorInTable;
window.getValidTableContext = getValidTableContext;
window.tableInsertRowBelowSafe = tableInsertRowBelowSafe;
window.tableDeleteRowSafe = tableDeleteRowSafe;
window.tableInsertColumnRightSafe = tableInsertColumnRightSafe;
window.tableDeleteColumnSafe = tableDeleteColumnSafe;
window.createDefaultTable = createDefaultTable;

// ============================================================================
// 🎯 [V4.4.3] 전역 단축키 핸들러
// - 표 생성: Ctrl + Alt + T
// - 표 행/열 편집 (Alt + 방향키 및 Ctrl + Alt + 방향키 복수 지원, 토스트 0, 커서 보존):
//   (Ctrl+)Alt + ArrowDown (↓) -> 아래에 행 추가 (새 행으로 커서 이동)
//   (Ctrl+)Alt + ArrowUp   (↑) -> 현재 행 삭제 (생존 행으로 커서 안전 피신)
//   (Ctrl+)Alt + ArrowRight(→) -> 오른쪽에 열 추가
//   (Ctrl+)Alt + ArrowLeft (←) -> 현재 열 삭제
// - 특수문자/이모티콘: Ctrl + F10
// ============================================================================
window.addEventListener('keydown', function (e) {
    if (typeof isAppScreenLocked === 'function' && isAppScreenLocked()) return;
    const specModal = document.getElementById('special-char-modal');
    const isSpecOpen = specModal && (specModal.style.display === 'flex' || specModal.classList.contains('is-open'));

    // [1] 특수문자 모달이 열려 있을 때
    if (isSpecOpen) {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeSpecialCharModal();
            return;
        }
        if (e.altKey && (e.key === '1' || e.key === '2' || e.key === '3')) {
            e.preventDefault();
            switchSpecTab(parseInt(e.key, 10));
            return;
        }
    }

    // [2] 특수문자 및 이모티콘 팔레트: Ctrl + F10
    if ((e.ctrlKey || e.metaKey) && (e.key === 'F10' || e.keyCode === 121)) {
        e.preventDefault();
        openSpecialCharModal();
        return;
    }

    // [3] 기본 표(3×3) 생성: Ctrl + Alt + T (토스트 없음)
    if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 't' || e.key === 'T' || e.code === 'KeyT')) {
        e.preventDefault();
        createDefaultTable();
        return;
    }

    // [4] 표 전용 행/열 즉시 편집: Alt + 방향키 및 Ctrl + Alt + 방향키 복수 지원 (표 안에서만 발동, 토스트 없음)
    if (e.altKey && !e.shiftKey) {
        const isDown  = e.key === 'ArrowDown'  || e.key === 'Down'  || e.code === 'ArrowDown'  || e.code === 'Numpad2' || e.keyCode === 40;
        const isUp    = e.key === 'ArrowUp'    || e.key === 'Up'    || e.code === 'ArrowUp'    || e.code === 'Numpad8' || e.keyCode === 38;
        const isRight = e.key === 'ArrowRight' || e.key === 'Right' || e.code === 'ArrowRight' || e.code === 'Numpad6' || e.keyCode === 39;
        const isLeft  = e.key === 'ArrowLeft'  || e.key === 'Left'  || e.code === 'ArrowLeft'  || e.code === 'Numpad4' || e.keyCode === 37;

        if (isDown || isUp || isRight || isLeft) {
            if (isCursorInTable()) {
                e.preventDefault();
                e.stopPropagation();
                if (isDown) tableInsertRowBelowSafe();
                else if (isUp) tableDeleteRowSafe();
                else if (isRight) tableInsertColumnRightSafe();
                else if (isLeft) tableDeleteColumnSafe();
                return;
            }
        }
    }
}, true);

// ============================================================================
// 🎯 [V4.9.0] Zen 스타일 이미지 & PDF 조각 크기 조절(Resizer) + 전체화면 돋보기 뷰어(Lightbox)
// ============================================================================
(function initZenImageResizerAndLightbox() {
    let activeResizingImg = null;
    const selectedImages = new Set();
    let isDraggingResize = false;
    let dragDir = 'se';
    let dragStartX = 0;
    let dragStartWidth = 0;
    let dragEditorMaxWidth = 0;
    let dragCurrentPct = 100;
    let rafId = null;

    // 1. 리사이저 오버레이 DOM 생성 (body 직속 부착 -> 에디터 본문 HTML 오염 0%)
    const resizerEl = document.createElement('div');
    resizerEl.id = 'zen-image-resizer';
    resizerEl.innerHTML = `
        <div class="zen-img-toolbar" id="zen-img-toolbar">
            <button type="button" class="zen-img-tb-btn" data-size="25%" title="너비 25%">25%</button>
            <button type="button" class="zen-img-tb-btn" data-size="50%" title="너비 50%">50%</button>
            <button type="button" class="zen-img-tb-btn" data-size="75%" title="너비 75%">75%</button>
            <button type="button" class="zen-img-tb-btn" data-size="100%" title="최대 너비 (100%)">100%</button>
            <div class="zen-img-tb-divider"></div>
            <button type="button" class="zen-img-tb-btn" data-action="copy" title="이미지 복사 (Ctrl+C)">
                <i class="fa-regular fa-copy"></i>
                <span>Copy</span>
            </button>
            <button type="button" class="zen-img-tb-btn" data-action="cut" title="이미지 잘라내기 (Ctrl+X)">
                <i class="fa-solid fa-scissors"></i>
                <span>Cut</span>
            </button>
            <div class="zen-img-tb-divider"></div>
            <button type="button" class="zen-img-tb-btn" data-action="zoom" title="원본 크게 확대 보기 (더블클릭)">
                <i class="fa-solid fa-magnifying-glass-plus"></i>
                <span>확대</span>
            </button>
            <button type="button" class="zen-img-tb-btn danger" data-action="delete" title="이미지 삭제 (Delete / Backspace)">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        </div>
        <div class="zen-resize-badge" id="zen-resize-badge">100%</div>
        <div class="zen-resize-handle nw" data-dir="nw"></div>
        <div class="zen-resize-handle ne" data-dir="ne"></div>
        <div class="zen-resize-handle sw" data-dir="sw"></div>
        <div class="zen-resize-handle se" data-dir="se"></div>
    `;
    document.body.appendChild(resizerEl);

    const toolbarEl = resizerEl.querySelector('#zen-img-toolbar');
    const badgeEl = resizerEl.querySelector('#zen-resize-badge');

    // 2. 전체화면 돋보기 뷰어 (Lightbox) DOM 생성
    const lightboxEl = document.createElement('div');
    lightboxEl.id = 'zen-image-lightbox';
    lightboxEl.innerHTML = `
        <button type="button" class="zen-lightbox-top-close" id="zen-lb-top-close" title="닫기 (ESC)">
            <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="zen-lightbox-stage" id="zen-lightbox-stage">
            <img id="zen-lightbox-img" src="" alt="확대 이미지" draggable="false" />
        </div>
        <div class="zen-lightbox-controls" onclick="event.stopPropagation()">
            <button type="button" class="zen-lb-btn" id="zen-lb-zoom-out" title="축소 (-)">
                <i class="fa-solid fa-minus"></i>
            </button>
            <button type="button" class="zen-lb-btn zen-lb-zoom-label" id="zen-lb-zoom-reset" title="100% 원본 비율로 초기화">
                100%
            </button>
            <button type="button" class="zen-lb-btn" id="zen-lb-zoom-in" title="확대 (+)">
                <i class="fa-solid fa-plus"></i>
            </button>
            <div class="zen-img-tb-divider"></div>
            <button type="button" class="zen-lb-btn" id="zen-lb-close-btn" title="닫기 (ESC)">
                <i class="fa-solid fa-xmark"></i>
                <span>닫기</span>
            </button>
        </div>
    `;
    document.body.appendChild(lightboxEl);

    const lbStage = lightboxEl.querySelector('#zen-lightbox-stage');
    const lbImg = lightboxEl.querySelector('#zen-lightbox-img');
    const lbZoomLabel = lightboxEl.querySelector('#zen-lb-zoom-reset');

    // 에디터 본문 가용 내부 폭(패딩 제외, 본문 CSS zoom 배율 완벽 반영) 계산 헬퍼
    function getEditorAvailableWidth() {
        if (!quill || !quill.root) return 600;
        const style = window.getComputedStyle(quill.root);
        const padLeft = parseFloat(style.paddingLeft) || 0;
        const padRight = parseFloat(style.paddingRight) || 0;
        const unzoomedAvail = Math.max(120, quill.root.clientWidth - padLeft - padRight);
        const rootRect = quill.root.getBoundingClientRect();
        const zoomFactor = (quill.root.offsetWidth > 0 && rootRect.width > 0)
            ? (rootRect.width / quill.root.offsetWidth)
            : 1;
        return Math.max(120, unzoomedAvail * zoomFactor);
    }

    // 현재 이미지의 폭 퍼센트 추정
    function getCurrentImgPercent(img) {
        if (!img) return 100;
        const dataSize = img.getAttribute('data-size');
        if (dataSize && dataSize.endsWith('%')) {
            const parsed = parseInt(dataSize, 10);
            if (!isNaN(parsed)) return parsed;
        }
        const inlineWidth = img.style && img.style.width;
        if (inlineWidth && inlineWidth.endsWith('%')) {
            const parsed = parseInt(inlineWidth, 10);
            if (!isNaN(parsed)) return parsed;
        }
        const availW = getEditorAvailableWidth();
        const rectW = img.getBoundingClientRect().width;
        if (availW > 0 && rectW > 0) {
            return Math.min(100, Math.max(10, Math.round((rectW / availW) * 100)));
        }
        return 100;
    }

    // 미니 툴바 버튼 활성 상태 갱신
    function updateToolbarActiveButtons(pct) {
        const sizeStr = `${pct}%`;
        toolbarEl.querySelectorAll('.zen-img-tb-btn[data-size]').forEach(btn => {
            if (btn.dataset.size === sizeStr) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // 다중 선택 이미지 시각 클래스 동기화 및 본문 순서 정렬 헬퍼
    function syncMultiSelectedClasses() {
        if (!quill || !quill.root) return;
        Array.from(selectedImages).forEach((img) => {
            if (!img || !img.isConnected || !quill.root.contains(img)) {
                selectedImages.delete(img);
            }
        });
        quill.root.querySelectorAll('img.zen-img-multi-selected').forEach((img) => {
            if (selectedImages.size < 2 || !selectedImages.has(img)) {
                img.classList.remove('zen-img-multi-selected');
                if (img.classList.length === 0) img.removeAttribute('class');
            }
        });
        if (selectedImages.size >= 2) {
            selectedImages.forEach((img) => {
                img.classList.add('zen-img-multi-selected');
            });
        }
    }

    function getSelectedImagesOrdered() {
        const imgs = [];
        if (quill && quill.root) {
            selectedImages.forEach((img) => {
                if (img && img.isConnected && quill.root.contains(img)) {
                    imgs.push(img);
                } else {
                    selectedImages.delete(img);
                }
            });
            if (imgs.length === 0 && activeResizingImg && activeResizingImg.isConnected && quill.root.contains(activeResizingImg)) {
                imgs.push(activeResizingImg);
            }
        }
        imgs.sort((a, b) => {
            try {
                const blotA = Quill.find(a);
                const blotB = Quill.find(b);
                if (blotA && blotB) {
                    return quill.getIndex(blotA) - quill.getIndex(blotB);
                }
            } catch (e) {}
            const pos = a.compareDocumentPosition(b);
            if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
            if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
            return 0;
        });
        return imgs;
    }

    function buildCleanImageHtml(img) {
        const clone = img.cloneNode(false);
        clone.classList.remove('zen-img-multi-selected');
        if (clone.classList.length === 0) {
            clone.removeAttribute('class');
        }
        return clone.outerHTML;
    }

    // [V1.9.6] 에디터 가시 영역 + 뷰포트 교집합 클리핑 좌표 계산 헬퍼
    function computeClippedResizerBox(imgRect, boundsRect, viewportW, viewportH) {
        const clipTop = Math.max(boundsRect.top, 0);
        const clipBottom = Math.min(boundsRect.bottom, viewportH);
        const clipLeft = Math.max(boundsRect.left, 0);
        const clipRight = Math.min(boundsRect.right, viewportW);

        const visTop = Math.max(imgRect.top, clipTop);
        const visBottom = Math.min(imgRect.bottom, clipBottom);
        const visLeft = Math.max(imgRect.left, clipLeft);
        const visRight = Math.min(imgRect.right, clipRight);

        const visWidth = visRight - visLeft;
        const visHeight = visBottom - visTop;
        const tol = 1.5;

        const clippedTop = imgRect.top < clipTop - tol;
        const clippedBottom = imgRect.bottom > clipBottom + tol;
        const clippedLeft = imgRect.left < clipLeft - tol;
        const clippedRight = imgRect.right > clipRight + tol;

        return {
            visible: imgRect.width > 0 && imgRect.height > 0 && visWidth >= 8 && visHeight >= 8,
            top: visTop,
            left: visLeft,
            width: visWidth,
            height: visHeight,
            clipTop,
            clipBottom,
            clipLeft,
            clipRight,
            clippedTop,
            clippedBottom,
            clippedLeft,
            clippedRight,
            isClipped: clippedTop || clippedBottom || clippedLeft || clippedRight,
            spaceAbove: visTop - clipTop,
            spaceBelow: clipBottom - visBottom
        };
    }
    window.__zenComputeClippedResizerBox = computeClippedResizerBox;

    // 리사이저 위치 및 에디터 가시 영역 클리핑 동기화
    function syncZenImageResizerPosition() {
        if (selectedImages.size > 1) {
            resizerEl.style.display = 'none';
            return;
        }
        if (!activeResizingImg || !activeResizingImg.isConnected || !quill.root.contains(activeResizingImg)) {
            hideZenImageResizer();
            return;
        }

        const fmPane = document.getElementById('file-manager-pane');
        if (fmPane && fmPane.style.display === 'flex') {
            hideZenImageResizer();
            return;
        }

        const imgRect = activeResizingImg.getBoundingClientRect();
        const editorContainer = document.querySelector('#editor') || quill.root;
        const boundsRect = editorContainer.getBoundingClientRect();
        const viewportW = window.innerWidth || document.documentElement.clientWidth || 1024;
        const viewportH = window.innerHeight || document.documentElement.clientHeight || 768;

        const box = computeClippedResizerBox(imgRect, boundsRect, viewportW, viewportH);

        // 이미지가 가시 영역 밖으로 완전히 벗어난 경우 숨김 (상단 제목·툴바·하단 밖 돌출 원천 차단)
        if (!box.visible) {
            resizerEl.style.visibility = 'hidden';
            resizerEl.style.opacity = '0';
            return;
        }

        resizerEl.style.visibility = 'visible';
        resizerEl.style.opacity = '1';
        resizerEl.style.top = `${box.top}px`;
        resizerEl.style.left = `${box.left}px`;
        resizerEl.style.width = `${box.width}px`;
        resizerEl.style.height = `${box.height}px`;

        resizerEl.classList.toggle('is-clipped', box.isClipped);
        resizerEl.classList.toggle('clipped-top', box.clippedTop);
        resizerEl.classList.toggle('clipped-bottom', box.clippedBottom);
        resizerEl.classList.toggle('clipped-left', box.clippedLeft);
        resizerEl.classList.toggle('clipped-right', box.clippedRight);

        // 미니 툴바 상/하단 스마트 배치 (상단 제목·서식 툴바·화면 밖 침범 원천 방지)
        toolbarEl.classList.remove('pos-bottom', 'pos-inside-top');
        if (!box.clippedTop && box.spaceAbove >= 50) {
            // 상단 바깥 여유가 충분할 때 기본 상단 배치
        } else if (!box.clippedBottom && box.spaceBelow >= 50) {
            toolbarEl.classList.add('pos-bottom');
        } else {
            toolbarEl.classList.add('pos-inside-top');
        }

        // 미니 툴바가 화면 및 에디터 좌우 밖으로 잘리지 않도록 X축 오프셋 자동 보정
        toolbarEl.style.left = '50%';
        toolbarEl.style.transform = 'translateX(-50%)';
        const tbRect = toolbarEl.getBoundingClientRect();
        const minSafeLeft = Math.max(8, box.clipLeft + 8);
        const maxSafeRight = Math.min(viewportW - 8, box.clipRight - 8);
        if (tbRect.width <= (maxSafeRight - minSafeLeft)) {
            if (tbRect.left < minSafeLeft) {
                const shiftRight = minSafeLeft - tbRect.left;
                toolbarEl.style.transform = `translateX(calc(-50% + ${shiftRight}px))`;
            } else if (tbRect.right > maxSafeRight) {
                const shiftLeft = tbRect.right - maxSafeRight;
                toolbarEl.style.transform = `translateX(calc(-50% - ${shiftLeft}px))`;
            }
        } else if (tbRect.left < 8) {
            const shiftRight = 8 - tbRect.left;
            toolbarEl.style.transform = `translateX(calc(-50% + ${shiftRight}px))`;
        } else if (tbRect.right > viewportW - 8) {
            const shiftLeft = tbRect.right - (viewportW - 8);
            toolbarEl.style.transform = `translateX(calc(-50% - ${shiftLeft}px))`;
        }
    }

    function requestSyncPosition() {
        if (!activeResizingImg || selectedImages.size > 1) return;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(syncZenImageResizerPosition);
    }

    // 이미지 선택 및 리사이저 표시
    function showZenImageResizer(img) {
        if (!img) return;
        selectedImages.clear();
        selectedImages.add(img);
        syncMultiSelectedClasses();

        activeResizingImg = img;
        resizerEl.style.display = 'block';

        // 모바일에서 이미지 터치 시 가상 키보드가 올라와 화면을 가리지 않도록 포커스 완화
        if (window.innerWidth <= 768) {
            if (quill && typeof quill.blur === 'function') quill.blur();
            if (document.activeElement && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur();
            }
        }

        const pct = getCurrentImgPercent(img);
        updateToolbarActiveButtons(pct);
        badgeEl.textContent = `${pct}%`;
        syncZenImageResizerPosition();
    }

    // 리사이저 숨기기 (단일/다중 이미지 선택 모두 해제)
    function hideZenImageResizer() {
        activeResizingImg = null;
        selectedImages.clear();
        syncMultiSelectedClasses();
        isDraggingResize = false;
        resizerEl.classList.remove('is-dragging');
        resizerEl.style.display = 'none';
    }

    window.showZenImageResizer = showZenImageResizer;
    window.hideZenImageResizer = hideZenImageResizer;
    window.syncZenImageResizerPosition = requestSyncPosition;

    // 이미지 크기(퍼센트) 확정 적용 (단일/다중 선택 지원, Quill Blot & DOM 동시 반영)
    function applyImageWidthPercent(imgOrPct, maybePct) {
        let pct = maybePct;
        let explicitImg = imgOrPct;
        if (typeof imgOrPct === 'number' && maybePct === undefined) {
            pct = imgOrPct;
            explicitImg = null;
        }
        if (typeof pct !== 'number' || isNaN(pct)) return;

        const clamped = Math.max(10, Math.min(100, Math.round(pct)));
        const styleVal = `width: ${clamped}%; height: auto;`;
        const sizeVal = `${clamped}%`;

        let targets = getSelectedImagesOrdered();
        if (explicitImg && (!targets.length || (targets.length === 1 && targets[0] !== explicitImg && selectedImages.size <= 1))) {
            targets = [explicitImg];
        }
        if (!targets.length) return;

        targets.forEach((targetImg) => {
            targetImg.setAttribute('style', styleVal);
            targetImg.setAttribute('data-size', sizeVal);
            targetImg.removeAttribute('width');
            targetImg.removeAttribute('height');

            try {
                const blot = Quill.find(targetImg);
                if (blot && typeof blot.format === 'function') {
                    blot.format('style', styleVal);
                    blot.format('data-size', sizeVal);
                    blot.format('width', false);
                    blot.format('height', false);
                }
            } catch (err) {
                console.warn('Image blot format sync:', err);
            }
        });

        if (targets.length === 1 && resizerEl.style.display === 'block') {
            updateToolbarActiveButtons(clamped);
            badgeEl.textContent = sizeVal;
            syncZenImageResizerPosition();
            setTimeout(syncZenImageResizerPosition, 20);
        }

        if (typeof triggerAutoSave === 'function') triggerAutoSave();
    }

    // 선택된 이미지 삭제 헬퍼 (단일/다중 선택 일괄 처리, Ctrl+Z 1회 복원)
    function deleteActiveImage() {
        const targets = getSelectedImagesOrdered();
        if (!targets.length) return;

        const items = targets.map((img) => {
            let idx = -1;
            try {
                const blot = Quill.find(img);
                if (blot) idx = quill.getIndex(blot);
            } catch (e) {}
            return { img, idx };
        });

        hideZenImageResizer();

        const validItems = items.filter(it => it.idx >= 0).sort((a, b) => b.idx - a.idx);
        const invalidItems = items.filter(it => it.idx < 0);

        if (validItems.length > 0) {
            const minIdx = validItems[validItems.length - 1].idx;
            try {
                if (quill.history && typeof quill.history.cutoff === 'function') {
                    quill.history.cutoff();
                }
                validItems.forEach(({ idx }) => {
                    quill.deleteText(idx, 1, Quill.sources.USER);
                });
                if (quill.history && typeof quill.history.cutoff === 'function') {
                    quill.history.cutoff();
                }
                quill.setSelection(Math.min(minIdx, Math.max(0, quill.getLength() - 1)), 0, Quill.sources.SILENT);
            } catch (e) {
                validItems.forEach(({ img }) => {
                    if (img && img.parentNode) img.remove();
                });
            }
        }
        invalidItems.forEach(({ img }) => {
            if (img && img.parentNode) img.remove();
        });

        if (typeof triggerAutoSave === 'function') triggerAutoSave();
    }

    // 🎯 [V4.9.10 / V1.1.4] 이미지/PDF 조각 클립보드 복사 함수 (단일 및 다중 선택 통합 처리)
    async function copyActiveImage(showToastMsg = true) {
        const targets = getSelectedImagesOrdered();
        if (!targets.length) return false;

        let copied = false;

        if (targets.length === 1) {
            const targetImg = targets[0];
            const src = targetImg.src;
            if (!src) return false;
            const cleanHtml = buildCleanImageHtml(targetImg);

            // 1. 표준 Clipboard API 시도 (Blob 복사)
            if (navigator.clipboard && window.isSecureContext !== false) {
                try {
                    let blob = null;
                    if (src.startsWith('data:image/') || src.startsWith('blob:')) {
                        const res = await fetch(src);
                        blob = await res.blob();
                    } else {
                        blob = await new Promise((resolve, reject) => {
                            const tempImg = new Image();
                            tempImg.crossOrigin = 'anonymous';
                            tempImg.onload = () => {
                                try {
                                    const cvs = document.createElement('canvas');
                                    cvs.width = tempImg.naturalWidth || tempImg.width || 300;
                                    cvs.height = tempImg.naturalHeight || tempImg.height || 150;
                                    const ctx = cvs.getContext('2d');
                                    ctx.drawImage(tempImg, 0, 0);
                                    cvs.toBlob((b) => b ? resolve(b) : reject(new Error('Canvas null')), 'image/png');
                                } catch (err) {
                                    reject(err);
                                }
                            };
                            tempImg.onerror = reject;
                            tempImg.src = src;
                        });
                    }

                    if (blob && typeof ClipboardItem !== 'undefined') {
                        const pngBlob = blob.type === 'image/png' ? blob : new Blob([await blob.arrayBuffer()], { type: 'image/png' });
                        const clipData = {
                            'image/png': pngBlob,
                            'text/html': new Blob([cleanHtml], { type: 'text/html' })
                        };
                        await navigator.clipboard.write([new ClipboardItem(clipData)]);
                        copied = true;
                    }
                } catch (clipErr) {
                    console.warn('ClipboardItem blob write failed, trying fallback:', clipErr);
                }
            }

            // 2. Fallback: 텍스트/HTML 복사 시도
            if (!copied) {
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(src);
                        copied = true;
                    }
                } catch (textErr) {
                    console.warn('writeText fallback failed:', textErr);
                }
            }

            // 3. Fallback: DOM Range + execCommand('copy')
            if (!copied) {
                try {
                    const range = document.createRange();
                    range.selectNode(targetImg);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                    copied = document.execCommand('copy');
                    sel.removeAllRanges();
                } catch (cmdErr) {
                    console.warn('execCommand copy fallback failed:', cmdErr);
                }
            }
        } else {
            // 다중 선택(2개 이상) 이미지 HTML 결합 복사
            const htmlPayload = targets.map(img => `<p>${buildCleanImageHtml(img)}</p>`).join('');

            if (navigator.clipboard && window.isSecureContext !== false && typeof ClipboardItem !== 'undefined') {
                try {
                    const clipData = {
                        'text/html': new Blob([htmlPayload], { type: 'text/html' }),
                        'text/plain': new Blob([''], { type: 'text/plain' })
                    };
                    await navigator.clipboard.write([new ClipboardItem(clipData)]);
                    copied = true;
                } catch (clipErr) {
                    console.warn('Multi-image ClipboardItem write failed, trying fallback:', clipErr);
                }
            }

            if (!copied) {
                const tempDiv = document.createElement('div');
                tempDiv.setAttribute('contenteditable', 'true');
                tempDiv.style.cssText = 'position:fixed;left:-99999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
                tempDiv.innerHTML = htmlPayload;
                document.body.appendChild(tempDiv);
                try {
                    const range = document.createRange();
                    range.selectNodeContents(tempDiv);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                    copied = document.execCommand('copy');
                    sel.removeAllRanges();
                } catch (cmdErr) {
                    console.warn('Multi-image execCommand copy fallback failed:', cmdErr);
                } finally {
                    tempDiv.remove();
                }
            }
        }

        if (showToastMsg) {
            if (copied) {
                if (typeof showToast === 'function') showToast("이미지가 복사되었습니다.");
            } else {
                if (typeof showToast === 'function') showToast("클립보드 복사에 실패했습니다.");
            }
        }
        return copied;
    }

    // 🎯 [V4.9.10] 이미지/PDF 조각 잘라내기 함수 (Ctrl+X 및 우클릭 잘라내기)
    async function cutActiveImage() {
        const targets = getSelectedImagesOrdered();
        if (!targets.length) return;
        const success = await copyActiveImage(false);
        if (!success) {
            if (typeof showToast === 'function') showToast("클립보드 복사에 실패하여 잘라내기를 취소했습니다.");
            return;
        }
        deleteActiveImage();
        if (typeof showToast === 'function') showToast("이미지를 잘라냈습니다.");
    }

    window.applyImageWidthPercent = applyImageWidthPercent;
    window.deleteActiveImage = deleteActiveImage;
    window.copyActiveImage = copyActiveImage;
    window.cutActiveImage = cutActiveImage;
    window.hasSelectedImages = () => Boolean(activeResizingImg || selectedImages.size > 0);
    window.hasMultiSelectedImages = () => selectedImages.size > 1;
    window.isImageSelected = (img) => Boolean(img && (selectedImages.has(img) || activeResizingImg === img));

    // 3. 미니 툴바 버튼 클릭 이벤트
    toolbarEl.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const btn = e.target.closest('.zen-img-tb-btn');
        if (!btn || !activeResizingImg) return;

        if (btn.dataset.size) {
            const pct = parseInt(btn.dataset.size, 10);
            if (!isNaN(pct)) {
                applyImageWidthPercent(activeResizingImg, pct);
            }
        } else if (btn.dataset.action === 'copy') {
            copyActiveImage(true);
        } else if (btn.dataset.action === 'cut') {
            cutActiveImage();
        } else if (btn.dataset.action === 'zoom') {
            openZenImageLightbox(activeResizingImg.src);
        } else if (btn.dataset.action === 'delete') {
            deleteActiveImage();
        }
    });

    ['mousedown', 'touchstart'].forEach(evt => {
        resizerEl.addEventListener(evt, (e) => {
            e.stopPropagation();
        }, { passive: false });
    });

    // 4. 모서리 4개 핸들 드래그 리사이징 (마우스 & 모바일 터치 통합 지원)
    function startResizeDrag(clientX, dir, e) {
        if (!activeResizingImg) return;
        if (e && e.cancelable) e.preventDefault();
        isDraggingResize = true;
        dragDir = dir || 'se';
        dragStartX = clientX;
        dragStartWidth = activeResizingImg.getBoundingClientRect().width;
        dragEditorMaxWidth = getEditorAvailableWidth();
        dragCurrentPct = getCurrentImgPercent(activeResizingImg);

        resizerEl.classList.add('is-dragging');
        badgeEl.textContent = `${dragCurrentPct}% · ${Math.round(dragStartWidth)}px`;
    }

    function moveResizeDrag(clientX) {
        if (!isDraggingResize || !activeResizingImg) return;
        const dx = clientX - dragStartX;
        const deltaW = (dragDir === 'nw' || dragDir === 'sw') ? -dx : dx;
        const minPx = Math.max(48, Math.round(dragEditorMaxWidth * 0.1));
        const newWidthPx = Math.max(minPx, Math.min(dragEditorMaxWidth, dragStartWidth + deltaW));

        let pct = Math.round((newWidthPx / dragEditorMaxWidth) * 100);
        pct = Math.max(10, Math.min(100, pct));

        // 25%, 50%, 75%, 100% 근처(±2%)에서 부드러운 마그네틱 스냅
        const snapTargets = [25, 50, 75, 100];
        for (const snap of snapTargets) {
            if (Math.abs(pct - snap) <= 2) {
                pct = snap;
                break;
            }
        }

        dragCurrentPct = pct;
        activeResizingImg.style.width = `${pct}%`;
        activeResizingImg.style.height = 'auto';
        activeResizingImg.setAttribute('data-size', `${pct}%`);

        const currentRenderedW = Math.round(activeResizingImg.getBoundingClientRect().width);
        badgeEl.textContent = `${pct}% · ${currentRenderedW}px`;
        updateToolbarActiveButtons(pct);
        syncZenImageResizerPosition();
    }

    function endResizeDrag() {
        if (!isDraggingResize) return;
        isDraggingResize = false;
        resizerEl.classList.remove('is-dragging');
        if (activeResizingImg) {
            applyImageWidthPercent(activeResizingImg, dragCurrentPct);
        }
    }

    resizerEl.querySelectorAll('.zen-resize-handle').forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
            startResizeDrag(e.clientX, handle.dataset.dir, e);
        });
        handle.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                startResizeDrag(e.touches[0].clientX, handle.dataset.dir, e);
            }
        }, { passive: false });
    });

    window.addEventListener('mousemove', (e) => {
        if (isDraggingResize) {
            e.preventDefault();
            moveResizeDrag(e.clientX);
        }
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
        if (isDraggingResize && e.touches.length === 1) {
            if (e.cancelable) e.preventDefault();
            moveResizeDrag(e.touches[0].clientX);
        }
    }, { passive: false });

    window.addEventListener('mouseup', endResizeDrag);
    window.addEventListener('touchend', endResizeDrag);

    // 5. 에디터 내 이미지 클릭 / Ctrl+좌클릭 다중 선택 / 터치 / 더블클릭 감지
    quill.root.addEventListener('mousedown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.button === 0) {
            const img = e.target.closest('img');
            if (img && quill.root.contains(img)) {
                e.preventDefault();
                e.stopPropagation();
            }
        }
    }, true);

    quill.root.addEventListener('click', (e) => {
        const img = e.target.closest('img');
        const isCtrl = e.ctrlKey || e.metaKey;

        // 드래그로 텍스트+이미지 범위가 선택된 상태의 일반 클릭은 범위 선택 보존
        if (!isCtrl) {
            const qSel = quill.getSelection();
            const domSel = window.getSelection();
            const hasDomRange = domSel && domSel.rangeCount > 0 && !domSel.isCollapsed && quill.root.contains(domSel.anchorNode);
            if ((qSel && qSel.length > 0) || hasDomRange) {
                return;
            }
        }

        if (img && quill.root.contains(img)) {
            e.stopPropagation();
            if (isCtrl) {
                e.preventDefault();
                const domSel = window.getSelection();
                if (domSel && !domSel.isCollapsed) {
                    domSel.removeAllRanges();
                }

                if (activeResizingImg && activeResizingImg.isConnected && quill.root.contains(activeResizingImg) && !selectedImages.has(activeResizingImg)) {
                    selectedImages.add(activeResizingImg);
                }

                if (selectedImages.has(img)) {
                    selectedImages.delete(img);
                } else {
                    selectedImages.add(img);
                }

                if (selectedImages.size === 0) {
                    hideZenImageResizer();
                } else if (selectedImages.size === 1) {
                    const remaining = Array.from(selectedImages)[0];
                    showZenImageResizer(remaining);
                } else {
                    activeResizingImg = img;
                    isDraggingResize = false;
                    resizerEl.classList.remove('is-dragging');
                    resizerEl.style.display = 'none';
                    syncMultiSelectedClasses();
                }
            } else {
                showZenImageResizer(img);
            }
        } else if (activeResizingImg || selectedImages.size > 0) {
            hideZenImageResizer();
        }
    });

    // PC에서 이미지 더블클릭 시 즉시 전체화면 돋보기 뷰어 오픈
    quill.root.addEventListener('dblclick', (e) => {
        const img = e.target.closest('img');
        if (img && quill.root.contains(img) && img.src) {
            e.preventDefault();
            e.stopPropagation();
            openZenImageLightbox(img.src);
        }
    });

    // 에디터 바깥 클릭 시 리사이저 및 다중 선택 해제
    document.addEventListener('mousedown', (e) => {
        if (!activeResizingImg && selectedImages.size === 0) return;
        const clickedImg = e.target.closest ? e.target.closest('img') : null;
        if (
            (clickedImg && (clickedImg === activeResizingImg || selectedImages.has(clickedImg))) ||
            ((e.ctrlKey || e.metaKey) && clickedImg && quill.root.contains(clickedImg)) ||
            e.target.closest('#zen-image-resizer') ||
            e.target.closest('#zen-image-lightbox') ||
            e.target.closest('#image-context-menu')
        ) {
            return;
        }
        hideZenImageResizer();
    });

    document.addEventListener('touchstart', (e) => {
        if (!activeResizingImg && selectedImages.size === 0) return;
        const touchedImg = e.target.closest ? e.target.closest('img') : null;
        if (
            (touchedImg && (touchedImg === activeResizingImg || selectedImages.has(touchedImg))) ||
            e.target.closest('#zen-image-resizer') ||
            e.target.closest('#zen-image-lightbox') ||
            e.target.closest('#image-context-menu')
        ) {
            return;
        }
        hideZenImageResizer();
    }, { passive: true });

    // 🎯 [V4.9.10 / V1.1.4] 이미지가 선택된 상태에서 단축키 (Ctrl+C, Ctrl+X, Ctrl+Z, Ctrl+Y, Delete, Backspace, Enter) 처리
    window.addEventListener('keydown', (e) => {
        if (!activeResizingImg && selectedImages.size === 0) return;
        const lbOpen = lightboxEl.classList.contains('is-open');
        if (lbOpen) return;

        // 에디터 본문에 텍스트/블록 범위 선택(Ctrl+A, 드래그 등)이 잡혀 있으면 Quill 기본 단축키 우선
        const qSel = quill.getSelection();
        const domSel = window.getSelection();
        if ((qSel && qSel.length > 0) || (domSel && domSel.rangeCount > 0 && !domSel.isCollapsed && quill.root.contains(domSel.anchorNode))) {
            return;
        }

        const isCtrl = e.ctrlKey || e.metaKey;
        const keyLower = e.key ? e.key.toLowerCase() : '';

        // [V4.9.10] 이미지 복사 (Ctrl+C / Cmd+C)
        if (isCtrl && keyLower === 'c') {
            e.preventDefault();
            e.stopPropagation();
            copyActiveImage(true);
            return;
        }

        // [V4.9.10] 이미지 잘라내기 (Ctrl+X / Cmd+X)
        if (isCtrl && keyLower === 'x') {
            e.preventDefault();
            e.stopPropagation();
            cutActiveImage();
            return;
        }

        // [V4.9.10] 실행 취소 (Ctrl+Z)
        if (isCtrl && keyLower === 'z' && !e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            hideZenImageResizer();
            try {
                quill.history.undo();
            } catch (err) {}
            return;
        }

        // [V4.9.10] 다시 실행 (Ctrl+Y 또는 Ctrl+Shift+Z)
        if (isCtrl && (keyLower === 'y' || (keyLower === 'z' && e.shiftKey))) {
            e.preventDefault();
            e.stopPropagation();
            hideZenImageResizer();
            try {
                quill.history.redo();
            } catch (err) {}
            return;
        }

        if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            e.stopPropagation();
            deleteActiveImage();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            const targetImg = activeResizingImg;
            hideZenImageResizer();
            try {
                const blot = Quill.find(targetImg);
                if (blot) {
                    const idx = quill.getIndex(blot);
                    quill.focus();
                    quill.setSelection(idx + 1, 0, Quill.sources.USER);
                }
            } catch (err) {}
        }
    }, true);

    // 스크롤 및 창 크기 변경 시 리사이저 위치 실시간 추적
    quill.root.addEventListener('scroll', requestSyncPosition, { passive: true });
    const colCenterEl = document.querySelector('.col-center');
    if (colCenterEl) colCenterEl.addEventListener('scroll', requestSyncPosition, { passive: true });
    const editorContainerEl = document.querySelector('#editor');
    if (editorContainerEl) editorContainerEl.addEventListener('scroll', requestSyncPosition, { passive: true });
    window.addEventListener('resize', requestSyncPosition, { passive: true });
    window.addEventListener('scroll', requestSyncPosition, { passive: true });
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', requestSyncPosition, { passive: true });
        window.visualViewport.addEventListener('scroll', requestSyncPosition, { passive: true });
    }

    // 에디터 텍스트 변경 시 리사이저 위치 재조정 또는 해제
    quill.on('text-change', () => {
        if (selectedImages.size > 0) {
            let changed = false;
            Array.from(selectedImages).forEach((img) => {
                if (!img.isConnected || !quill.root.contains(img)) {
                    selectedImages.delete(img);
                    changed = true;
                }
            });
            if (changed) {
                if (selectedImages.size === 0) {
                    hideZenImageResizer();
                    return;
                } else if (selectedImages.size === 1) {
                    const remaining = Array.from(selectedImages)[0];
                    showZenImageResizer(remaining);
                    return;
                } else {
                    syncMultiSelectedClasses();
                }
            }
        }
        syncMultiSelectedClasses();
        if (activeResizingImg) {
            if (!activeResizingImg.isConnected || !quill.root.contains(activeResizingImg)) {
                if (selectedImages.size > 1) {
                    activeResizingImg = Array.from(selectedImages)[0];
                } else {
                    hideZenImageResizer();
                }
            } else if (selectedImages.size <= 1) {
                requestSyncPosition();
            }
        }
    });

    // ========================================================================
    // 🔍 Zen 전체화면 돋보기 뷰어 (Lightbox) 확대/축소/패닝(Pan & Pinch) 엔진
    // ========================================================================
    let lbScale = 1;
    let lbTranslateX = 0;
    let lbTranslateY = 0;
    let isPanning = false;
    let panStartX = 0;
    let panStartY = 0;
    let initialPinchDist = 0;
    let initialPinchScale = 1;

    function updateLightboxTransform() {
        lbImg.style.transform = `translate(${lbTranslateX}px, ${lbTranslateY}px) scale(${lbScale})`;
        lbZoomLabel.textContent = `${Math.round(lbScale * 100)}%`;
    }

    function setLightboxZoom(newScale, resetPan = false) {
        lbScale = Math.max(0.5, Math.min(5, Math.round(newScale * 100) / 100));
        if (resetPan || lbScale <= 1) {
            lbTranslateX = 0;
            lbTranslateY = 0;
        }
        updateLightboxTransform();
    }

    function openZenImageLightbox(src) {
        if (!src) return;
        lbImg.src = src;
        lbScale = 1;
        lbTranslateX = 0;
        lbTranslateY = 0;
        updateLightboxTransform();
        lightboxEl.classList.add('is-open');
        history.pushState({ modal: 'image-lightbox' }, '');
    }

    function closeZenImageLightbox(fromPopstate = false) {
        if (!lightboxEl.classList.contains('is-open')) return;
        lightboxEl.classList.remove('is-open');
        isPanning = false;
        lbStage.classList.remove('is-panning');

        if (!fromPopstate && window.history.state && window.history.state.modal === 'image-lightbox') {
            if (typeof programmaticBackCount !== 'undefined') programmaticBackCount++;
            history.back();
        }
    }

    window.openZenImageLightbox = openZenImageLightbox;
    window.closeZenImageLightbox = closeZenImageLightbox;

    // 컨트롤 바 버튼 이벤트
    lightboxEl.querySelector('#zen-lb-zoom-in').addEventListener('click', () => setLightboxZoom(lbScale + 0.25));
    lightboxEl.querySelector('#zen-lb-zoom-out').addEventListener('click', () => setLightboxZoom(lbScale - 0.25));
    lightboxEl.querySelector('#zen-lb-zoom-reset').addEventListener('click', () => setLightboxZoom(1, true));
    lightboxEl.querySelector('#zen-lb-close-btn').addEventListener('click', () => closeZenImageLightbox(false));
    lightboxEl.querySelector('#zen-lb-top-close').addEventListener('click', () => closeZenImageLightbox(false));

    // 마우스 휠로 부드러운 확대/축소
    lightboxEl.addEventListener('wheel', (e) => {
        if (!lightboxEl.classList.contains('is-open')) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.2 : -0.2;
        setLightboxZoom(lbScale + delta);
    }, { passive: false });

    // 이미지 더블클릭 시 100% <-> 200% 즉시 전환
    lbImg.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (lbScale > 1.05) {
            setLightboxZoom(1, true);
        } else {
            setLightboxZoom(2, false);
        }
    });

    // 마우스 드래그 패닝 (배경 클릭 시 닫기 포함)
    let didMoveDuringPan = false;
    lbStage.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isPanning = true;
        didMoveDuringPan = false;
        panStartX = e.clientX - lbTranslateX;
        panStartY = e.clientY - lbTranslateY;
        lbStage.classList.add('is-panning');
    });

    window.addEventListener('mousemove', (e) => {
        if (!isPanning) return;
        const nextX = e.clientX - panStartX;
        const nextY = e.clientY - panStartY;
        if (Math.abs(nextX - lbTranslateX) > 4 || Math.abs(nextY - lbTranslateY) > 4) {
            didMoveDuringPan = true;
        }
        lbTranslateX = nextX;
        lbTranslateY = nextY;
        updateLightboxTransform();
    });

    window.addEventListener('mouseup', (e) => {
        if (!isPanning) return;
        isPanning = false;
        lbStage.classList.remove('is-panning');
        // 드래그하지 않고 어두운 배경(stage)을 단순 클릭했을 때 닫기
        if (!didMoveDuringPan && e.target === lbStage) {
            closeZenImageLightbox(false);
        }
    });

    // 모바일 터치 패닝 & 두 손가락 핀치 줌
    lbStage.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            isPanning = true;
            didMoveDuringPan = false;
            panStartX = e.touches[0].clientX - lbTranslateX;
            panStartY = e.touches[0].clientY - lbTranslateY;
            lbStage.classList.add('is-panning');
        } else if (e.touches.length === 2) {
            isPanning = false;
            didMoveDuringPan = true;
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            initialPinchDist = Math.hypot(dx, dy);
            initialPinchScale = lbScale;
        }
    }, { passive: true });

    lbStage.addEventListener('touchmove', (e) => {
        if (!lightboxEl.classList.contains('is-open')) return;
        if (e.cancelable) e.preventDefault();
        if (e.touches.length === 1 && isPanning) {
            const nextX = e.touches[0].clientX - panStartX;
            const nextY = e.touches[0].clientY - panStartY;
            if (Math.abs(nextX - lbTranslateX) > 4 || Math.abs(nextY - lbTranslateY) > 4) {
                didMoveDuringPan = true;
            }
            lbTranslateX = nextX;
            lbTranslateY = nextY;
            updateLightboxTransform();
        } else if (e.touches.length === 2 && initialPinchDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            const ratio = dist / initialPinchDist;
            setLightboxZoom(initialPinchScale * ratio);
        }
    }, { passive: false });

    lbStage.addEventListener('touchend', (e) => {
        if (e.touches.length === 0) {
            isPanning = false;
            initialPinchDist = 0;
            lbStage.classList.remove('is-panning');
        }
    }, { passive: true });
})();

// ============================================================================
// 🖼️ [V1.1.0] 이미지 전용 Zen 우클릭 컨텍스트 메뉴 & MY PDF 연동 엔진
// ============================================================================
(function initZenImageContextMenu() {
    const imgMenu = document.getElementById('image-context-menu');
    const replaceInput = document.getElementById('image-replace-input');
    if (!imgMenu || !window.quill) return;

    let contextTargetImg = null;
    const pendingMyPdfEdits = new Map();

    function hideImageContextMenu() {
        imgMenu.style.display = 'none';
    }

    async function imageElementToPngBase64(imgEl) {
        const src = imgEl.src || '';
        if (src.startsWith('data:image/png;base64,')) {
            return src.split(',')[1] || '';
        }
        return await new Promise((resolve, reject) => {
            const tempImg = new Image();
            tempImg.crossOrigin = 'anonymous';
            tempImg.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = tempImg.naturalWidth || imgEl.naturalWidth || imgEl.width || 800;
                    canvas.height = tempImg.naturalHeight || imgEl.naturalHeight || imgEl.height || 600;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/png');
                    resolve(dataUrl.split(',')[1] || '');
                } catch (err) {
                    reject(err);
                }
            };
            tempImg.onerror = () => reject(new Error('이미지 로드 실패'));
            tempImg.src = src;
        });
    }

    function showImageContextMenu(imgEl, clientX, clientY) {
        if (!imgEl || !window.quill) return;
        contextTargetImg = imgEl;

        const tableMenu = document.getElementById('table-context-menu');
        if (tableMenu) tableMenu.style.display = 'none';

        const keepMulti = Boolean(
            window.hasMultiSelectedImages &&
            window.hasMultiSelectedImages() &&
            window.isImageSelected &&
            window.isImageSelected(imgEl)
        );
        if (!keepMulti && typeof showZenImageResizer === 'function') {
            showZenImageResizer(imgEl);
        }

        const isDesktop = Boolean(window.chrome && window.chrome.webview);
        imgMenu.querySelectorAll('.desktop-only-menu-item').forEach((el) => {
            el.style.display = isDesktop ? '' : 'none';
        });

        let curW = (imgEl.style.width || '').trim();
        if (keepMulti) {
            const multiImgs = Array.from(quill.root.querySelectorAll('img.zen-img-multi-selected'));
            const widths = new Set(multiImgs.map(el => (el.style.width || '').trim()));
            curW = widths.size === 1 ? Array.from(widths)[0] : '';
        }
        imgMenu.querySelectorAll('.image-menu-size-btn').forEach((btn) => {
            btn.classList.toggle('active', curW === btn.dataset.size);
        });

        imgMenu.style.visibility = 'hidden';
        imgMenu.style.display = 'block';
        const menuWidth = imgMenu.offsetWidth || 220;
        const menuHeight = imgMenu.offsetHeight || 320;
        imgMenu.style.visibility = '';

        let x = clientX;
        let y = clientY;
        if (x + menuWidth > window.innerWidth) x = window.innerWidth - menuWidth - 10;
        if (y + menuHeight > window.innerHeight) y = window.innerHeight - menuHeight - 10;

        imgMenu.style.left = `${Math.max(10, x)}px`;
        imgMenu.style.top = `${Math.max(10, y)}px`;
    }

    // PC 우클릭 가로채기 (캡처 단계에서 표 메뉴와 분리)
    quill.root.addEventListener('contextmenu', (e) => {
        const img = e.target.closest('img');
        if (!img) {
            hideImageContextMenu();
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        showImageContextMenu(img, e.clientX, e.clientY);
    });

    // 모바일 롱프레스 지원
    let imgTouchTimer = null;
    let imgTouchX = 0;
    let imgTouchY = 0;
    quill.root.addEventListener('touchstart', (e) => {
        const img = e.target.closest('img');
        if (!img || e.touches.length > 1) return;
        imgTouchX = e.touches[0].clientX;
        imgTouchY = e.touches[0].clientY;
        imgTouchTimer = setTimeout(() => {
            if (navigator.vibrate) navigator.vibrate(40);
            showImageContextMenu(img, imgTouchX, imgTouchY);
        }, 450);
    }, { passive: true });
    quill.root.addEventListener('touchmove', (e) => {
        if (imgTouchTimer && e.touches.length > 0) {
            if (Math.abs(e.touches[0].clientX - imgTouchX) > 10 || Math.abs(e.touches[0].clientY - imgTouchY) > 10) {
                clearTimeout(imgTouchTimer);
                imgTouchTimer = null;
            }
        }
    }, { passive: true });
    quill.root.addEventListener('touchend', () => {
        if (imgTouchTimer) {
            clearTimeout(imgTouchTimer);
            imgTouchTimer = null;
        }
    }, { passive: true });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#image-context-menu')) {
            hideImageContextMenu();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && imgMenu.style.display === 'block') {
            hideImageContextMenu();
        }
    });

    // 크기 빠른 조절 버튼
    imgMenu.querySelectorAll('.image-menu-size-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const pct = parseInt(btn.dataset.size, 10);
            hideImageContextMenu();
            const keepMulti = Boolean(
                contextTargetImg &&
                window.hasMultiSelectedImages &&
                window.hasMultiSelectedImages() &&
                window.isImageSelected &&
                window.isImageSelected(contextTargetImg)
            );
            if (!keepMulti && contextTargetImg && typeof showZenImageResizer === 'function') {
                showZenImageResizer(contextTargetImg);
            }
            if (typeof applyImageWidthPercent === 'function' && !isNaN(pct)) {
                applyImageWidthPercent(pct);
            }
        });
    });

    // 메뉴 항목 클릭 동작
    imgMenu.querySelectorAll('.table-menu-item').forEach((item) => {
        item.addEventListener('click', async () => {
            const action = item.dataset.action;
            const targetImg = contextTargetImg;
            hideImageContextMenu();
            if (!targetImg) return;

            const keepMulti = Boolean(
                window.hasMultiSelectedImages &&
                window.hasMultiSelectedImages() &&
                window.isImageSelected &&
                window.isImageSelected(targetImg)
            );
            if (!keepMulti && typeof showZenImageResizer === 'function') {
                showZenImageResizer(targetImg);
            }

            switch (action) {
                case 'edit-mypdf': {
                    if (!window.chrome || !window.chrome.webview) {
                        if (typeof showToast === 'function') showToast('데스크톱 MY 노트 앱에서만 지원됩니다.');
                        return;
                    }
                    try {
                        if ((typeof currentMemoId === 'undefined' || currentMemoId === null) && typeof saveCurrentMemo === 'function') {
                            try { await saveCurrentMemo(); } catch {}
                        }
                        const base64 = await imageElementToPngBase64(targetImg);
                        const editId = `edit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
                        targetImg.dataset.mypdfEditId = editId;
                        const allImgs = Array.from(quill.root.querySelectorAll('img'));
                        pendingMyPdfEdits.set(editId, {
                            memoId: typeof currentMemoId !== 'undefined' ? currentMemoId : null,
                            imgIndex: allImgs.indexOf(targetImg),
                            prevWidth: targetImg.style.width || targetImg.getAttribute('width') || ''
                        });
                        window.chrome.webview.postMessage(JSON.stringify({
                            type: 'editImageInMyPdf',
                            editId,
                            dataBase64: base64
                        }));
                        if (typeof showToast === 'function') showToast('MY PDF에서 이미지를 여는 중...');
                    } catch (err) {
                        console.error(err);
                        if (typeof showToast === 'function') showToast('이미지를 MY PDF로 전달하지 못했습니다.');
                    }
                    break;
                }
                case 'zoom-view': {
                    if (typeof openZenImageLightbox === 'function') {
                        openZenImageLightbox(targetImg.src);
                    }
                    break;
                }
                case 'copy': {
                    if (typeof copyActiveImage === 'function') {
                        await copyActiveImage();
                    }
                    break;
                }
                case 'cut': {
                    if (typeof cutActiveImage === 'function') {
                        await cutActiveImage();
                    }
                    break;
                }
                case 'save-as': {
                    try {
                        const base64 = await imageElementToPngBase64(targetImg);
                        const binStr = atob(base64);
                        const bytes = new Uint8Array(binStr.length);
                        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
                        const blob = new Blob([bytes], { type: 'image/png' });
                        const fileName = `MY노트_이미지_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.png`;
                        if (typeof saveExportBlob === 'function') {
                            await saveExportBlob(blob, fileName, [{ description: 'PNG 이미지', accept: { 'image/png': ['.png'] } }]);
                        } else {
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = fileName;
                            a.click();
                            setTimeout(() => URL.revokeObjectURL(url), 1000);
                        }
                    } catch (err) {
                        console.error(err);
                        if (typeof showToast === 'function') showToast('이미지 저장에 실패했습니다.');
                    }
                    break;
                }
                case 'replace-image': {
                    if (replaceInput) {
                        replaceInput.value = '';
                        if (typeof openFilePickerWithAutoLockPause === 'function') {
                            openFilePickerWithAutoLockPause(replaceInput);
                        } else {
                            replaceInput.click();
                        }
                    }
                    break;
                }
                case 'delete': {
                    if (typeof deleteActiveImage === 'function') {
                        deleteActiveImage();
                    }
                    break;
                }
            }
        });
    });

    if (replaceInput) {
        replaceInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file || !contextTargetImg) return;
            const reader = new FileReader();
            reader.onload = () => {
                const newSrc = reader.result;
                if (typeof newSrc === 'string') {
                    replaceImageElementInQuill(contextTargetImg, newSrc, contextTargetImg.style.width || '');
                    if (typeof showToast === 'function') showToast('이미지가 교체되었습니다.');
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function replaceImageElementInQuill(targetImg, newSrc, keepWidth) {
        if (!targetImg || !window.quill) return false;
        const prevEditId = (targetImg.dataset && targetImg.dataset.mypdfEditId) ? targetImg.dataset.mypdfEditId : '';
        const blot = Quill.find(targetImg);
        if (blot) {
            const idx = quill.getIndex(blot);
            quill.deleteText(idx, 1, Quill.sources.USER);
            quill.insertEmbed(idx, 'image', newSrc, Quill.sources.USER);
            if (keepWidth) {
                quill.formatText(idx, 1, 'width', keepWidth, Quill.sources.USER);
            }
            const [newLeaf] = quill.getLeaf(idx);
            if (newLeaf && newLeaf.domNode && newLeaf.domNode.tagName === 'IMG') {
                if (prevEditId) newLeaf.domNode.dataset.mypdfEditId = prevEditId;
                if (keepWidth) newLeaf.domNode.style.width = keepWidth;
                if (typeof showZenImageResizer === 'function') {
                    setTimeout(() => showZenImageResizer(newLeaf.domNode), 30);
                }
            }
            if (typeof saveCurrentMemo === 'function') saveCurrentMemo();
            return newLeaf && newLeaf.domNode ? newLeaf.domNode : true;
        }
        targetImg.src = newSrc;
        if (prevEditId && targetImg.dataset) targetImg.dataset.mypdfEditId = prevEditId;
        if (typeof saveCurrentMemo === 'function') saveCurrentMemo();
        return targetImg;
    }

    window.handleImageEditedFromMyPdf = function (data) {
        if (!data || !data.dataBase64) return;
        const editId = data.editId || '';
        if (window.ZenHwpxEditor && typeof window.ZenHwpxEditor.hasPendingMyPdfEdit === 'function' && window.ZenHwpxEditor.hasPendingMyPdfEdit(editId)) {
            window.ZenHwpxEditor.applyMyPdfEditedImage(data);
            return;
        }

        const mime = data.mimeType || 'image/png';
        const newSrc = `data:${mime};base64,${data.dataBase64}`;
        const meta = pendingMyPdfEdits.get(editId);
        const curMemoId = typeof currentMemoId !== 'undefined' ? currentMemoId : null;
        const curDocType = typeof currentMemoDocType !== 'undefined' ? currentMemoDocType : 'quill';

        if (curDocType === 'hwpx' || (meta && meta.memoId != null && meta.memoId !== curMemoId)) {
            if (typeof showToast === 'function') {
                showToast('원본 노트가 열려 있지 않아 편집 이미지를 반영할 수 없습니다. 원본 노트를 연 뒤 다시 [MY 노트에 반영]을 눌러 주세요.');
            }
            return;
        }

        let targetImg = editId ? quill.root.querySelector(`img[data-mypdf-edit-id="${editId}"]`) : null;
        if (!targetImg && meta && meta.memoId != null && meta.memoId === curMemoId && typeof meta.imgIndex === 'number' && meta.imgIndex >= 0) {
            const imgs = quill.root.querySelectorAll('img');
            if (meta.imgIndex < imgs.length) {
                targetImg = imgs[meta.imgIndex];
                if (targetImg && editId) targetImg.dataset.mypdfEditId = editId;
            }
        }
        if (!targetImg && (!meta || (meta.memoId != null && meta.memoId === curMemoId)) && typeof activeResizerImg !== 'undefined' && activeResizerImg && quill.root.contains(activeResizerImg)) {
            targetImg = activeResizerImg;
            if (targetImg && editId) targetImg.dataset.mypdfEditId = editId;
        }

        if (targetImg) {
            const prevWidth = targetImg.style.width || targetImg.getAttribute('width') || (meta && meta.prevWidth) || '';
            const replaced = replaceImageElementInQuill(targetImg, newSrc, prevWidth);
            if (meta) {
                meta.prevWidth = prevWidth;
                if (replaced && replaced.tagName === 'IMG') {
                    const allImgs = Array.from(quill.root.querySelectorAll('img'));
                    const idx = allImgs.indexOf(replaced);
                    if (idx >= 0) meta.imgIndex = idx;
                }
            }
            if (typeof showToast === 'function') {
                showToast('MY PDF 편집 이미지가 노트에 반영되었습니다.');
            }
        } else {
            if (typeof showToast === 'function') {
                showToast('원본 이미지를 찾지 못해 편집 이미지를 반영하지 못했습니다. 원본 노트가 열려 있는지 확인해 주세요.');
            }
        }
    };
})();

