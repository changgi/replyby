/*!
 * classmark.js — 비밀문서 등급 관리 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「보안업무규정」 제15조(재분류)·제19조(재분류 검토) — 비밀은 예고문에 따라 재분류하고,
 *    비밀원본은 재분류 일자가 오기 전에도 연 2회(6월·12월 포함) 검토한다.
 *  · 「보안업무규정 시행규칙」 제23조(문서의 비밀 표시) — 맨 앞·뒷면 표지와 각 면 위·아래
 *    중앙에 등급표를 붉은색으로 표시한다.
 *  · 같은 규칙 제33조(보관기준) — Ⅰ급은 반드시 금고에, Ⅱ·Ⅲ급은 금고나 이중 철제캐비닛 등
 *    잠금장치가 있는 용기에 보관하고 일반문서와 섞지 않는다.
 *  · 같은 규칙 제23조(복제·복사 제한) — Ⅰ급은 생산자의 허가를, Ⅱ·Ⅲ급은 등급 인가자의
 *    공용 범위를 벗어나 복제·복사하지 못하며 사본에는 사본번호와 예고문을 적는다.
 *  · 같은 규칙 제10조~제12조(비밀취급 인가) — 취급 범위는 인가받은 등급과 업무로 한정된다.
 *
 * 이 도구는 대장에 적힌 사실만 센다. 문서 자체를 열어 확인하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "basis", ko: "등급 근거", en: "Grade basis", max: 14 },
  { key: "marking", ko: "등급 표시", en: "Marking", max: 12 },
  { key: "clearance", ko: "취급 인가", en: "Clearance", max: 14 },
  { key: "storage", ko: "보관 용기", en: "Storage", max: 12 },
  { key: "copy", ko: "복제·복사", en: "Copy control", max: 10 },
  { key: "notice", ko: "예고문", en: "Notice", max: 14 },
  { key: "review", ko: "재분류 검토", en: "Re-review", max: 12 },
  { key: "disposal", ko: "반납·파기", en: "Disposal", max: 12 },
];

/* 비밀원본은 연 2회(6월·12월 포함) 재분류를 검토한다. 한 해를 넘긴 검토는 놓친 것으로 센다. */
export const REVIEW_DAYS = 365;

const NONE = /^(없음|없|무|미기재|미분류|미표시|미인가|해당\s*없음|해당없음|미해당|비밀아님|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["문서id", "관리번호", "문서번호", "id", "document id", "doc id"],
  doc: ["문서명", "제목", "문서", "title", "document", "name"],
  grade: ["등급", "비밀등급", "보안등급", "grade", "class", "classification"],
  basis: ["등급근거", "분류근거", "비밀근거", "근거", "basis", "grade basis"],
  mark: ["등급표시", "비밀표시", "표시", "marking", "mark"],
  clearance: ["취급인가", "취급자인가", "인가등급", "clearance", "clearance level"],
  storage: ["보관용기", "보관장소", "보관", "storage", "container"],
  copy: ["복제복사", "복제·복사", "복사기록", "복사출력", "copy", "copy control"],
  born: ["생산일", "작성일", "생산일자", "created", "date"],
  notice: ["예고문", "보호기간", "notice", "declassification notice"],
  review: ["재분류검토일", "재분류일", "검토일", "review", "re-reviewed"],
  disposal: ["처리기록", "반납파기", "파기기록", "처리", "disposal", "disposed"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.doc === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      doc: pick("doc"),
      gradeRaw: pick("grade"),
      basisRaw: pick("basis"),
      markRaw: pick("mark"),
      clearanceRaw: pick("clearance"),
      storageRaw: pick("storage"),
      copyRaw: pick("copy"),
      bornRaw: pick("born"),
      noticeRaw: pick("notice"),
      reviewRaw: pick("review"),
      disposalRaw: pick("disposal"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
function cleanGrade(s) {
  return norm(s).replace(/\s+/g, "").replace(/급$/, "").replace(/^(class|비밀|grade)/i, "");
}

export function gradeRank(raw) {
  const s = cleanGrade(raw);
  if (!s || NONE.test(s)) return null;
  if (s === "Ⅰ" || s === "ⅰ" || /^(i|1|일)$/i.test(s)) return 3;
  if (s === "Ⅱ" || s === "ⅱ" || /^(ii|2|이)$/i.test(s)) return 2;
  if (s === "Ⅲ" || s === "ⅲ" || /^(iii|3|삼)$/i.test(s)) return 1;
  if (/^(일반|공개|비밀아님|unclassified|public|open|ordinary)$/i.test(s)) return 0;
  if (/^대외비$/.test(s)) return 1;
  return null;
}

export function clearanceRank(raw) {
  const s = cleanGrade(raw);
  if (/^(없음|미인가|무|none|no|0)$/i.test(s)) return 0;
  if (!s || NONE.test(s)) return null;
  if (s === "Ⅰ" || s === "ⅰ" || /^(i|1|일)$/i.test(s)) return 3;
  if (s === "Ⅱ" || s === "ⅱ" || /^(ii|2|이)$/i.test(s)) return 2;
  if (s === "Ⅲ" || s === "ⅲ" || /^(iii|3|삼)$/i.test(s)) return 1;
  return null;
}

export function storageKind(raw, rank) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/제한구역|통제구역|통제|control|restricted/.test(s)) return "zone";
  if (/개방|서가|책상|미잠금|혼합|open|desk|shelf|shelv/.test(s)) return "open";
  if (/금고|vault|safe/.test(s)) return "vault";
  if (/철제|캐비닛|캐비넷|잠금|시건|안전한\s*용기|lock|cabinet|steel|metal/.test(s)) return "locked";
  return rank === 3 ? "unknown" : "unknown";
}

export function copyKind(raw, rank) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/허가|승인|authori[sz]/.test(s)) return "authorized";
  if (/미기록|미통제|무단|없이|no copies|unlogged|none/.test(s)) return "none";
  if (/사본번호|예고문|제한|기록|통제|대장|copy nu|recorded|serial|log|registered/.test(s)) return "logged";
  return "other";
}

