/*!
 * replyby.js — 민원 처리기한 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「민원 처리에 관한 법률」 제18조(처리기간)와 같은 법 시행령 제14조~제17조 —
 *    질의민원은 법령 해석 14일·제도·절차 7일, 건의민원 14일, 고충민원 7일, 기타민원은 즉시
 *    (영 제19조: ‘즉시’는 3근무시간 이내)이다. 법정민원의 처리기간은 관계 법령이 정한다.
 *  · 같은 법 시행령 제20조(처리기간에 산입하지 않는 기간) — 보완·이송 등에 걸린 기간은
 *    처리기간에 넣지 않는다(「행정절차법 시행령」 제11조 준용).
 *  · 같은 법 시행령 제21조(처리기간의 연장) — 처리기간의 범위에서 한 차례, 연장된 기간에
 *    처리하기 어려우면 민원인의 동의를 받아 한 차례만 다시 연장할 수 있다. 단순 업무과중·
 *    담당자 지정 지연·부재는 연장 사유가 될 수 없고, 연장하면 사유와 처리완료 예정일을
 *    지체 없이 문서로 통지해야 한다.
 *  · 같은 법 시행령 제23조(처리진행상황 등의 통지) — 접수한 날부터 30일이 지나도 처리되지
 *    않으면 진행상황과 처리완료 예정일을 알린다(30일마다).
 *  · 같은 법 시행령 제24조(민원서류의 보완) — 보완 요구는 접수한 때부터 8근무시간 이내에 한다.
 *
 * 이 도구는 대장에 적힌 사실만 센다. 실제 접수·처리 기록을 열어 확인하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "term", ko: "기한 산정", en: "Term", max: 12 },
  { key: "extension", ko: "연장 요건", en: "Extension grounds", max: 16 },
  { key: "extnotice", ko: "연장 동의·통지", en: "Extension consent & notice", max: 12 },
  { key: "hold", ko: "보완 처리", en: "Supplement", max: 8 },
  { key: "deadline", ko: "기한 준수", en: "On time", max: 24 },
  { key: "notify", ko: "결과 통지", en: "Result notice", max: 12 },
  { key: "progress", ko: "진행 통지", en: "Progress notice", max: 8 },
  { key: "intake", ko: "접수·배정", en: "Intake", max: 8 },
];

/* 접수한 날부터 30일이 지나도 처리되지 않으면 진행상황을 알린다(영 제23조). */
export const PROGRESS_DAYS = 30;
/* 보완 요구는 접수한 때부터 8근무시간 이내 — 하루 안으로 본다(영 제24조). */
export const HOLD_LIMIT_DAYS = 1;

export const TYPES = {
  stat: { ko: "법정민원", en: "Statutory", days: null },
  q_law: { ko: "질의(법령)", en: "Question (law)", days: 14 },
  q_proc: { ko: "질의(제도)", en: "Question (procedure)", days: 7 },
  sug: { ko: "건의민원", en: "Suggestion", days: 14 },
  grv: { ko: "고충민원", en: "Grievance", days: 7 },
  etc: { ko: "기타민원", en: "Other", days: 0 },
};

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["민원id", "접수번호", "민원번호", "사건번호", "id", "case id"],
  doc: ["민원명", "민원", "사건명", "제목", "title", "petition", "case"],
  type: ["민원유형", "유형", "종류", "type", "category"],
  received: ["접수일", "접수일자", "접수", "received", "received on"],
  term: ["처리기간", "법정처리기간", "기간", "처리기한", "term", "period", "days"],
  assigned: ["담당지정일", "배정일", "지정일", "assigned", "assigned on"],
  ext1: ["1차연장", "연장1", "연장1차", "1연장", "extension 1", "ext1"],
  ext2: ["2차연장", "연장2", "연장2차", "2연장", "extension 2", "ext2"],
  hold: ["보완", "보완기간", "보완요구", "보완처리", "supplement"],
  done: ["처리일", "완료일", "종결일", "처리완료일", "completed", "decided"],
  notified: ["통지일", "결과통지일", "결과통지", "notified", "notice sent"],
  progress: ["진행통지", "진행상황통지", "진행상황", "progress notice", "progress"],
  result: ["처리결과", "결과", "처분", "decision", "result"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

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
      typeRaw: pick("type"),
      receivedRaw: pick("received"),
      termRaw: pick("term"),
      assignedRaw: pick("assigned"),
      ext1Raw: pick("ext1"),
      ext2Raw: pick("ext2"),
      holdRaw: pick("hold"),
      doneRaw: pick("done"),
      notifiedRaw: pick("notified"),
      progressRaw: pick("progress"),
      resultRaw: pick("result"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function typeKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/법정|인허가|허가|신고|등록|인가|승인|statut|permit|licen/.test(s)) return "stat";
  if (/법령|해석|법률|유권|law|legal/.test(s)) return "q_law";
  if (/질의|제도|절차|문의|질문|procedure|question|inquir/.test(s)) return "q_proc";
  if (/건의|제안|suggest|propos/.test(s)) return "sug";
  if (/고충|불편|민원고충|grievance|complaint/.test(s)) return "grv";
  if (/기타|단순|other|misc/.test(s)) return "etc";
  return null;
}

