import { analyze } from './assets/replyby.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from './data/samples.js';
const o = { today: '2026-12-09T12:00:00Z' };
for (const [n, t] of [['bad', SAMPLE_BAD_KO], ['clean', SAMPLE_CLEAN_KO], ['badEN', SAMPLE_BAD_EN], ['cleanEN', SAMPLE_CLEAN_EN]]) {
  const r = analyze(t, o);
  if (!r.ok) { console.log(n, 'ERR', r.error); continue; }
  console.log(n, r.score, r.grade, r.band, 'findings', r.findings.length, 'H/M/L', r.stats.highCount, r.stats.medCount, r.stats.lowCount, 'avg', r.stats.avgRow, 'worst', r.stats.worst?.score, 'rows', r.stats.rows, 'onTime/late/overrun/open', r.stats.onTime, r.stats.late, r.stats.overrun, r.stats.open);
  console.log(' axes', Object.entries(r.axes).map(([k,v])=>k+'='+v).join(' '));
  console.log(' codes', r.findings.map(f=>f.code+':'+f.rows.join(',')).join(' | '));
  console.log(' rowScores', r.rowScore.map(x=>x.i+':'+x.score+'@'+x.state).join(' '));
}