export function markingKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/미표시|없음|표시\s*안|안\s*함|none|unmarked/.test(s)) return "missing";
  if (/일부|부분|partial/.test(s)) return "partial";
  if (/있음|표시|표지|각\s*면|붉은|red|marked|^yes$|^y$/.test(s)) return "present";
  return "unknown";
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s)) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function dayDiff(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function noticeKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return { date: null, kind: "missing" };
  const date = parseDate(s);
  const hasKind = /이관|파기|재분류|일반문서|transfer|destroy|declassif|reclassif/.test(low(s));
  if (!date && !hasKind) return { date: null, kind: "missing" };
  if (!date) return { date: null, kind: "nodate" };
  if (!hasKind) return { date, kind: "nokind" };
  return { date, kind: "ok" };
}

export function disposalKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/미처리|미이관|미파기|안\s*함|pending|not done/.test(s)) return "pending";
  if (/이관|파기|재분류|완료|transfer|destroy|declassif|done|returned/.test(s)) return "done";
  return "unclear";
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

const GRADE_LABEL = { 3: "Ⅰ급", 2: "Ⅱ급", 1: "Ⅲ급", 0: "일반" };

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  const today = opts.today ? new Date(opts.today) : new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));

  for (const r of rows) {
    const grade = gradeRank(r.gradeRaw);
    const clearance = clearanceRank(r.clearanceRaw);
    const mark = markingKind(r.markRaw);
    const store = storageKind(r.storageRaw, grade);
    const copy = copyKind(r.copyRaw, grade);
    const notice = noticeKind(r.noticeRaw);
    const review = parseDate(r.reviewRaw);
    const born = parseDate(r.bornRaw);
    const disposal = disposalKind(r.disposalRaw);

    /* 1 — 등급 근거 */
    if (!r.basisRaw || NONE.test(norm(r.basisRaw))) {
      flag("basis", r.i);
      add("basis_missing", "high", r.i);
    } else if (norm(r.basisRaw).length < 8) {
      flag("basis", r.i);
      add("basis_short", "med", r.i, { sample: r.basisRaw });
    }

    /* 2 — 등급 표시 */
    if (grade === null) {
      flag("marking", r.i);
      add("grade_missing", "high", r.i, { sample: r.gradeRaw || "—" });
    } else if (grade > 0) {
      if (mark === "missing") { flag("marking", r.i); add("mark_missing", "med", r.i); }
      else if (mark === "partial") { flag("marking", r.i); add("mark_partial", "low", r.i); }
      else if (mark === "unknown") { flag("marking", r.i); add("mark_unclear", "low", r.i); }
    }

    /* 3 — 취급 인가 */
    if (grade !== null && grade > 0) {
      if (clearance === null) {
        flag("clearance", r.i);
        add("clearance_missing", "high", r.i);
      } else if (clearance < grade) {
        flag("clearance", r.i);
        add("clearance_low", "high", r.i, { sample: `${GRADE_LABEL[grade]} 문서 · ${clearance === 0 ? "미인가" : GRADE_LABEL[clearance]}` });
      }
    }

    /* 4 — 보관 용기 */
    if (grade !== null && grade > 0) {
      if (store === "missing") { flag("storage", r.i); add("storage_missing", "high", r.i); }
      else if (grade === 3 && store !== "vault") {
        flag("storage", r.i);
        add("storage_weak", "high", r.i, { sample: r.storageRaw, grade: "Ⅰ급" });
      } else if (grade <= 2 && store === "open") {
        flag("storage", r.i);
        add("storage_open", "high", r.i, { sample: r.storageRaw });
      } else if (store === "unknown") {
        flag("storage", r.i);
        add("storage_unclear", "med", r.i, { sample: r.storageRaw });
      }
    }

    /* 5 — 복제·복사 */
    if (grade !== null && grade > 0) {
      if (copy === "missing" || copy === "none" || copy === "other") {
        flag("copy", r.i);
        add("copy_missing", "med", r.i);
      } else if (grade === 3 && copy !== "authorized") {
        flag("copy", r.i);
        add("copy_unapproved", "med", r.i);
      }
    }

    /* 6 — 예고문 */
    if (grade !== null && grade > 0) {
      if (notice.kind === "missing") { flag("notice", r.i); add("notice_missing", "high", r.i); }
      else if (notice.kind === "nodate") { flag("notice", r.i); add("notice_nodate", "med", r.i, { sample: r.noticeRaw }); }
      else if (notice.kind === "nokind") { flag("notice", r.i); add("notice_nokind", "med", r.i, { sample: r.noticeRaw }); }
    }

    /* 7 — 재분류 검토 */
    if (grade !== null && grade > 0) {
      if (!review) {
        flag("review", r.i);
        add("review_missing", "high", r.i);
      } else {
        if (born && dayDiff(review, born) > 0) { flag("review", r.i); add("review_before", "med", r.i); }
        const age = dayDiff(review, todayUtc);
        if (age > REVIEW_DAYS) { flag("review", r.i); add("review_stale", "med", r.i, { days: age }); }
      }
    }

    /* 8 — 반납·파기 (보호기간이 지난 문서만) */
    if (notice.date && dayDiff(notice.date, todayUtc) >= 0) {
      if (disposal === "missing") { flag("disposal", r.i); add("disposal_pending", "high", r.i, { sample: r.noticeRaw }); }
      else if (disposal === "pending") { flag("disposal", r.i); add("disposal_pending", "high", r.i, { sample: r.disposalRaw }); }
      else if (disposal === "unclear") { flag("disposal", r.i); add("disposal_unclear", "med", r.i, { sample: r.disposalRaw }); }
    }
  }

  /* 식별자 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) { flag("basis", r.i); add("id_missing", "low", r.i); }
    else {
      const key = low(r.id);
      if (!ids.has(key)) ids.set(key, []);
      ids.get(key).push(r.i);
    }
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { add("id_dup", "med", i); }
  }

  const den = Math.max(1, rows.length);
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, flags[a.key].size / den);
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const grade = gradeRank(r.gradeRaw);
    const clearance = clearanceRank(r.clearanceRaw);
    const mark = markingKind(r.markRaw);
    const store = storageKind(r.storageRaw, grade);
    const copy = copyKind(r.copyRaw, grade);
    const notice = noticeKind(r.noticeRaw);
    const review = parseDate(r.reviewRaw);
    const born = parseDate(r.bornRaw);
    const disposal = disposalKind(r.disposalRaw);
    let lost = 0;

    if (!r.basisRaw || NONE.test(norm(r.basisRaw))) lost += 10;
    else if (norm(r.basisRaw).length < 8) lost += 4;
    if (grade === null) lost += 9;
    else if (grade > 0 && mark === "missing") lost += 5;
    else if (grade > 0 && mark === "partial") lost += 2;
    if (grade !== null && grade > 0) {
      if (clearance === null) lost += 9;
      else if (clearance < grade) lost += 9;
      if (store === "missing") lost += 8;
      else if (grade === 3 && store !== "vault") lost += 8;
      else if (grade <= 2 && store === "open") lost += 8;
      else if (store === "unknown") lost += 4;
      if (copy === "missing" || copy === "none" || copy === "other") lost += 6;
      else if (grade === 3 && copy !== "authorized") lost += 4;
      if (notice.kind === "missing") lost += 9;
      else if (notice.kind === "nodate") lost += 4;
      else if (notice.kind === "nokind") lost += 4;
      if (!review) lost += 8;
      else {
        if (born && dayDiff(review, born) > 0) lost += 3;
        if (dayDiff(review, todayUtc) > REVIEW_DAYS) lost += 4;
      }
    }
    if (notice.date && dayDiff(notice.date, todayUtc) >= 0) {
      if (disposal === "missing" || disposal === "pending") lost += 8;
      else if (disposal === "unclear") lost += 4;
    }
    if (!r.id) lost += 1;

    rowScore.push({
      i: r.i,
      title: r.doc ? r.doc.slice(0, 28) : (r.id || `#${r.i}`),
      grade: grade === null ? "?" : GRADE_LABEL[grade],
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    graded: rows.filter((r) => gradeRank(r.gradeRaw) !== null && gradeRank(r.gradeRaw) > 0).length,
    vaulted: rows.filter((r) => gradeRank(r.gradeRaw) === 3 && storageKind(r.storageRaw, 3) === "vault").length,
    topSecret: rows.filter((r) => gradeRank(r.gradeRaw) === 3).length,
    overdue: rows.filter((r) => {
      const n = noticeKind(r.noticeRaw);
      return n.date && dayDiff(n.date, todayUtc) >= 0 && disposalKind(r.disposalRaw) !== "done";
    }).length,
    staleReview: rows.filter((r) => {
      const d = parseDate(r.reviewRaw);
      return d && dayDiff(d, todayUtc) > REVIEW_DAYS;
    }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const grade = gradeRank(row.gradeRaw);
  if (grade === null) return "nograde";
  if (grade === 0) return "open";
  if (!row.basisRaw || NONE.test(norm(row.basisRaw))) return "nobasis";
  if (markingKind(row.markRaw) === "missing") return "nomark";
  const clearance = clearanceRank(row.clearanceRaw);
  if (clearance === null) return "noclearance";
  if (clearance < grade) return "lowclearance";
  const store = storageKind(row.storageRaw, grade);
  if (store === "missing") return "nostorage";
  if (grade === 3 && store !== "vault") return "weakstorage";
  if (grade <= 2 && store === "open") return "weakstorage";
  const copy = copyKind(row.copyRaw, grade);
  if (copy === "missing" || copy === "none" || copy === "other") return "nocopy";
  if (grade === 3 && copy !== "authorized") return "unapprovedcopy";
  const notice = noticeKind(row.noticeRaw);
  if (notice.kind !== "ok") return "nonotice";
  const review = parseDate(row.reviewRaw);
  if (!review) return "noreview";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Document ID", "Document", "Grade", "Basis", "Marking", "Clearance", "Storage", "Copy control", "Created", "Notice", "Re-reviewed", "Disposal", "Row score"]
    : ["행", "문서ID", "문서명", "등급", "등급근거", "등급표시", "취급인가", "보관용기", "복제·복사", "생산일", "예고문", "재분류검토일", "처리기록", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.doc, row.gradeRaw, row.basisRaw, row.markRaw, row.clearanceRaw,
      row.storageRaw, row.copyRaw, row.bornRaw, row.noticeRaw, row.reviewRaw, row.disposalRaw, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
