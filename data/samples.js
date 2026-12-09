/* 표본 — 모두 가상 기관(한빛구청 민원지원과)의 가상 민원 처리대장입니다. 실존 사건과 관계가 없습니다. */

const BAD_KO = `민원ID,민원명,민원유형,접수일,처리기간,담당지정일,1차연장,2차연장,보완,처리일,통지일,진행통지,처리결과
MV-01,건축법 해석 질의,질의-법령,2026-11-02,14일,2026-11-02,관계기관 협조 7일 · 통지 2026-11-10,,,2026-11-25,2026-11-26,아니오,회신 완료
MV-02,도로 점용 허가 제도 문의,질의-제도,2026-11-10,14일,,,,,,,아니오,-
MV-03,공원 소음 고충,고충,2026-10-20,7일,2026-10-20,단순 업무과중 7일,,,2026-11-05,,예,처리 완료
MV-04,재개발 구역 지정 건의,건의,2026-10-01,14일,2026-10-01,사실관계 확인 14일 · 통지 2026-10-12,사실관계 확인 14일,,2026-11-26,2026-11-27,아니오,검토 결과 회신
MV-05,식품영업 신고,법정,2026-11-20,10일,2026-11-21,,,요구 2026-11-21 · 완료 2026-11-28,2026-12-02,2026-12-02,아니오,수리
MV-06,가로등 수리 요청,기타,2026-12-09,즉시,2026-12-09,,,,,,아니오,-`;

const CLEAN_KO = `민원ID,민원명,민원유형,접수일,처리기간,담당지정일,1차연장,2차연장,보완,처리일,통지일,진행통지,처리결과
CV-01,건축법 해석 질의,질의-법령,2026-11-02,14일,2026-11-02,관계기관 협조 7일 · 통지 2026-11-10,,,2026-11-20,2026-11-20,아니오,회신 완료
CV-02,도로 점용 제도 문의,질의-제도,2026-11-10,7일,2026-11-10,,,,2026-11-14,2026-11-14,아니오,회신 완료
CV-03,공원 소음 고충,고충,2026-10-20,7일,2026-10-20,현장 확인 7일 · 통지 2026-10-23,,,2026-11-02,2026-11-02,예,처리 완료
CV-04,재개발 구역 지정 건의,건의,2026-10-01,14일,2026-10-01,사실관계 확인 14일 · 통지 2026-10-12,민원인 동의 · 사실관계 확인 14일 · 통지 2026-11-02,,2026-11-10,2026-11-10,예,검토 결과 회신
CV-05,식품영업 신고,법정,2026-11-20,10일,2026-11-20,,,요구 2026-11-21 · 완료 2026-11-28,2026-12-02,2026-12-02,아니오,수리
CV-06,가로등 수리 요청,기타,2026-12-09,즉시,2026-12-09,,,,2026-12-09,2026-12-09,아니오,처리 완료`;

const BAD_EN = `Case ID,Petition,Type,Received,Term,Assigned,Extension 1,Extension 2,Supplement,Decided,Notified,Progress notice,Result
MV-01,Question on the Building Act,Question (law),2026-11-02,14 days,2026-11-02,Cooperation with another agency 7 days · notice 2026-11-10,,,2026-11-25,2026-11-26,No,Reply sent
MV-02,Question on the road occupancy procedure,Question (procedure),2026-11-10,14 days,,,,,,,No,-
MV-03,Noise complaint about a park,Grievance,2026-10-20,7 days,2026-10-20,General workload 7 days,,,2026-11-05,,Yes,Handled
MV-04,Suggestion on a redevelopment zone,Suggestion,2026-10-01,14 days,2026-10-01,Fact-finding 14 days · notice 2026-10-12,Fact-finding 14 days,,2026-11-26,2026-11-27,No,Reply sent
MV-05,Food business notification,Statutory,2026-11-20,10 days,2026-11-21,,,Requested 2026-11-21 · completed 2026-11-28,2026-12-02,2026-12-02,No,Accepted
MV-06,Street light repair request,Other,2026-12-09,immediate,2026-12-09,,,,,,No,-`;

const CLEAN_EN = `Case ID,Petition,Type,Received,Term,Assigned,Extension 1,Extension 2,Supplement,Decided,Notified,Progress notice,Result
CV-01,Question on the Building Act,Question (law),2026-11-02,14 days,2026-11-02,Cooperation with another agency 7 days · notice 2026-11-10,,,2026-11-20,2026-11-20,No,Reply sent
CV-02,Question on the road occupancy procedure,Question (procedure),2026-11-10,7 days,2026-11-10,,,,2026-11-14,2026-11-14,No,Reply sent
CV-03,Noise complaint about a park,Grievance,2026-10-20,7 days,2026-10-20,Site inspection 7 days · notice 2026-10-23,,,2026-11-02,2026-11-02,Yes,Handled
CV-04,Suggestion on a redevelopment zone,Suggestion,2026-10-01,14 days,2026-10-01,Fact-finding 14 days · notice 2026-10-12,Petitioner consent · fact-finding 14 days · notice 2026-11-02,,2026-11-10,2026-11-10,Yes,Reply sent
CV-05,Food business notification,Statutory,2026-11-20,10 days,2026-11-20,,,Requested 2026-11-21 · completed 2026-11-28,2026-12-02,2026-12-02,No,Accepted
CV-06,Street light repair request,Other,2026-12-09,immediate,2026-12-09,,,,2026-12-09,2026-12-09,No,Handled`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