export function parseDays(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return null;
  if (/즉시|당일|immediate|same day/.test(low(s))) return 0;
  const m = s.match(/(\d{1,3})\s*(일|days?|d)(?![a-z])/i);
  if (m) return Number(m[1]);
  const n = s.match(/^(\d{1,3})$/);
  return n ? Number(n[1]) : null;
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

export function addDays(d, n) {
  return new Date(d.getTime() + n * 86400000);
}

const FORBIDDEN = /업무\s*과중|업무과중|과중|인력\s*부족|인력난|담당자\s*(지정\s*)?지연|담당자\s*부재|담당\s*부재|부재|휴가|병가|연가|과로|short.?staff|understaff|on leave/;
const VALID = /협조|확인|현장|조사|검토|회의|심의|천재|불가항력|재해|재난|동의|법령|질의|유권|감정|시험|측정|cooperat|verif|site|inspect|disaster|force majeure|review|committee|fact|finding|consent|petition/;

function noticeDateIn(s) {
  const idx = s.search(/통지|notice|notified/);
  if (idx < 0) return null;
  const tail = s.slice(idx);
  const m = tail.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  return m ? parseDate(m[0]) : null;
}

export function extensionKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return { present: false, days: 0, reason: "none", consent: false, noticeDate: null, forbidden: false, valid: false };
  const days = parseDays(s) || 0;
  const forbidden = FORBIDDEN.test(low(s));
  const valid = VALID.test(low(s));
  const consent = /민원인\s*동의|동의|consent/.test(low(s));
  const noticeDate = noticeDateIn(low(s));
  let reason = "unclear";
  if (forbidden) reason = "forbidden";
  else if (valid) reason = "valid";
  return { present: true, days, reason, consent, noticeDate, forbidden, valid };
}

export function holdKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return { present: false, days: 0, requested: null, finished: null, late: false };
  const dates = [];
  const re = /(\d{4})[-./](\d{1,2})[-./](\d{1,2})/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const d = parseDate(m[0]);
    if (d) dates.push(d);
  }
  const days = parseDays(s);
  if (dates.length >= 2) {
    return { present: true, days: Math.max(0, dayDiff(dates[0], dates[1])), requested: dates[0], finished: dates[1], late: false };
  }
  if (dates.length === 1) {
    return { present: true, days: days || 0, requested: dates[0], finished: null, late: false };
  }
  return { present: true, days: days || 0, requested: null, finished: null, late: false };
}

export function yesKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return false;
  return /^(예|유|있음|있|실시|완료|yes|y|true|o|○|✓)$/i.test(s) || /통지\s*함|통지함|발송|sent/.test(s);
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

export function statedDays(row) {
  const s = norm(row.termRaw);
  if (!s || NONE.test(low(s))) return null;
  return parseDays(s);
}

export function computeDue(row) {
  const kind = typeKind(row.typeRaw);
  const base = kind === "stat" ? parseDays(row.termRaw) : (kind ? TYPES[kind].days : parseDays(row.termRaw));
  const received = parseDate(row.receivedRaw);
  const ext1 = extensionKind(row.ext1Raw);
  const ext2 = extensionKind(row.ext2Raw);
  const hold = holdKind(row.holdRaw);
  if (base === null || !received) return { kind, base, received, ext1, ext2, hold, due: null };
  const due = addDays(received, base + ext1.days + ext2.days + hold.days);
  return { kind, base, received, ext1, ext2, hold, due };
}

