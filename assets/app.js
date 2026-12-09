/*!
 * app.js — ReplyBy 화면. 셈은 replyby.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, PROGRESS_DAYS,
  typeKind, extensionKind, rowStatus, rowVerdict, TYPES,
} from "./replyby.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `민원 ${NF.format(s.stats.rows)}건 · 기한 내 ${NF.format(s.stats.onTime)} · 지연 ${NF.format(s.stats.late)} · 기한 초과 ${NF.format(s.stats.overrun)} · 진행 중 ${NF.format(s.stats.open)} · 규칙 ${s.ruleDate}`,
    empty: "민원 처리대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 민원명(또는 민원ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 접수·처리 기록과 대장이 맞는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      type_unknown: { title: () => "민원 유형을 읽을 수 없습니다", text: (d) => `${NF.format(d.n)}건의 유형이 “${d.sample || "—"}”입니다. 질의-법령·질의-제도·건의·고충·기타·법정 가운데 하나로 적어야 기한을 셀 수 있습니다.` },
      term_missing: { title: () => "법정민원의 처리기간이 없습니다", text: (d) => `${NF.format(d.n)}건은 법정민원인데 처리기간이 적히지 않았습니다. 관계 법령이 정한 기간을 적어 주세요.` },
      term_mismatch: { title: () => "기간이 유형과 다릅니다", text: (d) => `${NF.format(d.n)}건에 적힌 기간이 그 유형의 기간과 다릅니다: ${d.sample || "—"}. 질의-법령은 14일, 질의-제도·고충은 7일, 건의는 14일, 기타는 즉시입니다.` },
      received_missing: { title: () => "접수일이 없습니다", text: (d) => `${NF.format(d.n)}건에 접수일이 없습니다. 기한은 접수한 날부터 세므로, 접수일이 없으면 아무것도 셀 수 없습니다.` },
      ext_order: { title: () => "2차 연장만 있고 1차 연장이 없습니다", text: (d) => `${NF.format(d.n)}건은 2차 연장이 적혔는데 1차 연장 기록이 없습니다. 연장은 차례대로 한 번씩만 합니다.` },
      ext_forbidden: { title: () => "연장할 수 없는 사유로 연장했습니다", text: (d) => `${NF.format(d.n)}건의 연장 사유가 “${d.sample || "—"}”입니다. 단순 업무과중, 담당자 지정 지연·부재는 연장 사유가 될 수 없습니다.` },
      ext_reason: { title: () => "연장 사유가 불명확합니다", text: (d) => `${NF.format(d.n)}건의 연장에 사유가 적히지 않았거나 알아볼 수 없습니다: ${d.sample || "—"}. 관계 기관 협조·사실관계 확인·천재지변 같은 사유를 적어야 합니다.` },
      ext_range: { title: () => "연장이 처리기간을 넘습니다", text: (d) => `${NF.format(d.n)}건의 연장이 ${NF.format(d.sample || 0)}일로, 그 민원의 처리기간(${NF.format(d.base || 0)}일)을 넘습니다. 연장은 처리기간의 범위에서만 할 수 있습니다.` },
      ext_notice: { title: () => "연장을 알린 기록이 없습니다", text: (d) => `${NF.format(d.n)}건은 연장했는데 사유와 처리완료 예정일을 알린 날짜가 없습니다. 연장하면 지체 없이 문서로 알려야 합니다.` },
      ext_consent: { title: () => "2차 연장에 민원인 동의가 없습니다", text: (d) => `${NF.format(d.n)}건은 2차 연장인데 민원인의 동의가 확인되지 않습니다. 두 번째 연장은 동의를 받아야 합니다.` },
      hold_late: { title: () => "보완 요구가 늦었습니다", text: (d) => `${NF.format(d.n)}건은 접수한 뒤 ${NF.format(d.days || 0)}일 만에 보완을 요구했습니다. 보완 요구는 접수한 때부터 8근무시간 이내에 해야 합니다.` },
      hold_unclear: { title: () => "보완 기록을 읽을 수 없습니다", text: (d) => `${NF.format(d.n)}건의 보완 기록 “${d.sample || "—"}”에서 요구일·완료일을 알 수 없습니다. 두 날짜를 적어야 처리기간에서 뺄 수 있습니다.` },
      late: { title: () => "기한을 넘겨 처리했습니다", text: (d) => `${NF.format(d.n)}건은 기한을 ${NF.format(d.days || 0)}일 넘겨 처리했습니다. 넘긴 기간이 처리기간에서 빠지는 사유가 있었는지 확인하세요.` },
      overrun: { title: () => "기한이 지났는데 처리되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 기한을 ${NF.format(d.days || 0)}일 넘겼는데 처리일이 없습니다. 연장·보완으로 기한을 다시 계산했는지 확인하고, 아니면 지금 처리해야 합니다.` },
      notify_missing: { title: () => "처리 결과를 알린 기록이 없습니다", text: (d) => `${NF.format(d.n)}건은 처리했는데 결과를 알린 날짜가 없습니다. 처리 결과는 민원인에게 알려야 합니다.` },
      notify_before: { title: () => "통지일이 처리일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건은 결과 통지일이 처리일보다 앞섭니다. 날짜를 확인하세요.` },
      result_missing: { title: () => "처리 결과가 적히지 않았습니다", text: (d) => `${NF.format(d.n)}건은 처리일은 있는데 결과(수용·기각·각하·이송 등)가 적히지 않았습니다.` },
      progress_missing: { title: () => "30일이 지났는데 진행 통지가 없습니다", text: (d) => `${NF.format(d.n)}건은 접수한 지 ${NF.format(d.days || 0)}일이 지났는데 진행상황을 알린 기록이 없습니다. 30일이 지나면 30일마다 알려야 합니다.` },
      id_missing: { title: () => "민원ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 민원ID가 없습니다. 지적과 민원을 맞추려면 접수번호가 필요합니다.` },
      assigned_missing: { title: () => "담당 지정일이 없습니다", text: (d) => `${NF.format(d.n)}건에 담당 지정일이 없습니다. 누가 언제 맡았는지 남겨야 처리 책임을 물을 수 있습니다.` },
      assigned_late: { title: () => "담당 배정이 늦었습니다", text: (d) => `${NF.format(d.n)}건은 접수한 뒤 ${NF.format(d.days || 0)}일 만에 담당이 정해졌습니다. 미루는 사이 처리기간은 그대로 흐릅니다.` },
      id_dup: { title: () => "민원ID가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 ID를 씁니다. 민원마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 기록과 대장을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      term: "민원 유형을 하나로 정하고, 그 유형의 기간(질의-법령 14일·질의-제도 7일·건의 14일·고충 7일·기타 즉시)대로 적습니다. 법정민원은 법령의 기간을 적습니다.",
      extension: "연장 사유를 관계 기관 협조·사실관계 확인·천재지변처럼 법이 정한 사유로 바꾸고, 처리기간을 넘지 않게 한 번씩만 적습니다.",
      extnotice: "연장할 때마다 사유와 처리완료 예정일을 민원인에게 문서로 알린 날짜를 적고, 2차 연장에는 민원인 동의를 남깁니다.",
      hold: "보완을 요구하면 접수한 때부터 8근무시간 이내에 요구하고, 요구일과 완료일을 적어 처리기간에서 뺍니다.",
      deadline: "기한을 넘긴 민원은 넘긴 까닭을 적고, 아직 처리하지 않은 민원은 오늘 처리하거나 연장·보완으로 기한을 다시 계산합니다.",
      notify: "처리한 민원은 결과와 통지일을 적습니다. 결과를 알리지 않으면 처리하지 않은 것과 같습니다.",
      progress: "접수한 지 30일이 지난 민원은 진행상황과 처리완료 예정일을 30일마다 알리고 그 날짜를 적습니다.",
      intake: "접수번호와 접수일, 담당 지정일을 빠짐없이 적습니다. 접수일이 없으면 기한을 셀 수 없습니다.",
    },
    report: (r) => [
      `민원 ${NF.format(r.stats.rows)}건의 유형별 기한, 연장 요건, 연장 동의·통지, 보완 처리, 기한 준수, 결과 통지, 30일 진행 통지, 접수·배정을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `기한 안에 처리된 민원은 ${NF.format(r.stats.onTime)}건, 기한을 넘겨 처리된 민원은 ${NF.format(r.stats.late)}건, 기한이 지났는데 처리되지 않은 민원은 ${NF.format(r.stats.overrun)}건, 아직 기한이 남은 민원은 ${NF.format(r.stats.open)}건입니다. 연장이 있는 민원은 ${NF.format(r.stats.extended)}건, 보완이 있는 민원은 ${NF.format(r.stats.held)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 적힌 날짜가 사실인지, 민원인이 실제로 동의했는지, 처리기간에서 빼야 할 기간이 더 있는지는 판정하지 못합니다. 기준은 「민원 처리에 관한 법률」 제18조와 같은 법 시행령 제14조~제17조(유형별 처리기간), 제20조(산입하지 않는 기간), 제21조(연장·동의·통지), 제23조(30일 진행 통지), 제24조(8근무시간 내 보완 요구)입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “연장 위법”이면 연장 사유가 법에 없고, “지연”·“초과”면 처리일이 기한을 넘겼거나 아직 처리되지 않았습니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 실제 기록과 대조",
      partial: "기한을 넘긴 민원이 있는 대장 — 점수가 낮은 민원부터",
      poor: "먼저 기한을 다시 볼 민원이 많은 대장 — 연장·통지·처리",
    },
    headers: { row: "행", doc: "민원", type: "유형", due: "기한", state: "처리", verdict: "판정" },
    verdict: {
      ok: "기한 내", notype: "유형 불명", nointake: "접수일 없음", noterm: "기간 없음", term: "기간 불일치",
      extforbidden: "연장 위법", extconsent: "동의 없음", extnotice: "연장 미통지", holdlate: "보완 지연",
      late: "지연", overrun: "기한 초과", nonotify: "결과 미통지",
    },
    state: { onTime: "기한 내", late: "지연", overrun: "초과", open: "진행 중", unknown: "셈 불가" },
    days: (n, state) => (state === "open" ? `D-${NF.format(n)}` : state === "overrun" ? `+${NF.format(n)}일` : state === "late" ? `+${NF.format(n)}일` : "—"),
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} petitions · on time ${NF.format(s.stats.onTime)} · late ${NF.format(s.stats.late)} · overdue ${NF.format(s.stats.overrun)} · open ${NF.format(s.stats.open)} · rules ${s.ruleDate}`,
    empty: "Waiting for a petition register.",
    noDoc: "No register to check.",
    badHeader: "No petition (or case ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the register against the actual intake and decision records.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      type_unknown: { title: () => "The type cannot be read", text: (d) => `${NF.format(d.n)} petitions give “${d.sample || "—"}”. Write question (law), question (procedure), suggestion, grievance, other or statutory so the term can be counted.` },
      term_missing: { title: () => "A statutory petition has no term", text: (d) => `${NF.format(d.n)} statutory petitions give no term. Write the period the governing law sets.` },
      term_mismatch: { title: () => "The term does not match the type", text: (d) => `${NF.format(d.n)} petitions state a term that differs from their type: ${d.sample || "—"}. Question (law) is 14 days, question (procedure) and grievance 7, suggestion 14, other immediately.` },
      received_missing: { title: () => "No received date", text: (d) => `${NF.format(d.n)} petitions have no received date. The clock starts on that day, so nothing else can be counted.` },
      ext_order: { title: () => "A second extension without a first", text: (d) => `${NF.format(d.n)} petitions log a second extension with no first. Extensions go one at a time, in order.` },
      ext_forbidden: { title: () => "Extended on a ground the law forbids", text: (d) => `${NF.format(d.n)} petitions give “${d.sample || "—"}” as the ground. General workload, delayed assignment or an absent officer cannot justify an extension.` },
      ext_reason: { title: () => "The extension ground is unclear", text: (d) => `${NF.format(d.n)} extensions give no readable ground: ${d.sample || "—"}. State cooperation with another agency, fact-finding or a disaster.` },
      ext_range: { title: () => "The extension exceeds the term", text: (d) => `${NF.format(d.n)} extensions run ${NF.format(d.sample || 0)} days, longer than the term of ${NF.format(d.base || 0)} days. An extension stays within the term.` },
      ext_notice: { title: () => "No notice of the extension", text: (d) => `${NF.format(d.n)} petitions were extended with no date on which the petitioner was told the ground and the expected completion. That notice must follow at once, in writing.` },
      ext_consent: { title: () => "A second extension without consent", text: (d) => `${NF.format(d.n)} petitions have a second extension with no petitioner consent recorded. The second extension requires it.` },
      hold_late: { title: () => "The supplement request came late", text: (d) => `${NF.format(d.n)} petitions had a supplement requested ${NF.format(d.days || 0)} days after intake. It must be requested within eight working hours of intake.` },
      hold_unclear: { title: () => "The supplement cannot be read", text: (d) => `${NF.format(d.n)} supplement records (“${d.sample || "—"}”) give no request and completion date. Both are needed to take the period out of the term.` },
      late: { title: () => "Decided after the deadline", text: (d) => `${NF.format(d.n)} petitions were decided ${NF.format(d.days || 0)} days past their deadline. Check whether a period that does not count had elapsed.` },
      overrun: { title: () => "Past the deadline and still open", text: (d) => `${NF.format(d.n)} petitions are ${NF.format(d.days || 0)} days past their deadline with no decision date. Check whether an extension or supplement moved the deadline; if not, decide them now.` },
      notify_missing: { title: () => "The result was not notified", text: (d) => `${NF.format(d.n)} petitions were decided with no date on which the result was sent. The petitioner must be told.` },
      notify_before: { title: () => "Notified before the decision", text: (d) => `${NF.format(d.n)} petitions were notified before they were decided. Check the dates.` },
      result_missing: { title: () => "No result recorded", text: (d) => `${NF.format(d.n)} petitions have a decision date but no result (accepted, rejected, dismissed, transferred).` },
      progress_missing: { title: () => "Past 30 days with no progress notice", text: (d) => `${NF.format(d.n)} petitions are ${NF.format(d.days || 0)} days old with no progress notice recorded. From 30 days, it is sent every 30 days.` },
      id_missing: { title: () => "No case ID", text: (d) => `${NF.format(d.n)} petitions have no ID. A case number is needed to line findings up with petitions.` },
      assigned_missing: { title: () => "No assignment date", text: (d) => `${NF.format(d.n)} petitions do not say who took them and when. Record it so responsibility is clear.` },
      assigned_late: { title: () => "Assigned late", text: (d) => `${NF.format(d.n)} petitions were assigned ${NF.format(d.days || 0)} days after intake. The term runs while they wait.` },
      id_dup: { title: () => "Case IDs overlap", text: (d) => `${NF.format(d.n)} petitions share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the register against the records.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      term: "Settle the petition type and write the term that goes with it (question (law) 14 days, question (procedure) 7, suggestion 14, grievance 7, other immediately), and the statutory period where a law sets it.",
      extension: "Give extensions a ground the law allows — cooperation, fact-finding, a disaster — and keep each one within the term, one at a time.",
      extnotice: "Record the date the petitioner was told the ground and expected completion, and keep their consent for a second extension.",
      hold: "Request any supplement within eight working hours of intake and record both dates so the period can be taken out of the term.",
      deadline: "For petitions decided late, record why; for open ones, decide them today or recompute the deadline with an extension or supplement.",
      notify: "Record the result and the date it was sent. An unnotified decision is not a completed one.",
      progress: "Tell the petitioner the progress and expected completion every 30 days past intake, and record the date.",
      intake: "Record the case number, received date and assignment date every time. Without a received date the term cannot be counted.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} petitions were judged on their type term, extension grounds, extension consent and notice, supplement handling, on-time decision, result notice, 30-day progress notice and intake against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.onTime)} were decided on time, ${NF.format(r.stats.late)} late, ${NF.format(r.stats.overrun)} are past their deadline and open, and ${NF.format(r.stats.open)} are still within their deadline. ${NF.format(r.stats.extended)} were extended and ${NF.format(r.stats.held)} had a supplement.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the register says. It cannot judge whether the dates are true, whether the petitioner really consented, or whether more periods should have been excluded. The basis is Article 18 of the Petitions Act and Articles 14–17 (terms by type), 20 (periods not counted), 21 (extension, consent, notice), 23 (30-day progress notice) and 24 (supplement within eight working hours) of its Enforcement Decree. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Extension forbidden” means the ground is not one the law allows; “late” and “overdue” mean the decision came after the deadline or has not come.` : "—"),
    band: {
      ready: "A register fit to leave as it is — what remains is checking the records",
      partial: "Petitions past their deadline — start with the lowest score",
      poor: "Many petitions need their deadline revisited — extension, notice, decision",
    },
    headers: { row: "Row", doc: "Petition", type: "Type", due: "Deadline", state: "Decision", verdict: "Verdict" },
    verdict: {
      ok: "on time", notype: "no type", nointake: "no intake", noterm: "no term", term: "term mismatch",
      extforbidden: "extension forbidden", extconsent: "no consent", extnotice: "extension unnotified", holdlate: "supplement late",
      late: "late", overrun: "overdue", nonotify: "result unnotified",
    },
    state: { onTime: "on time", late: "late", overrun: "overdue", open: "open", unknown: "not countable" },
    days: (n, state) => (state === "open" ? `D-${NF.format(n)}` : state === "overrun" || state === "late" ? `+${NF.format(n)}` : "—"),
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const ext1 = extensionKind(row.ext1Raw);
  const ext2 = extensionKind(row.ext2Raw);
  const st = rowStatus(row, state.todayUtc);
  const elapsed = st.received ? (st.done ? Math.round((st.done - st.received) / 86400000) : Math.round((state.todayUtc - st.received) / 86400000)) : 0;
  return {
    extension: ext1.present || ext2.present,
    deadline: st.state === "late" || st.state === "overrun",
    progress: st.received ? elapsed >= PROGRESS_DAYS && !/^(예|유|있음|yes|y)$/i.test(String(row.progressRaw || "").trim()) : false,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const st = rowStatus(row, state.todayUtc);
    const verdict = rowVerdict(row, state.todayUtc);
    const kind = typeKind(row.typeRaw);
    const docText = row.doc ? (row.doc.length > 34 ? row.doc.slice(0, 34) + "…" : row.doc) : "—";
    const typeText = kind ? TYPES[kind][EN ? "en" : "ko"] : (row.typeRaw || "—");
    const due = st.due ? `${String(st.due.getUTCMonth() + 1).padStart(2, "0")}-${String(st.due.getUTCDate()).padStart(2, "0")}` : t.noDate;
    const stateText = st.done ? `${st.done.getUTCFullYear()}-${String(st.done.getUTCMonth() + 1).padStart(2, "0")}-${String(st.done.getUTCDate()).padStart(2, "0")}` : t.state[st.state];
    const cells = [
      [`${row.i}. ${docText}`, ""],
      [typeText, kind ? "" : "bad"],
      [due, st.due ? "" : "bad"],
      [stateText, st.state === "late" || st.state === "overrun" ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Petition register — ReplyBy" : "민원 처리대장 — ReplyBy"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("replyby-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("replyby-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
