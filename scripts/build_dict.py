#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ReplyBy 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "ReplyBy — was this petition answered on time",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Was this petition answered on time",
        "og:description": "Type terms, extension grounds, consent and notice, supplements, deadline, result notice and the 30-day progress notice in eight signals. The register is never sent.",
        "twitter:title": "ReplyBy — was this petition answered on time",
        "twitter:description": "Extensions on workload grounds, a second extension without consent and cases past 30 days with no notice, caught case by case.",
        "description": "Judge a petition register on type terms, extension grounds, consent and notice, supplements, deadline, result notice and the 30-day progress notice in eight signals, and see which petitions need another look. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "ReplyBy 홈": "ReplyBy home",
    "민원 처리기한 관리": "Petition deadlines",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "민원 목록": "Petitions",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "민원 처리대장 넣기로 바로 가기": "Skip to the petition register input",
    # ── 히어로 ──
    "이 민원,": "Was this petition",
    "기한 안에 답했나": "answered on time",
    "민원 처리대장의 민원마다 유형에 맞는 기한, 연장 사유와 동의·통지, 보완 처리, 기한 준수, 결과 통지, 30일 진행 통지, 접수·배정을 여덟 신호로 판정합니다. 업무과중으로 연장한 민원, 민원인 동의 없는 2차 연장, 보완을 다음 날에야 요구한 건, 30일이 지나도 진행 통지가 없는 건을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every petition in a register, ReplyBy judges eight signals: the term its type allows, extension grounds, consent and notice, supplement handling, whether it was decided on time, result notice, the 30-day progress notice, and intake. Petitions extended on workload grounds, a second extension with no petitioner consent, a supplement requested the next day and cases past 30 days with no progress notice are listed with row numbers and an order to fix. The register is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own register",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 민원": "sample petitions",
    "지적": "findings",
    "지적 9건": "9 findings",
    "전송": "sent",
    "표본 · 한빛구청 2026년 민원 처리대장": "Sample · Hanbit District Office, 2026 petition register",
    "표본 민원 처리대장 판정 요약": "Sample petition register verdict summary",
    "6행 · 13열 · 2026-12-09 기준": "6 rows · 13 columns · as of 2026-12-09",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "기한 산정": "Term",
    "연장 요건": "Extension grounds",
    "기한 준수": "On time",
    "진행 통지": "Progress notice",
    "민원": "Petition",
    "유형": "Type",
    "기한": "Deadline",
    "건축법 해석 질의": "Building Act question",
    "질의": "Question",
    "지연": "Late",
    "도로 점용 문의": "Road occupancy question",
    "초과": "Overdue",
    "공원 소음 고충": "Park noise complaint",
    "고충": "Grievance",
    "연장": "Extended",
    "기한 내": "On time",
    "기한 내 1/6": "On time 1/6",
    "연장 3/6": "Extended 3/6",
    # ── 01 대장 ──
    "01 — 대장": "01 — Register",
    "민원마다 한 줄이면 됩니다": "One line per petition is enough",
    "머리글 한 줄과 민원 한 건마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 유형은 질의-법령·질의-제도·건의·고충·기타·법정 가운데 하나로 적고, 법정민원은 처리기간 칸에 관계 법령이 정한 기간을 적습니다. 연장은 “관계기관 협조 7일 · 통지 2026-11-10”처럼 사유·일수·통지일을, 보완은 “요구 2026-11-21 · 완료 2026-11-28”처럼 두 날짜를 적어 주세요. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per petition. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write the type as question (law), question (procedure), suggestion, grievance, other or statutory; for a statutory petition, put the period its governing law sets in the term column. For an extension, give the ground, the days and the notice date — “cooperation with another agency 7 days · notice 2026-11-10”; for a supplement, give both dates — “requested 2026-11-21 · completed 2026-11-28”. The register is read inside the browser only.",
    "민원 처리대장": "Petition register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 기한을 넘긴 민원이 있는 대장": "Sample — a register with petitions past their deadline",
    "표본 — 기한을 지킨 대장": "Sample — a register that keeps its deadlines",
    "판정하기": "Check",
    "비우기": "Clear",
    "머리글 예 — 민원ID, 민원명, 민원유형, 접수일, 처리기간, 담당지정일, 1차연장, 2차연장, 보완, 처리일, 통지일, 진행통지, 처리결과. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case ID, petition, type, received, term, assigned, extension 1, extension 2, supplement, decided, notified, progress notice, result. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 대장은 기한을 지키고 있나": "Does this register keep its deadlines",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(적힌 날짜가 사실인지, 민원인이 실제로 동의했는지, 처리기간에 넣지 않은 기간이 더 있는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what the tool cannot see: whether the dates are true, whether the petitioner really consented, and whether more periods should have been left out of the term.",
    "처리기한 점수": "Deadline score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 민원 ──
    "03 — 민원": "03 — Petitions",
    "어느 민원부터 다시 볼까": "Which petition to look at first",
    "막대 하나가 민원 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 민원부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one petition and its length is that row's score. Fixing the lowest first lifts the whole register fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "Under 75",
    "민원 수": "Petitions",
    "행 평균": "Row average",
    "가장 낮은 행": "Lowest row",
    "90점 미만": "Under 90",
    "기한·연장·통지": "Deadline, extension, notice",
    "처리": "Decision",
    "문제 유형 필터": "Issue filter",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same register in again and record how the score and the number of flagged rows moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "민원마다 그 숫자가 나온 조건(민원 수, 적용한 유형별 기간과 그 근거)을 함께 적습니다. 이 보고서는 기한을 넘긴 까닭을 판정하지 않고, 사람이 다시 볼 민원과 자리를 정리할 뿐입니다.": "Every number is stated with the conditions that produced it — the number of petitions, the term applied to each type and its basis. This report does not judge why a deadline was missed; it sets out the petitions a person should look at again.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "기한은 유형이 정한다": "The type sets the term",
    "질의민원은 법령 해석을 구하면 14일, 제도·절차를 물으면 7일입니다. 건의민원은 14일, 고충민원은 7일, 기타민원은 즉시(3근무시간 이내)입니다. 법정민원의 기간은 관계 법령이 정하므로 대장에 적힌 기간을 그대로 씁니다. 보완·이송 등에 걸린 기간은 처리기간에 넣지 않으므로, 보완을 요구한 날부터 완료한 날까지를 기한 뒤로 밀어 계산합니다.": "A question about a law gets 14 days and one about a procedure 7. A suggestion gets 14 days, a grievance 7, and any other petition is handled immediately, within three working hours. A statutory petition follows the period its governing law sets, so the register's figure is used as written. Periods spent on a supplement or a transfer are not counted, so the days between the supplement request and its completion are pushed past the deadline.",
    "연장은 두 번까지, 사유가 있어야": "Two extensions at most, and only on a ground",
    "처리기간의 범위에서 한 차례, 그래도 어려우면 민원인의 동의를 받아 한 차례만 더 연장할 수 있습니다. 관계 기관 협조, 사실관계·현장 확인, 천재지변 같은 사유만 인정되고, 단순 업무과중이나 담당자 지정 지연·부재는 사유가 될 수 없습니다. 연장하면 사유와 처리완료 예정일을 지체 없이 문서로 알려야 하고, 접수한 날부터 30일이 지나도 처리되지 않으면 진행상황을 알려야 합니다.": "The term may be extended once, within its own length; if that is still not enough, it may be extended once more with the petitioner's consent. Only grounds such as cooperation with another agency, fact-finding or a site visit, or a disaster count — general workload, a delayed assignment or an absent officer do not. Every extension must be followed at once by written notice of the ground and expected completion, and a petition undecided 30 days after intake must have its progress reported.",
    "대장은 남지 않는다": "The register does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 민원이나 인물과 관계가 없습니다.": "A pasted register is read inside the browser and nothing is stored when the check ends. Reports and CSV files are created only when the user saves them. Every sample is a fictional register of a fictional office (Hanbit District Office) and has nothing to do with real petitions or people.",
    "이 도구는 대장에 적힌 글자만 셉니다. 적힌 날짜가 사실인지, 민원인이 실제로 연장에 동의했는지, 처리기간에서 빼야 할 기간이 더 있는지는 판정하지 못합니다. 민원 유형은 기관이 세부 지침으로 달리 정할 수 있고, 법정민원의 기간은 개별 법령을 따라야 합니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts what the register says. It cannot judge whether the dates are true, whether the petitioner really consented to an extension, or whether more periods should have been excluded. An office may set petition types differently in its own guidance, and a statutory petition follows its own law. A low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
    # ── 바닥글 ──
    "민원 처리대장의 민원마다 유형별 기한, 연장 사유·동의·통지, 보완 처리, 기한 준수, 결과 통지, 30일 진행 통지, 접수·배정을 여덟 신호로 판정하고 기한을 넘긴 민원을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every petition in a register on eight signals — the term its type allows, extension grounds, consent and notice, supplements, on-time decision, result notice, the 30-day progress notice and intake — and points out petitions past their deadline. It neither stores nor sends the register.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT Licence · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the register in your browser. Please turn on JavaScript.",
    "바닥글 링크": "Footer links",
}

(ROOT / "data/i18n-ko-en.json").write_text(
    json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"사전 {len(DICT)}키 → data/i18n-ko-en.json")