export function rowStatus(row, todayUtc) {
  const c = computeDue(row);
  const done = parseDate(row.doneRaw);
  if (!c.due) return { ...c, done, state: "unknown", days: 0 };
  if (done) {
    const d = dayDiff(c.due, done);
    return { ...c, done, state: d > 0 ? "late" : "onTime", days: Math.abs(d) };
  }
  const over = dayDiff(c.due, todayUtc);
  if (over > 0) return { ...c, done: null, state: "overrun", days: over };
  return { ...c, done: null, state: "open", days: Math.abs(over) };
}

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
    const c = computeDue(r);
    const type = c.kind;

    /* 1 — 기한 산정 */
    if (!type) {
      flag("term", r.i);
      add("type_unknown", "high", r.i, { sample: r.typeRaw || "—" });
    } else if (type === "stat" && c.base === null) {
      flag("term", r.i);
      add("term_missing", "high", r.i);
    } else if (type !== "stat" && statedDays(r) !== null && statedDays(r) !== TYPES[type].days) {
      flag("term", r.i);
      add("term_mismatch", "med", r.i, { sample: r.termRaw, want: TYPES[type].days });
    }
    if (!c.received) {
      flag("intake", r.i);
      add("received_missing", "high", r.i);
    }

    /* 2 — 연장 요건 */
    if (c.ext2.present && !c.ext1.present) {
      flag("extension", r.i);
      add("ext_order", "med", r.i);
    }
    for (const [label, ext] of [["1차", c.ext1], ["2차", c.ext2]]) {
      if (!ext.present) continue;
      if (ext.forbidden) {
        flag("extension", r.i);
        add("ext_forbidden", "high", r.i, { sample: r[label === "1차" ? "ext1Raw" : "ext2Raw"] });
      } else if (ext.reason === "unclear") {
        flag("extension", r.i);
        add("ext_reason", "med", r.i, { sample: r[label === "1차" ? "ext1Raw" : "ext2Raw"] });
      }
      if (c.base !== null && ext.days > Math.max(1, c.base)) {
        flag("extension", r.i);
        add("ext_range", "med", r.i, { sample: ext.days, base: c.base });
      }
    }

    /* 3 — 연장 동의·통지 */
    if (c.ext1.present && !c.ext1.noticeDate) { flag("extnotice", r.i); add("ext_notice", "med", r.i); }
    if (c.ext2.present) {
      if (!c.ext2.consent) { flag("extnotice", r.i); add("ext_consent", "high", r.i); }
      if (!c.ext2.noticeDate) { flag("extnotice", r.i); add("ext_notice", "med", r.i); }
    }

    /* 4 — 보완 처리 */
    if (c.hold.present) {
      if (c.hold.requested && c.received && dayDiff(c.received, c.hold.requested) > HOLD_LIMIT_DAYS) {
        flag("hold", r.i);
        add("hold_late", "med", r.i, { days: dayDiff(c.received, c.hold.requested) });
      } else if (!c.hold.requested && !c.hold.days) {
        flag("hold", r.i);
        add("hold_unclear", "low", r.i, { sample: r.holdRaw });
      }
    }

    /* 5 — 기한 준수 */
    const st = rowStatus(r, todayUtc);
    if (st.state === "late") { flag("deadline", r.i); add("late", "high", r.i, { days: st.days }); }
    else if (st.state === "overrun") { flag("deadline", r.i); add("overrun", "high", r.i, { days: st.days }); }
    else if (st.state === "unknown" && c.received && (type ? (type === "stat" && c.base === null) : false)) {
      /* 처리기간을 알 수 없으면 기한 준수는 셀 수 없다 — term 쪽에서 이미 지적했다. */
    }

    /* 6 — 결과 통지 */
    const notified = parseDate(r.notifiedRaw);
    if (st.done) {
      if (!notified) { flag("notify", r.i); add("notify_missing", "med", r.i); }
      else if (dayDiff(st.done, notified) < 0) { flag("notify", r.i); add("notify_before", "low", r.i); }
      if (!r.resultRaw || NONE.test(low(r.resultRaw))) { flag("notify", r.i); add("result_missing", "med", r.i); }
    }

    /* 7 — 진행 통지 */
    if (c.received) {
      const elapsed = st.done ? dayDiff(c.received, st.done) : dayDiff(c.received, todayUtc);
      if (elapsed >= PROGRESS_DAYS && !yesKind(r.progressRaw)) {
        flag("progress", r.i);
        add("progress_missing", "med", r.i, { days: elapsed });
      }
    }

    /* 8 — 접수·배정 */
    if (!r.id) { flag("intake", r.i); add("id_missing", "low", r.i); }
    if (c.received && r.assignedRaw && !NONE.test(low(r.assignedRaw))) {
      const asg = parseDate(r.assignedRaw);
      if (asg && dayDiff(c.received, asg) > 2) { flag("intake", r.i); add("assigned_late", "low", r.i, { days: dayDiff(c.received, asg) }); }
    } else if (c.received) {
      flag("intake", r.i);
      add("assigned_missing", "low", r.i);
    }
  }

  /* 식별자 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("intake", i); add("id_dup", "med", i); }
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
    const c = computeDue(r);
    const st = rowStatus(r, todayUtc);
    const notified = parseDate(r.notifiedRaw);
    let lost = 0;
    if (!c.kind) lost += 12;
    if (c.kind === "stat" && c.base === null) lost += 10;
    if (c.kind && c.kind !== "stat" && statedDays(r) !== null && statedDays(r) !== TYPES[c.kind].days) lost += 5;
    if (!c.received) lost += 12;
    if (c.ext2.present && !c.ext1.present) lost += 4;
    for (const ext of [c.ext1, c.ext2]) {
      if (!ext.present) continue;
      if (ext.forbidden) lost += 12;
      else if (ext.reason === "unclear") lost += 5;
      if (c.base !== null && ext.days > Math.max(1, c.base)) lost += 4;
    }
    if (c.ext1.present && !c.ext1.noticeDate) lost += 3;
    if (c.ext2.present) {
      if (!c.ext2.consent) lost += 8;
      if (!c.ext2.noticeDate) lost += 3;
    }
    if (c.hold.present && c.hold.requested && c.received && dayDiff(c.received, c.hold.requested) > HOLD_LIMIT_DAYS) lost += 5;
    if (st.state === "late" || st.state === "overrun") lost += 18;
    if (st.done) {
      if (!notified) lost += 6;
      else if (dayDiff(st.done, notified) < 0) lost += 3;
      if (!r.resultRaw || NONE.test(low(r.resultRaw))) lost += 4;
    }
    if (c.received) {
      const elapsed = st.done ? dayDiff(c.received, st.done) : dayDiff(c.received, todayUtc);
      if (elapsed >= PROGRESS_DAYS && !yesKind(r.progressRaw)) lost += 4;
    }
    if (!r.id) lost += 1;
    if (c.received) {
      if (!r.assignedRaw || NONE.test(low(r.assignedRaw))) lost += 3;
      else {
        const asg = parseDate(r.assignedRaw);
        if (asg && dayDiff(c.received, asg) > 2) lost += 2;
      }
    }

    rowScore.push({
      i: r.i,
      title: r.doc ? r.doc.slice(0, 28) : (r.id || `#${r.i}`),
      type: c.kind ? TYPES[c.kind].ko : "?",
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      state: st.state,
      days: st.days,
      due: c.due,
      base: c.base,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const statuses = rows.map((r) => rowStatus(r, todayUtc));
  const stats = {
    rows: rows.length,
    onTime: statuses.filter((s) => s.state === "onTime").length,
    late: statuses.filter((s) => s.state === "late").length,
    overrun: statuses.filter((s) => s.state === "overrun").length,
    open: statuses.filter((s) => s.state === "open").length,
    extended: rows.filter((r) => extensionKind(r.ext1Raw).present || extensionKind(r.ext2Raw).present).length,
    held: rows.filter((r) => holdKind(r.holdRaw).present).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    avgDelay: round1(
      statuses.filter((s) => s.state === "late" || s.state === "overrun").reduce((sum, s) => sum + s.days, 0) /
        Math.max(1, statuses.filter((s) => s.state === "late" || s.state === "overrun").length),
    ),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, todayUtc, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, todayUtc) {
  const c = computeDue(row);
  if (!c.kind) return "notype";
  if (!c.received) return "nointake";
  if (c.kind === "stat" && c.base === null) return "noterm";
  if (c.kind !== "stat" && statedDays(row) !== null && statedDays(row) !== TYPES[c.kind].days) return "term";
  if (c.ext1.present && c.ext1.forbidden) return "extforbidden";
  if (c.ext2.present && c.ext2.forbidden) return "extforbidden";
  if (c.ext2.present && !c.ext2.consent) return "extconsent";
  if ((c.ext1.present && !c.ext1.noticeDate) || (c.ext2.present && !c.ext2.noticeDate)) return "extnotice";
  if (c.hold.present && c.hold.requested && c.received && dayDiff(c.received, c.hold.requested) > HOLD_LIMIT_DAYS) return "holdlate";
  const st = rowStatus(row, todayUtc);
  if (st.state === "late") return "late";
  if (st.state === "overrun") return "overrun";
  if (st.done && !parseDate(row.notifiedRaw)) return "nonotify";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Case ID", "Petition", "Type", "Received", "Term", "Assigned", "Extension 1", "Extension 2", "Supplement", "Decided", "Notified", "Progress notice", "Result", "Due", "Status", "Row score"]
    : ["행", "민원ID", "민원명", "유형", "접수일", "처리기간", "담당지정일", "1차연장", "2차연장", "보완", "처리일", "통지일", "진행통지", "처리결과", "기한", "상태", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, due: null, state: "unknown" };
    const cells = [
      String(row.i), row.id, row.doc, row.typeRaw, row.receivedRaw, row.termRaw, row.assignedRaw,
      row.ext1Raw, row.ext2Raw, row.holdRaw, row.doneRaw, row.notifiedRaw, row.progressRaw, row.resultRaw,
      rs.due ? rs.due.toISOString().slice(0, 10) : "",
      rs.state,
      rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
