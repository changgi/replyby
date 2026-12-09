import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, dayDiff, addDays, parseDays,
  typeKind, extensionKind, holdKind, yesKind, computeDue, rowStatus, rowVerdict,
  gradeOf, bandOf, toCsv, AXES, VERSION, RULE_DATE, PROGRESS_DAYS, TYPES,
} from "../assets/replyby.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"관계기관 협조 7일, 통지",MV-01,14일', ",")).toEqual(["관계기관 협조 7일, 통지", "MV-01", "14일"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("민원명\t민원ID\n공원 소음 고충\tMV-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("MV-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("접수번호,제목,종류,접수일자,법정처리기간,배정일,1연장,2연장,보완요구,완료일,결과통지일,진행상황,결과\nMV-09,시험 민원,질의-법령,2026-11-02,14일,2026-11-02,,,,2026-11-20,2026-11-20,아니오,회신");
    expect(t.rows[0].id).toBe("MV-09");
    expect(t.rows[0].doc).toBe("시험 민원");
    expect(t.rows[0].typeRaw).toBe("질의-법령");
    expect(t.rows[0].notifiedRaw).toBe("2026-11-20");
  });
});

describe("값 해석", () => {
  it("민원 유형을 가른다", () => {
    expect(typeKind("질의-법령")).toBe("q_law");
    expect(typeKind("법령 해석")).toBe("q_law");
    expect(typeKind("질의-제도")).toBe("q_proc");
    expect(typeKind("건의")).toBe("sug");
    expect(typeKind("고충")).toBe("grv");
    expect(typeKind("기타")).toBe("etc");
    expect(typeKind("법정")).toBe("stat");
    expect(typeKind("식품영업 신고")).toBe("stat");
    expect(typeKind("")).toBeNull();
    expect(typeKind("모름")).toBeNull();
  });
  it("기간을 일수로 읽는다", () => {
    expect(parseDays("14일")).toBe(14);
    expect(parseDays("7 days")).toBe(7);
    expect(parseDays("즉시")).toBe(0);
    expect(parseDays("immediate")).toBe(0);
    expect(parseDays("")).toBeNull();
    expect(parseDays("없음")).toBeNull();
  });
  it("날짜를 UTC로 읽는다", () => {
    const d = parseDate("2026-11-02");
    expect(d.getUTCFullYear()).toBe(2026);
    expect(d.getUTCMonth()).toBe(10);
    expect(parseDate("2026년 11월 2일")).not.toBeNull();
    expect(parseDate("2026-13-02")).toBeNull();
    expect(parseDate("—")).toBeNull();
  });
  it("날짜를 더하고 뺀다", () => {
    expect(dayDiff(parseDate("2026-11-02"), parseDate("2026-11-23"))).toBe(21);
    expect(addDays(parseDate("2026-11-02"), 21).toISOString().slice(0, 10)).toBe("2026-11-23");
  });
  it("연장 사유·일수·통지일을 가른다", () => {
    const ok = extensionKind("관계기관 협조 7일 · 통지 2026-11-10");
    expect(ok.present).toBe(true);
    expect(ok.days).toBe(7);
    expect(ok.reason).toBe("valid");
    expect(ok.noticeDate.toISOString().slice(0, 10)).toBe("2026-11-10");
    const bad = extensionKind("단순 업무과중 7일");
    expect(bad.reason).toBe("forbidden");
    expect(bad.forbidden).toBe(true);
    const vague = extensionKind("7일");
    expect(vague.reason).toBe("unclear");
    expect(extensionKind("").present).toBe(false);
  });
  it("2차 연장의 동의를 읽는다", () => {
    expect(extensionKind("민원인 동의 · 사실관계 확인 14일 · 통지 2026-11-02").consent).toBe(true);
    expect(extensionKind("사실관계 확인 14일").consent).toBe(false);
  });
  it("보완 요구·완료일로 산입 제외 기간을 센다", () => {
    const h = holdKind("요구 2026-11-21 · 완료 2026-11-28");
    expect(h.present).toBe(true);
    expect(h.days).toBe(7);
    expect(h.requested.toISOString().slice(0, 10)).toBe("2026-11-21");
    expect(holdKind("5일").days).toBe(5);
    expect(holdKind("").present).toBe(false);
  });
  it("진행 통지 표시를 읽는다", () => {
    expect(yesKind("예")).toBe(true);
    expect(yesKind("통지함")).toBe(true);
    expect(yesKind("아니오")).toBe(false);
    expect(yesKind("")).toBe(false);
  });
});

