/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 민원": "03 — Petitions",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"6행 · 13열 · 2026-12-09 기준": "6 rows · 13 columns · as of 2026-12-09",
"75–90점": "75–90",
"75점 미만": "Under 75",
"90점 미만": "Under 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"ReplyBy 홈": "ReplyBy home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT Licence · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "Lowest row",
"건축법 해석 질의": "Building Act question",
"고충": "Grievance",
"공원 소음 고충": "Park noise complaint",
"규칙": "Rules",
"기한": "Deadline",
"기한 내": "On time",
"기한 내 1/6": "On time 1/6",
"기한 산정": "Term",
"기한 안에 답했나": "answered on time",
"기한 준수": "On time",
"기한·연장·통지": "Deadline, extension, notice",
"기한은 유형이 정한다": "The type sets the term",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높음": "High",
"대장": "Register",
"대장 파일 고르기": "Choose a register file",
"대장은 남지 않는다": "The register does not stay",
"도로 점용 문의": "Road occupancy question",
"막대 하나가 민원 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 민원부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one petition and its length is that row's score. Fixing the lowest first lifts the whole register fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 민원ID, 민원명, 민원유형, 접수일, 처리기간, 담당지정일, 1차연장, 2차연장, 보완, 처리일, 통지일, 진행통지, 처리결과. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case ID, petition, type, received, term, assigned, extension 1, extension 2, supplement, decided, notified, progress notice, result. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 민원 한 건마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 유형은 질의-법령·질의-제도·건의·고충·기타·법정 가운데 하나로 적고, 법정민원은 처리기간 칸에 관계 법령이 정한 기간을 적습니다. 연장은 “관계기관 협조 7일 · 통지 2026-11-10”처럼 사유·일수·통지일을, 보완은 “요구 2026-11-21 · 완료 2026-11-28”처럼 두 날짜를 적어 주세요. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per petition. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write the type as question (law), question (procedure), suggestion, grievance, other or statutory; for a statutory petition, put the period its governing law sets in the term column. For an extension, give the ground, the days and the notice date — “cooperation with another agency 7 days · notice 2026-11-10”; for a supplement, give both dates — “requested 2026-11-21 · completed 2026-11-28”. The register is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy the text",
"문제 유형 필터": "Issue filter",
"민원": "Petition",
"민원 목록": "Petitions",
"민원 수": "Petitions",
"민원 처리기한 관리": "Petition deadlines",
"민원 처리대장": "Petition register",
"민원 처리대장 넣기로 바로 가기": "Skip to the petition register input",
"민원 처리대장의 민원마다 유형별 기한, 연장 사유·동의·통지, 보완 처리, 기한 준수, 결과 통지, 30일 진행 통지, 접수·배정을 여덟 신호로 판정하고 기한을 넘긴 민원을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every petition in a register on eight signals — the term its type allows, extension grounds, consent and notice, supplements, on-time decision, result notice, the 30-day progress notice and intake — and points out petitions past their deadline. It neither stores nor sends the register.",
"민원 처리대장의 민원마다 유형에 맞는 기한, 연장 사유와 동의·통지, 보완 처리, 기한 준수, 결과 통지, 30일 진행 통지, 접수·배정을 여덟 신호로 판정합니다. 업무과중으로 연장한 민원, 민원인 동의 없는 2차 연장, 보완을 다음 날에야 요구한 건, 30일이 지나도 진행 통지가 없는 건을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every petition in a register, ReplyBy judges eight signals: the term its type allows, extension grounds, consent and notice, supplement handling, whether it was decided on time, result notice, the 30-day progress notice, and intake. Petitions extended on workload grounds, a second extension with no petitioner consent, a supplement requested the next day and cases past 30 days with no progress notice are listed with row numbers and an order to fix. The register is neither stored nor sent.",
"민원마다 그 숫자가 나온 조건(민원 수, 적용한 유형별 기간과 그 근거)을 함께 적습니다. 이 보고서는 기한을 넘긴 까닭을 판정하지 않고, 사람이 다시 볼 민원과 자리를 정리할 뿐입니다.": "Every number is stated with the conditions that produced it — the number of petitions, the term applied to each type and its basis. This report does not judge why a deadline was missed; it sets out the petitions a person should look at again.",
"민원마다 한 줄이면 됩니다": "One line per petition is enough",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 대장이며, 실제 민원이나 인물과 관계가 없습니다.": "A pasted register is read inside the browser and nothing is stored when the check ends. Reports and CSV files are created only when the user saves them. Every sample is a fictional register of a fictional office (Hanbit District Office) and has nothing to do with real petitions or people.",
"비우기": "Clear",
"사용 안내": "How to use",
"숫자에 조건을 붙여": "Numbers with their conditions",
"심각도 필터": "Severity filter",
"어느 민원부터 다시 볼까": "Which petition to look at first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"연장": "Extended",
"연장 3/6": "Extended 3/6",
"연장 요건": "Extension grounds",
"연장은 두 번까지, 사유가 있어야": "Two extensions at most, and only on a ground",
"유형": "Type",
"이 대장은 기한을 지키고 있나": "Does this register keep its deadlines",
"이 도구는 대장에 적힌 글자만 셉니다. 적힌 날짜가 사실인지, 민원인이 실제로 연장에 동의했는지, 처리기간에서 빼야 할 기간이 더 있는지는 판정하지 못합니다. 민원 유형은 기관이 세부 지침으로 달리 정할 수 있고, 법정민원의 기간은 개별 법령을 따라야 합니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts what the register says. It cannot judge whether the dates are true, whether the petitioner really consented to an extension, or whether more periods should have been excluded. An office may set petition types differently in its own guidance, and a statutory petition follows its own law. A low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the register in your browser. Please turn on JavaScript.",
"이 민원,": "Was this petition",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(적힌 날짜가 사실인지, 민원인이 실제로 동의했는지, 처리기간에 넣지 않은 기간이 더 있는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what the tool cannot see: whether the dates are true, whether the petitioner really consented, and whether more periods should have been left out of the term.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same register in again and record how the score and the number of flagged rows moved.",
"주요 섹션": "Main sections",
"지연": "Late",
"지적": "findings",
"지적 9건": "9 findings",
"진행 통지": "Progress notice",
"질의": "Question",
"질의민원은 법령 해석을 구하면 14일, 제도·절차를 물으면 7일입니다. 건의민원은 14일, 고충민원은 7일, 기타민원은 즉시(3근무시간 이내)입니다. 법정민원의 기간은 관계 법령이 정하므로 대장에 적힌 기간을 그대로 씁니다. 보완·이송 등에 걸린 기간은 처리기간에 넣지 않으므로, 보완을 요구한 날부터 완료한 날까지를 기한 뒤로 밀어 계산합니다.": "A question about a law gets 14 days and one about a procedure 7. A suggestion gets 14 days, a grievance 7, and any other petition is handled immediately, within three working hours. A statutory petition follows the period its governing law sets, so the register's figure is used as written. Periods spent on a supplement or a transfer are not counted, so the days between the supplement request and its completion are pushed past the deadline.",
"처리": "Decision",
"처리기간의 범위에서 한 차례, 그래도 어려우면 민원인의 동의를 받아 한 차례만 더 연장할 수 있습니다. 관계 기관 협조, 사실관계·현장 확인, 천재지변 같은 사유만 인정되고, 단순 업무과중이나 담당자 지정 지연·부재는 사유가 될 수 없습니다. 연장하면 사유와 처리완료 예정일을 지체 없이 문서로 알려야 하고, 접수한 날부터 30일이 지나도 처리되지 않으면 진행상황을 알려야 합니다.": "The term may be extended once, within its own length; if that is still not enough, it may be extended once more with the petitioner's consent. Only grounds such as cooperation with another agency, fact-finding or a site visit, or a disaster count — general workload, a delayed assignment or an absent officer do not. Every extension must be followed at once by written notice of the ground and expected completion, and a petition undecided 30 days after intake must have its progress reported.",
"처리기한 점수": "Deadline score",
"초과": "Overdue",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Check",
"표본 · 한빛구청 2026년 민원 처리대장": "Sample · Hanbit District Office, 2026 petition register",
"표본 — 기한을 넘긴 민원이 있는 대장": "Sample — a register with petitions past their deadline",
"표본 — 기한을 지킨 대장": "Sample — a register that keeps its deadlines",
"표본 민원": "sample petitions",
"표본 민원 처리대장 판정 요약": "Sample petition register verdict summary",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "ReplyBy — was this petition answered on time";
  var META_EN = {"og:locale": "en_US", "og:title": "Was this petition answered on time", "og:description": "Type terms, extension grounds, consent and notice, supplements, deadline, result notice and the 30-day progress notice in eight signals. The register is never sent.", "twitter:title": "ReplyBy — was this petition answered on time", "twitter:description": "Extensions on workload grounds, a second extension without consent and cases past 30 days with no notice, caught case by case.", "description": "Judge a petition register on type terms, extension grounds, consent and notice, supplements, deadline, result notice and the 30-day progress notice in eight signals, and see which petitions need another look. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