describe("기한 계산", () => {
  it("유형별 기본 기간으로 기한을 낸다", () => {
    const r = row("민원ID,민원명,민원유형,접수일\nMV-1,질의,질의-법령,2026-11-02");
    const d = computeDue(r);
    expect(TYPES[d.kind].days).toBe(14);
    expect(d.due.toISOString().slice(0, 10)).toBe("2026-11-16");
  });
  it("법정민원은 적힌 기간을 쓴다", () => {
    const r = row("민원ID,민원명,민원유형,접수일,처리기간\nMV-1,신고,법정,2026-11-20,10일");
    expect(computeDue(r).due.toISOString().slice(0, 10)).toBe("2026-11-30");
  });
  it("연장과 보완 기간을 더한다", () => {
    const r = row("민원ID,민원명,민원유형,접수일,1차연장,2차연장,보완\nMV-1,건의,건의,2026-10-01,사실관계 확인 14일,민원인 동의 · 사실관계 확인 14일,요구 2026-11-01 · 완료 2026-11-05");
    const d = computeDue(r);
    expect(d.due.toISOString().slice(0, 10)).toBe("2026-11-16");
  });
  it("처리일과 기한으로 지연을 가른다", () => {
    const late = row("민원ID,민원명,민원유형,접수일,처리일\nMV-1,질의,질의-법령,2026-11-02,2026-11-25");
    const st = rowStatus(late, parseDate("2026-12-09"));
    expect(st.state).toBe("late");
    expect(st.days).toBe(9);
    const onTime = row("민원ID,민원명,민원유형,접수일,처리일\nMV-1,질의,질의-법령,2026-11-02,2026-11-16");
    expect(rowStatus(onTime, parseDate("2026-12-09")).state).toBe("onTime");
    const over = row("민원ID,민원명,민원유형,접수일\nMV-1,질의,질의-법령,2026-11-02");
    expect(rowStatus(over, parseDate("2026-12-09")).state).toBe("overrun");
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69)).toBe("poor");
  });
  it("신호 여덟의 합이 100점", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES).toHaveLength(8);
  });
  it("갖춘 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.band).toBe("ready");
    expect(r.findings).toHaveLength(0);
    expect(r.stats.onTime).toBe(6);
    expect(r.stats.late).toBe(0);
    expect(r.stats.overrun).toBe(0);
  });
  it("손본 표본은 기한을 넘긴 행을 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBeLessThan(80);
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("late");
    expect(codes).toContain("overrun");
    expect(codes).toContain("ext_forbidden");
    expect(codes).toContain("ext_consent");
    expect(codes).toContain("ext_notice");
    expect(codes).toContain("term_mismatch");
    expect(codes).toContain("progress_missing");
    const late = r.findings.find((f) => f.code === "late");
    expect(late.rows).toEqual([1, 3, 4]);
    expect(r.findings.find((f) => f.code === "overrun").rows).toEqual([2]);
  });
  it("영문 표본도 같은 구조로 판정된다", () => {
    const bad = run(SAMPLE_BAD_EN);
    const clean = run(SAMPLE_CLEAN_EN);
    expect(bad.ok).toBe(true);
    expect(clean.score).toBe(100);
    expect(bad.findings.length).toBeGreaterThan(5);
  });
  it("2차 연장에 동의가 없으면 높음으로 짚는다", () => {
    const t = "민원ID,민원명,민원유형,접수일,1차연장,2차연장\nMV-1,건의,건의,2026-10-01,사실관계 확인 14일 · 통지 2026-10-05,사실관계 확인 10일";
    const f = run(t).findings.find((x) => x.code === "ext_consent");
    expect(f.severity).toBe("high");
    expect(f.rows).toEqual([1]);
  });
  it("업무과중 연장은 위법으로 짚는다", () => {
    const t = "민원ID,민원명,민원유형,접수일,1차연장\nMV-1,고충,고충,2026-10-01,담당자 부재 7일";
    const f = run(t).findings.find((x) => x.code === "ext_forbidden");
    expect(f).toBeTruthy();
    expect(f.severity).toBe("high");
  });
  it("30일이 지나면 진행 통지를 요구한다", () => {
    const t = "민원ID,민원명,민원유형,접수일,처리일,통지일\nMV-1,질의,질의-법령,2026-06-01,2026-07-20,2026-07-20";
    const f = run(t).findings.find((x) => x.code === "progress_missing");
    expect(f).toBeTruthy();
    expect(PROGRESS_DAYS).toBe(30);
    const ok = run("민원ID,민원명,민원유형,접수일,처리일,통지일,진행통지\nMV-1,질의,질의-법령,2026-06-01,2026-06-10,2026-06-10,예");
    expect(ok.findings.map((x) => x.code)).not.toContain("progress_missing");
  });
  it("보완 요구가 하루를 넘으면 짚는다", () => {
    const t = "민원ID,민원명,민원유형,접수일,처리기간,보완\nMV-1,신고,법정,2026-11-20,10일,요구 2026-11-25 · 완료 2026-11-28";
    const f = run(t).findings.find((x) => x.code === "hold_late");
    expect(f).toBeTruthy();
    expect(f.data.days).toBe(5);
  });
  it("접수일이 없으면 셀 수 없다고 남긴다", () => {
    const t = "민원ID,민원명,민원유형\nMV-1,질의,질의-법령";
    const r = run(t);
    expect(r.findings.map((f) => f.code)).toContain("received_missing");
    expect(r.rowScore[0].score).toBeLessThan(90);
  });
});

describe("행 판정과 내보내기", () => {
  it("행 판정 이름", () => {
    const today = parseDate("2026-12-09");
    expect(rowVerdict(row("민원ID,민원명,민원유형,접수일,처리일,통지일\nMV-1,질의,질의-법령,2026-11-02,2026-11-10,2026-11-10"), today)).toBe("ok");
    expect(rowVerdict(row("민원ID,민원명,민원유형,접수일,처리일,통지일\nMV-1,질의,질의-법령,2026-11-02,2026-11-25,2026-11-25"), today)).toBe("late");
    expect(rowVerdict(row("민원ID,민원명,민원유형,접수일\nMV-1,질의,질의-법령,2026-11-02"), today)).toBe("overrun");
    expect(rowVerdict(row("민원ID,민원명,민원유형,접수일,1차연장\nMV-1,고충,고충,2026-11-02,업무과중 7일"), today)).toBe("extforbidden");
  });
  it("CSV로 다시 낸다", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r);
    expect(csv.split("\n")[0]).toContain("민원ID");
    expect(csv.trim().split("\n")).toHaveLength(7);
    const en = toCsv(r, "en");
    expect(en.split("\n")[0]).toContain("Case ID");
  });
  it("버전과 규칙 날짜", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RULE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
