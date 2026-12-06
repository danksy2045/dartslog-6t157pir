'use strict';

/* ================= 定数 ================= */
const COUNTERS = [
  { k: 'onebull',  label: 'ONE BULL',              auto: 'カウントアップ・クリケットCU・ブルチャレンジで1R中にブルがちょうど1本', big: true },
  { k: 'lowton',   label: 'LOW TON',               auto: 'カウントアップで1R100〜150点、ブルチャレンジで1Rブル2本（ハットトリックは除く）', big: true },
  { k: 'hat',      label: 'ハットトリック',        auto: '1Rでブル3本（ブル3本のときはLOW TON・ONE BULLを増やさない）', big: true },
  { k: 'bed20',    label: 'T20 BED',               auto: '1RでT20×3' },
  { k: 'bed19',    label: 'T19 BED',               auto: '1RでT19×3' },
  { k: 'bed18',    label: 'T18 BED',               auto: '1RでT18×3' },
  { k: 'bed17',    label: 'T17 BED',               auto: '1RでT17×3' },
  { k: 'bed16',    label: 'T16 BED',               auto: '1RでT16×3' },
  { k: 'bed15',    label: 'T15 BED',               auto: '1RでT15×3' },
  { k: 'black',    label: 'BLACK（D-BULL×3）',     auto: '1RでD-BULL3本（ハットにも+1）' },
  { k: 'highton',  label: 'HIGH TON',              auto: 'カウントアップで1R151点以上（ブル3本を除く）' },
  { k: 'm9',       label: '9マーク',               auto: 'クリケットCU・クリケナンバーCUで1R9マーク' },
  { k: 'wh',       label: 'WHITE HORSE',           auto: '1Rで異なる3ナンバーのトリプル(15〜20)' },
  { k: 'irr7',     label: '変則7マーク',           auto: null },
  { k: 'bullmiss', label: 'Bull miss T20',         auto: null },
];
const COUNTER_LABEL = Object.fromEntries(COUNTERS.map(c => [c.k, c.label]));
/* ダーツセッティングのプリセット: 保存できる数（増やすときはここだけ変える）と、保存する部品 */
const MAX_DART_PRESETS = 5;
const MAX_DART_ACC = 3;     // アクセサリの数（増やすときはここだけ変える）
const DART_PARTS = [
  { k: 'barrel', label: 'バレル' },
  { k: 'tip', label: 'チップ' },
  { k: 'shaft', label: 'シャフト' },
  { k: 'flight', label: 'フライト' },
  ...Array.from({ length: MAX_DART_ACC }, (_, n) => ({ k: 'acc' + (n + 1), label: 'アクセサリ' + (n + 1), opt: 'acc' })),
];
/* 入力済み候補の置き場: 部品ごと。アクセサリ1〜3は同じ候補リスト(acc)を共有する */
const DART_OPTS = [
  { k: 'barrel', label: 'バレル' }, { k: 'tip', label: 'チップ' }, { k: 'shaft', label: 'シャフト' },
  { k: 'flight', label: 'フライト' }, { k: 'acc', label: 'アクセサリ' },
];
const optKeyOf = k => (DART_PARTS.find(x => x.k === k) || {}).opt || k;
const TYPE_LABEL = { up: 'アップラウンド', cu: 'カウントアップ', cri: 'クリケットCU', bull: 'ブルチャレンジ', crk: 'クリケチャレンジ', cnu: 'クリケナンバーCU', arr: 'アレンジ練習', kik: '菊池山口練習法', bul: '連続ブルチャレンジ', rck: 'ランダムクリケ' };
const CRK_NUMS = [20, 19, 18, 17, 16, 15];
// プレイ画面に並ぶゲーム（設定で個別に表示/非表示できる）
const GAME_LIST = [
  { k: 'up', label: 'アップラウンド' },
  { k: 'cu', label: 'カウントアップ' },
  { k: 'cri', label: 'クリケットカウントアップ' },
  { k: 'cnu', label: 'クリケナンバーCU' },
  { k: 'arr', label: 'アレンジ練習' },
  { k: 'bull', label: 'ブルチャレンジ' },
  { k: 'crk', label: 'クリケチャレンジ' },
  { k: 'kik', label: '菊池山口練習法' },
  { k: 'bul', label: '連続ブルチャレンジ' },
  { k: 'rck', label: 'ランダムクリケチャレンジ' },
  { k: 'robot', label: 'ROBOT対戦' },
];
const WDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/* グラフの指標。先頭がグラフタブを開いたときの初期表示になる */
const METRICS = [
  { k: 'cuAvg',   label: 'カウントアップ 平均',   kind: 'line', color: '#4f8cff' },
  { k: 'rating',  label: 'レーティング推移（日別）', kind: 'line', color: '#f4b63f' },
  { k: 'bulls',   label: 'ブル数 / インブル数（1日・CU）', kind: 'line2', color: '#4f8cff' },
  { k: 'bullRate', label: 'ブル率（1日・CU）',    kind: 'line', color: '#f4b63f' },
  { k: 'firstBull', label: '1投目ブル率（1日・CU）', kind: 'line', color: '#f4b63f' },
  { k: 'firstTriple', label: '1投目トリプル率（1日・クリケットCU）', kind: 'line', color: '#3dba6f' },
  { k: 'cuBest',  label: 'カウントアップ ベスト', kind: 'line', color: '#4f8cff' },
  { k: 'ppr',     label: 'PPR（1日・CU）',        kind: 'line', color: '#4f8cff' },
  { k: 'ppd',     label: 'PPD（1日・CU）',        kind: 'line', color: '#4f8cff' },
  { k: 'criAvg',  label: 'クリケットCU 平均',     kind: 'line', color: '#3dba6f' },
  { k: 'criBest', label: 'クリケットCU ベスト',   kind: 'line', color: '#3dba6f' },
  { k: 'mpr',     label: 'MPR',                   kind: 'line', color: '#f4b63f' },
  { k: 'cnuAvg',  label: 'クリケナンバーCU 平均', kind: 'line', color: '#2ec5c5' },
  { k: 'cnuBest', label: 'クリケナンバーCU ベスト', kind: 'line', color: '#2ec5c5' },
  { k: 'cnuMpr',  label: 'クリケナンバーCU MPR',  kind: 'line', color: '#2ec5c5' },
  { k: 'cnuTriple', label: 'クリケナンバーCU トリプル率', kind: 'line', color: '#2ec5c5' },
  { k: 'arrRate', label: 'アレンジ練習 成功率',      kind: 'line', color: '#e0922e' },
  ...COUNTERS.map(c => ({ k: 'c_' + c.k, label: c.label, kind: 'bar', color: '#e8453c' })),
];

/* ================= ストレージ ================= */
const LS_KEY = 'dartslog_v1';
let DB = loadDB();

function initDB() {
  return {
    settings: { bullMode: 'fat', goals: { cuBest: 0, criBest: 0, counters: {} } },
    days: {},
    games: [],
    live: [],      // 本番（ダーツライブ実機）記録
    matches: [],   // ROBOT対戦の記録
  };
}
function loadDB() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_KEY));
    if (!d || !d.settings || !d.games) return initDB();
    d.settings.goals = d.settings.goals || { cuBest: 0, criBest: 0, counters: {} };
    d.settings.goals.counters = d.settings.goals.counters || {};
    // 日付をキーにした値はそのままHTMLのonclick属性に埋め込む箇所が多いため、
    // バックアップの復元などで日付の形式（YYYY-MM-DD）でないキーが紛れ込んでいたら読み込み時点で捨てる
    d.days = Object.fromEntries(Object.entries(d.days || {}).filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k)));
    d.live = d.live || [];
    d.matches = d.matches || [];
    // ONE BULL の判定を「ブルがちょうど1本のラウンド」に直したため、保存済みのカウントアップ・クリケットCUを一度だけ数え直す
    // （以前は2本・3本のラウンドでも増えていた）。1投ごとの記録（darts）が残っているゲームだけが対象
    if (!d.settings.onebullExact) {
      d.games.forEach(g => {
        if ((g.type !== 'cu' && g.type !== 'cri') || g.src || !Array.isArray(g.darts) || !g.darts.length) return;
        let n = 0;
        for (let i = 0; i + 3 <= g.darts.length; i += 3) if (g.darts.slice(i, i + 3).filter(x => x.seg === 25).length === 1) n++;
        g.awards = g.awards || {};
        if (n) g.awards.onebull = n; else delete g.awards.onebull;
      });
      d.settings.onebullExact = 1;
    }
    // 追加されたブルチャレンジ・クリケナンバーCUの自動判定を、投擲記録が残る過去のゲームにも反映する
    if (!d.settings.bullCnuAwards) {
      d.games.forEach(g => {
        if ((g.type !== 'bull' && g.type !== 'cnu') || g.src || !Array.isArray(g.darts) || !g.darts.length) return;
        g.awards = detectAwards(g.darts, g.type);
      });
      d.settings.bullCnuAwards = 1;
    }
    return d;
  } catch (e) { return initDB(); }
}
function saveDB() { localStorage.setItem(LS_KEY, JSON.stringify(DB)); }
function day(ds) {
  if (!DB.days[ds]) DB.days[ds] = { memo: '', adj: {} };
  if (!DB.days[ds].adj) DB.days[ds].adj = {};
  return DB.days[ds];
}

/* ================= 日付ユーティリティ ================= */
function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function todayStr() {
  // 手動で日付を変更している場合はその日付に記録する（0時の自動切替と併用）
  return (DB && DB.settings && DB.settings.dateOverride) || ymd(new Date());
}
function parseYmd(ds) { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d); }
function fmtDate(ds) {
  const d = parseYmd(ds);
  return `${d.getMonth() + 1}/${d.getDate()}（${WDAYS[d.getDay()]}）`;
}
/* 記録を最初に達成したゲームを返す（同値なら古い方＝更新した日）。better(g, best) が true なら更新 */
function recordGame(games, better) {
  if (!games.length) return null;
  return games.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0)).reduce((best, g) => better(g, best) ? g : best);
}
/* 記録の達成日を添える短い表示（例: 8/31達成） */
function recDate(ds) { const d = parseYmd(ds); return `${d.getMonth() + 1}/${d.getDate()}達成`; }
function lastNDates(n) {
  const out = [], base = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(base); x.setDate(base.getDate() - i); out.push(ymd(x));
  }
  return out;
}
function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ================= スコア計算 ================= */
function cuPoint(d, bullMode) {
  if (d.seg === 25) return bullMode === 'fat' ? 50 : 25 * d.mult;
  return d.seg * d.mult;
}
function criPoint(d) {
  if (d.seg === 25) return 25 * d.mult;
  if (d.seg >= 15 && d.seg <= 20) return d.seg * d.mult;
  return 0;
}
function criMark(d) {
  if (d.seg === 25) return d.mult;
  if (d.seg >= 15 && d.seg <= 20) return d.mult;
  return 0;
}
function dartPoint(d, type, bullMode) {
  return type === 'cu' ? cuPoint(d, bullMode) : criPoint(d);
}
function dartLabel(d) {
  if (d.seg === 0) return d.bo ? '弾かれ' : 'MISS';
  if (d.seg === 25) return d.mult === 2 ? 'D-BULL' : 'BULL';
  return (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : '') + d.seg;
}
// クリケットのマーク表記: 1本=／ 2本=✕ 3本=⊗
function criDartLabel(d) {
  if (d.seg === 0) return d.bo ? '弾かれ' : 'MISS';
  const m = criMark(d);
  return m === 3 ? '⊗' : m === 2 ? '✕' : m === 1 ? '／' : '0';
}

/* 自動アワード判定（ゲーム保存時に1回だけ実行して記録する） */
function detectAwards(darts, type) {
  const a = {};
  const add = k => { a[k] = (a[k] || 0) + 1; };
  for (let i = 0; i + 3 <= darts.length; i += 3) {
    const r = darts.slice(i, i + 3);
    if (r.every(d => d.seg === 25)) {
      add('hat');
      if (r.every(d => d.mult === 2)) add('black');
    }
    for (let n = 15; n <= 20; n++) {
      if (r.every(d => d.seg === n && d.mult === 3)) add('bed' + n);
    }
    // WHITE HORSE: 1Rで異なる3ナンバー(15〜20)のトリプル
    if (r.every(d => d.mult === 3 && d.seg >= 15 && d.seg <= 20) && new Set(r.map(d => d.seg)).size === 3) {
      add('wh');
    }
    if (type === 'cri' || type === 'cnu') {
      const marks = r.reduce((s, d) => s + criMark(d), 0);
      if (marks === 9) add('m9');
    }
    // ONE BULL はブルがちょうど1本のラウンドだけ（2本=LOW TON系、3本=ハットトリックでは増やさない）
    const bullCount = r.filter(d => d.seg === 25).length;
    if ((type === 'cu' || type === 'cri' || type === 'bull') && bullCount === 1) add('onebull');
    if (type === 'bull' && bullCount === 2) add('lowton');
    if (type === 'cu' && !r.every(d => d.seg === 25)) {
      const pts = r.reduce((s, d) => s + cuPoint(d, DB.settings.bullMode), 0);
      if (pts >= 151) add('highton');
      else if (pts >= 100) add('lowton');
    }
  }
  return a;
}

/* ================= 集計 ================= */
/* ================= スティール（ハードダーツ）=================
   ソフトダーツがメインの記録。スティールで記録したゲームには steel:1 を付けて保存し、
   レーティング・平均・グラフ・目標ボーダーなど既存の集計からは完全に外す。
   STEEL はセッション中だけ保持し、アプリを開き直すと必ずソフトに戻る
   （ソフトの記録はこれまでどおり一切手数が増えない）。 */
let STEEL = false;
function setSteel(v) { STEEL = !!v; render(); }
function steelBadge(on) { return on ? '<span class="badge steel">🔩 スティール</span>' : ''; }
/* そのゲームと同じ種類（ソフト/スティール）の記録だけを返す。結果画面の比較用 */
function pool(g) { return g && g.steel ? steelGames() : softGames(); }
function softGames() { return DB.games.filter(g => !g.steel); }
function steelGames() { return DB.games.filter(g => g.steel); }
/* 既存の集計はすべてソフトのみ。スティールは steelOn() で別に集計する */
function gamesOn(ds, type) { return DB.games.filter(g => !g.steel && g.date === ds && g.type === type); }
function steelOn(ds, type) { return DB.games.filter(g => g.steel && g.date === ds && (!type || g.type === type)); }
function scoreStats(gs) {
  if (!gs.length) return null;
  const t = gs.map(g => g.total);
  return { n: gs.length, best: Math.max(...t), min: Math.min(...t), avg: t.reduce((a, b) => a + b, 0) / gs.length };
}
/* その日の統計 = アプリで記録したゲーム + ダーツライブ手動記録（最高/最低）の合算。
   DLの最高・最低はそれぞれ1ゲーム分のスコアとして平均の計算にも含める */
function dayStats(ds, type, steel) {
  const s = scoreStats(steel ? steelOn(ds, type) : gamesOn(ds, type));
  if (steel) return s;                       // スティールはDARTSLIVE取り込み分と合算しない
  const rec = DB.days[ds] && DB.days[ds].dl && DB.days[ds].dl[type];
  if (!rec || (rec.best == null && rec.min == null && rec.avg == null)) return s;
  const pts = [rec.best, rec.min, rec.avg].filter(v => v != null);  // avg は旧データ互換
  const best = Math.max(s ? s.best : -Infinity, ...pts);
  const min = Math.min(s ? s.min : Infinity, ...pts);
  const sum = (s ? s.avg * s.n : 0) + pts.reduce((a, b) => a + b, 0);
  const cnt = (s ? s.n : 0) + pts.length;
  return { n: s ? s.n : 0, dl: true, best, min, avg: cnt ? sum / cnt : 0 };
}
/* カウントアップのブル集計（ブル=イン・アウト両方、インブル=D-BULL） */
function cuBullStats(g) {
  if (g.type !== 'cu') return null;
  if (g.bulls != null) return { b: g.bulls, ib: g.dbulls || 0 };
  if (Array.isArray(g.darts) && g.darts.length) {
    let b = 0, ib = 0;
    g.darts.forEach(d => { if (d.seg === 25) { b++; if (d.mult === 2) ib++; } });
    return { b, ib };
  }
  return null;  // ダーツライブ取り込み分などは内訳不明
}
/* 1ゲームのブル率 = ブル本数 ÷ 24投（カウントアップ。内訳不明なら null） */
function gameBullRate(g) {
  const bs = cuBullStats(g);
  return bs ? bs.b / 24 * 100 : null;
}
/* ゲーム一覧の補足表示（R平均・ブル数・ブル率） */
function gameSub(g) {
  if (g.type === 'up') return `${g.rounds}R${g.stars ? '・' + '★'.repeat(g.stars) : ''}${g.note ? '・📝' : ''}`;
  if (g.type === 'bull') return `${g.reached ? '達成' : '未達'} ${g.rounds}R/${g.dartCount}投・ブル率${(g.dartCount ? g.bulls / g.dartCount * 100 : 0).toFixed(1)}%`;
  if (g.type === 'crk') return `${g.reached ? '達成' : '未達'} No.${g.num}・${g.rounds}R/${g.dartCount}投・T率${(g.dartCount ? g.triples / g.dartCount * 100 : 0).toFixed(1)}%`;
  if (g.type === 'cnu') return `No.${g.num}・MPR ${(g.marks / 8).toFixed(2)}・T率${(g.dartCount ? g.triples / g.dartCount * 100 : 0).toFixed(1)}%`;
  if (g.type === 'arr') return `${ARR_RULE_LABEL[g.rule] || ''}・3投以内 ${g.total}/${g.tries}（${g.rate}%）${g.avgFinDarts != null ? '・0まで平均' + g.avgFinDarts + '投' : (g.avgDarts != null ? '・平均' + g.avgDarts + '投' : '')}`;
  if (g.type === 'kik') return `${g.done ? '完走' : '途中'}・${g.total}投${g.target > 0 ? `（目標${g.target}投${g.reached ? ' ✓' : ''}）` : ''}`;
  if (g.type === 'bul') return `連続 ${g.total}本・D-BULL${g.ibull}/S-BULL${g.sbull != null ? g.sbull : g.total - g.ibull}`;
  if (g.type === 'rck') return `MPR ${g.mpr}・${g.total}マーク`;
  if (g.type === 'cri') return g.marks != null ? 'R平均 ' + (g.marks / 8).toFixed(2) : '';
  const bs = cuBullStats(g);
  return 'R平均 ' + (g.total / 8).toFixed(2) + (bs ? `・ブル${bs.b}(イン${bs.ib})・率${(bs.b / 24 * 100).toFixed(1)}%` : '');
}
function dayBulls(ds) {
  let b = 0, ib = 0, rounds = 0;
  gamesOn(ds, 'cu').forEach(g => {
    const s = cuBullStats(g);
    if (s) { b += s.b; ib += s.ib; rounds += 8; }
  });
  // ダーツライブ記録（S-BULL/D-BULL）を合算。ラウンド数は不明なので1R平均はアプリ記録分のみで計算
  const rec = DB.days[ds] && DB.days[ds].dl && DB.days[ds].dl.bulls;
  const dlB = rec ? (rec.sb || 0) + (rec.db || 0) : 0;
  const dlIb = rec ? (rec.db || 0) : 0;
  if (!rounds && !dlB) return null;
  // ブル率 = ブル本数 ÷ 投擲数。投擲数が分かるアプリ記録分のみで算出（rounds*3本）
  const rate = rounds ? b / (rounds * 3) * 100 : null;
  return { b: b + dlB, ib: ib + dlIb, appB: b, appIb: ib, rounds, rate, dl: !!rec };
}
/* ================= 各ラウンドの1投目のスタッツ =================
   1投目・2投目・3投目を正確に記録し始めたゲームには保存時に ord:1 を付けている。
   それが無い過去の記録は投順が信用できないので、1投目の集計からはすべて除外する。 */
function firstDarts(g) {
  if (!g || !g.ord || !Array.isArray(g.darts)) return [];
  const out = [];
  for (let i = 0; i + 3 <= g.darts.length; i += 3) out.push(g.darts[i]);
  return out;
}
/* カウントアップ: 1投目のブル率（アウトブル・インブルの両方をブルとして数える） */
function firstBullOf(g) {
  const f = firstDarts(g);
  if (!f.length) return null;
  const hit = f.filter(d => d.seg === 25).length;
  const ib = f.filter(d => d.seg === 25 && d.mult === 2).length;
  return { n: f.length, hit, ib, gn: 1, rate: hit / f.length * 100 };
}
/* クリケットCU: 1投目のトリプル率。ブル狙いのラウンドはトリプルが無いので母数から外す */
function firstTripleOf(g) {
  const f = firstDarts(g);
  if (!f.length) return null;
  let n = 0, hit = 0;
  f.forEach((d, r) => {
    if (CRI_TGT[Math.min(r, 7)] === 25) return;
    n++;
    if (d.seg !== 25 && d.mult === 3) hit++;
  });
  return n ? { n, hit, ib: 0, gn: 1, rate: hit / n * 100 } : null;
}
function firstOf(g) { return g.type === 'cri' ? firstTripleOf(g) : firstBullOf(g); }
/* 複数ゲームの合計（対象ゲームが1つも無ければ null） */
function firstAgg(games) {
  let n = 0, hit = 0, ib = 0, gn = 0;
  games.forEach(g => {
    const s = firstOf(g);
    if (!s) return;
    gn++; n += s.n; hit += s.hit; ib += s.ib;
  });
  return n ? { n, hit, ib, gn, rate: hit / n * 100 } : null;
}

/* 1ゲームで投げたブル・トリプルの本数（1本ごとの内訳を残していないゲームは null） */
function gameHits(g) {
  if (Array.isArray(g.darts) && g.darts.length) {          // カウントアップ / クリケットCU / 各チャレンジ
    let bull = 0, ibull = 0, tri = 0;
    g.darts.forEach(d => {
      if (d.seg === 25) { bull++; if (d.mult === 2) ibull++; }
      else if (d.mult === 3) tri++;
    });
    return { bull, ibull, tri, n: g.darts.length };
  }
  if (g.type === 'arr' && Array.isArray(g.attempts)) {         // アレンジ練習は試行ごとに1投の記録を持つ
    let bull = 0, ibull = 0, tri = 0, n = 0;
    g.attempts.forEach(a => (a.d || []).forEach(d => {
      n++;
      if (d.seg === 25) { bull++; if (d.mult === 2) ibull++; }
      else if (d.mult === 3) tri++;
    }));
    return n ? { bull, ibull, tri, n } : null;
  }
  if (g.type === 'bul') return { bull: g.total || 0, ibull: g.ibull || 0, tri: 0, n: g.dartCount || 0 };
  if (g.type === 'rck' && g.per) {                         // ランダムクリケはナンバー別集計から復元
    let bull = 0, ibull = 0, tri = 0, n = 0;
    for (const k in g.per) {
      const m = g.per[k];
      n += m.att || 0;
      if (+k === 25) { bull += (m.att || 0) - (m.miss || 0); ibull += m.tri || 0; }
      else tri += m.tri || 0;
    }
    return { bull, ibull, tri, n };
  }
  if (g.bulls != null) return { bull: g.bulls, ibull: g.dbulls || 0, tri: 0, n: g.dartCount || 0 };
  return null;   // アレンジ練習・菊池山口練習法など（1本ごとの内訳を保存していない）
}
/* ROBOT対戦は自分が投げた分だけをターンログのラベルから数える */
function matchHits(m) {
  let bull = 0, ibull = 0, tri = 0, n = 0;
  (m.legs || []).forEach(l => (l.log || []).forEach(t => {
    if (t.who !== 'me') return;
    (t.labels || []).forEach(s => {
      n++;
      if (s === 'D-BULL') { bull++; ibull++; }
      else if (s === 'BULL') bull++;
      else if (s.charAt(0) === 'T') tri++;
    });
  }));
  return { bull, ibull, tri, n };
}
/* 今日1日のブル数・トリプル数（ゲーム種別を問わず全ゲーム累計） */
function dayHits(ds) {
  let bull = 0, ibull = 0, tri = 0, n = 0, games = 0;
  const skip = [];
  softGames().forEach(g => {
    if (g.date !== ds || g.type === 'up') return;      // アップラウンドは投の記録を取らないので対象外
    const h = gameHits(g);
    if (!h) { if (!skip.includes(g.type)) skip.push(g.type); return; }
    bull += h.bull; ibull += h.ibull; tri += h.tri; n += h.n; games++;
  });
  (DB.matches || []).forEach(m => {
    if (m.date !== ds) return;
    const h = matchHits(m);
    bull += h.bull; ibull += h.ibull; tri += h.tri; n += h.n; games++;
  });
  // DARTSLIVE 取り込み分のブル（トリプル・投数は記録されないのでブルだけ加算）
  const rec = DB.days[ds] && DB.days[ds].dl && DB.days[ds].dl.bulls;
  const dl = rec ? (rec.sb || 0) + (rec.db || 0) : 0;
  return { bull: bull + dl, ibull: ibull + (rec ? rec.db || 0 : 0), tri, n, games, dl, skip };
}
/* 全期間のブル率（アプリ記録のカウントアップ全ゲーム） */
function totalBullRate() {
  let b = 0, darts = 0;
  softGames().forEach(g => {
    const s = cuBullStats(g);
    if (s) { b += s.b; darts += 24; }
  });
  return darts ? { b, darts, rate: b / darts * 100 } : null;
}
function mprOf(gs) {
  // ダーツライブ取り込み分などマーク数不明（marks=null）のゲームは除外
  const v = gs.filter(g => g.marks != null);
  if (!v.length) return null;
  return v.reduce((s, g) => s + g.marks, 0) / v.length / 8;
}
function countersOn(ds) {
  const c = {};
  COUNTERS.forEach(x => { c[x.k] = 0; });
  softGames().forEach(g => {
    if (g.date !== ds) return;
    for (const k in (g.awards || {})) c[k] = (c[k] || 0) + g.awards[k];
  });
  const adj = (DB.days[ds] && DB.days[ds].adj) || {};
  for (const k in adj) c[k] = (c[k] || 0) + adj[k];
  const hadj = (DB.days[ds] && DB.days[ds].hadj) || {};   // ハードボードで投げた分の手動加算（合計にも含める）
  for (const k in hadj) c[k] = (c[k] || 0) + hadj[k];
  const dl = (DB.days[ds] && DB.days[ds].dl && DB.days[ds].dl.awards) || {};
  for (const k in dl) c[k] = (c[k] || 0) + dl[k];
  const rb = (DB.days[ds] && DB.days[ds].rbAwards) || {};   // ROBOT対戦で出たアワード
  for (const k in rb) c[k] = (c[k] || 0) + rb[k];
  return c;
}

/* ハードボードアワードカウンター: ソフトを選んだままハード盤に投げた分（hb:1 のゲーム＋手動加算）。countersOn の合計に含まれる */
function hardAwardsOn(ds) {
  const c = {};
  COUNTERS.forEach(x => { c[x.k] = 0; });
  softGames().forEach(g => {
    if (g.date !== ds || !g.hb) return;
    for (const k in (g.awards || {})) c[k] = (c[k] || 0) + g.awards[k];
  });
  const hadj = (DB.days[ds] && DB.days[ds].hadj) || {};
  for (const k in hadj) c[k] = (c[k] || 0) + hadj[k];
  return c;
}
function hbLive() { return !!(G && !G.fin && !G.steel && DB.settings.ctrMode === 'hard' && G.darts); }
function hardAwardsNow(ds) {
  const c = hardAwardsOn(ds);
  if (hbLive()) {
    const live = detectAwards(G.darts.slice(0, G.confirmed || 0), G.type);
    for (const k in live) c[k] = (c[k] || 0) + live[k];
  }
  return c;
}

/* ================= ゲーム外 / ゲーム内の内訳 =================
   ゲーム外 = プレイ選択画面（フリースロー）・ボード入力β・履歴での手動加算・DARTSLIVE取り込み
   ゲーム内 = アプリのゲーム（ROBOT対戦を含む）で投げた分。合計 = ゲーム外 + ゲーム内 */
/* アワード: ゲームの自動判定分（ROBOT対戦・プレイ中の確定済みラウンドを含む）。hard=true はハード盤で投げたゲームだけ */
function awardsInGame(ds, hard) {
  const c = {};
  COUNTERS.forEach(x => { c[x.k] = 0; });
  softGames().forEach(g => {
    if (g.date !== ds || g.src || (hard && !g.hb)) return;
    for (const k in (g.awards || {})) c[k] = (c[k] || 0) + g.awards[k];
  });
  if (!hard) {
    const rb = (DB.days[ds] && DB.days[ds].rbAwards) || {};
    for (const k in rb) c[k] = (c[k] || 0) + rb[k];
  }
  if (PAGE === 'play' && G && !G.fin && !G.steel && G.darts && (!hard || hbLive())) {
    const live = detectAwards(G.darts.slice(0, G.confirmed || 0), G.type);
    for (const k in live) c[k] = (c[k] || 0) + live[k];
  }
  return c;
}
/* アワードのゲーム外/ゲーム内。合計(countersOn / hardAwardsOn) からゲームの確定済み分を引いた残りがゲーム外 */
function awardSplit(ds, hard) {
  const inn = awardsInGame(ds, hard), total = hard ? hardAwardsOn(ds) : countersOn(ds), out = {};
  const live = (PAGE === 'play' && G && !G.fin && !G.steel && G.darts && (!hard || hbLive())) ? detectAwards(G.darts.slice(0, G.confirmed || 0), G.type) : {};
  COUNTERS.forEach(x => { out[x.k] = Math.max(0, (total[x.k] || 0) - ((inn[x.k] || 0) - (live[x.k] || 0))); });
  return { inn, out };
}
/* ゲーム1つで投げたラウンド数 */
function gameRounds(g) {
  if (g.src) return 0;                                  // DARTSLIVE取り込み分はアプリで投げていない
  if (Array.isArray(g.rounds)) return g.rounds.length;  // カウントアップ・クリケットCU
  if (typeof g.rounds === 'number') return g.rounds;    // アップ・アレンジ・ブル/クリケチャレンジ・ランダムクリケ
  return Math.ceil(gameDartN(g) / 3);                   // クリケナンバーCU・菊池山口・連続ブル
}
function matchRounds(m) {
  let n = 0;
  (m.legs || []).forEach(l => (l.log || []).forEach(t => { if (t.who === 'me') n++; }));
  return n;
}
/* ゲーム内で投げたラウンド数（ソフト・スティールとも。フリースローの「投げたラウンド」は種別を分けないため） */
function roundsInGame(ds) {
  return DB.games.filter(g => g.date === ds).reduce((s, g) => s + gameRounds(g), 0)
    + (DB.matches || []).filter(m => m.date === ds).reduce((s, m) => s + matchRounds(m), 0);
}
/* 進行中・中断中も画面のゲーム内ラウンドに表示する。保存後は games / matches 側だけで数える */
function pendingRoundsInGame(ds) {
  let n = 0;
  for (const [type, key] of [['bull', 'bullSuspend'], ['crk', 'crkSuspend']]) {
    const sus = DB[key];
    if (sus && sus.date === ds && !(PAGE === 'play' && G && !G.fin && G.type === type))
      n += Math.ceil((sus.darts || []).length / 3);
  }
  if (PAGE === 'play' && G && !G.fin && (G.gdate || todayStr()) === ds) {
    if (G.type === 'up') n += G.total - G.left;
    else if (G.type === 'arr') n += (G.attempts || []).length + (!G.done && G.darts.length ? 1 : 0);
    else if (G.type === 'kik') n += Math.ceil(G.total / 3);
    else if (G.type === 'rck') n += Math.floor(G.hist.length / 3) + (G.res.some(x => x != null) ? 1 : 0);
    else n += Math.ceil((G.darts || []).length / 3);
  }
  if (PAGE === 'robot' && RB && RB.stage !== 'end' && ds === todayStr()) {
    n += RB.legs.reduce((s, l) => s + (l.log || []).filter(t => t.who === 'me').length, 0);
    if (RB.stage === 'play' && RB.cur) {
      n += (RB.cur.log || []).filter(t => t.who === 'me').length;
      if (RB.cur.myDarts && RB.cur.myDarts.length) n++;
    }
  }
  return n;
}
/* ゲーム内のNO BULL: ブルを狙い続けるゲーム（カウントアップ・ブルチャレンジ）で、3投そろった1Rにブルが1本も無かった数 */
const BULL_AIM_TYPES = ['cu', 'bull'];
function nobullInGame(ds) {
  let n = 0;
  DB.games.forEach(g => {
    if (g.date !== ds || g.src || !BULL_AIM_TYPES.includes(g.type) || !Array.isArray(g.darts)) return;
    for (let i = 0; i + 3 <= g.darts.length; i += 3) if (!g.darts.slice(i, i + 3).some(d => d.seg === 25)) n++;
  });
  return n;
}
/* ゲーム中に数えた弾かれ。days[ds].bounceIn に控える（ゲームを消したりキャンセルしても合計と食い違わないように）。
   控えが無い日（この集計を入れる前の記録）は、保存済みゲームの弾かれ本数から復元する */
function bounceInOf(ds) {
  const e = DB.days[ds];
  if (e && Number.isFinite(e.bounceIn)) return e.bounceIn;
  return DB.games.reduce((s, g) => s + (g.date === ds && !g.src && typeof g.bounce === 'number' ? g.bounce : 0), 0);
}
/* 投げたラウンド・弾かれ・NO BULL の { out, inn, total } */
function dayNumSplit(ds, k) {
  const v = dayNum(ds, k);
  if (k === 'free') { const inn = roundsInGame(ds) + pendingRoundsInGame(ds); return { out: v, inn, total: v + inn }; }
  if (k === 'nobull') { const inn = nobullInGame(ds); return { out: v, inn, total: v + inn }; }
  const inn = Math.min(v, bounceInOf(ds));
  return { out: v - inn, inn, total: v };
}

/* ================= レーティング（ダーツライブ換算・目安） =================
   01側はDARTSLIVE公式基準: PPR = 5×Rt + 30（Rt2→PPR40, Rt6→PPR60=ブル率25%）
   クリケット側はMPR基準: MPR 1.3→Rt2.00、以降0.2刻み */
function rt01FromPPR(p) {
  let r = 1;
  for (let n = 2; n <= 18; n++) { if (p >= 5 * n + 30 - 1e-9) r = n; }
  return r;
}
function rtCriFromMPR(m) {
  let r = 1;
  for (let n = 2; n <= 18; n++) { if (m >= 1.3 + (n - 2) * 0.2 - 1e-9) r = n; }
  return r;
}
function flightOf(rt) {
  return rt >= 14 ? 'SA' : rt >= 12 ? 'AA' : rt >= 10 ? 'A' : rt >= 8 ? 'BB' : rt >= 6 ? 'B' : rt >= 4 ? 'CC' : 'C';
}
// 連続値レーティング（小数表示用）
function rt01Frac(p) { return Math.max(1, Math.min(18, p / 5 - 6)); }
function rtCriFrac(m) { return Math.max(1, Math.min(18, m * 5 - 4.5)); }

/* 目標レーティングからのボーダー値（DARTSLIVE基準・参照ページ準拠） */
function tgtPPR(rt) {                                              // PPR
  return isPracticeMode() ? rtStatForRating(RT_TABLES().dl01, rt) : 5 * rt + 30;
}
function tgtCountup(rt) { return tgtPPR(rt) * 8; }                // カウントアップ平均 = PPR×8
function tgtBull(rt) { return Math.max(0, Math.min(100, (tgtPPR(rt) - 30) / 1.2)); } // ブル率% =(PPR-30)/1.2
function tgtMPR(rt) {                                              // MPR（クリケット基準の逆算）
  return isPracticeMode() ? rtStatForRating(RT_TABLES().dlCri, rt) : (rt + 4.5) / 5;
}
function tgtCricket(rt) { return rt <= 13 ? 30 * rt + 135 : 37.5 * rt + 37.5; } // クリケCUスコア（nayo-darts表）
function targetForMetric(mk, rt) {
  if (!rt) return null;
  switch (mk) {
    case 'rating': return { val: rt, label: '目標 Rt.' + rt.toFixed(1) };
    case 'cuAvg': case 'cuBest': return { val: tgtCountup(rt), label: '目標 ' + Math.round(tgtCountup(rt)) };
    case 'criAvg': case 'criBest': return { val: tgtCricket(rt), label: '目標 ' + Math.round(tgtCricket(rt)) };
    case 'mpr': return { val: tgtMPR(rt), label: '目標 ' + tgtMPR(rt).toFixed(2) };
    case 'ppr': return { val: tgtPPR(rt), label: '目標 ' + tgtPPR(rt).toFixed(2) };
    case 'ppd': return { val: tgtPPR(rt) / 3, label: '目標 ' + (tgtPPR(rt) / 3).toFixed(2) };
    case 'bullRate': return { val: tgtBull(rt), label: '目標 ' + tgtBull(rt).toFixed(1) + '%' };
  }
  return null;
}
function ratingInfo(cuGames, criGames) {
  cuGames = cuGames.filter(g => !g.practice); criGames = criGames.filter(g => !g.practice);  // 練習モードはレーティング対象外
  let r01 = null, rcri = null, ppr = null, mpr = null;
  if (cuGames.length) {
    const avg = cuGames.reduce((s, g) => s + g.total, 0) / cuGames.length;
    ppr = avg / 8;
    r01 = rt01FromPPR(ppr);
  }
  if (criGames.length) {
    mpr = mprOf(criGames);
    rcri = rtCriFromMPR(mpr);
  }
  const r01f = ppr != null ? rt01Frac(ppr) : null;
  const rcrif = mpr != null ? rtCriFrac(mpr) : null;
  let totalF = null;
  if (r01f != null && rcrif != null) totalF = (r01f + rcrif) / 2;
  else totalF = r01f != null ? r01f : rcrif;
  const total = totalF != null ? Math.round(totalF) : null;
  return { r01, rcri, ppr, mpr, total, totalF };
}
function recentGames(type, n) {
  return softGames().filter(g => g.type === type).sort((a, b) => a.ts - b.ts).slice(-n);
}

/* ================= 本番推定レーティング（ダーツライブ実測でキャリブレーション） ================= */
function stdev(a) {
  if (!a || a.length < 2) return 0;
  const m = a.reduce((s, x) => s + x, 0) / a.length;
  return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / a.length);
}
function parseNumList(s) {
  return (s || '').replace(/[^0-9.,\-]/g, ' ').split(/[\s,]+/).map(parseFloat).filter(x => !isNaN(x));
}
const LIVE_TARGET_N = 6;   // これだけ貯まると推定が安定する目安件数
// 練習ゲーム（ダーツライブ取り込み分 src:'dl' は除外）
// g.practice のゲームは「練習モード」で記録したぶん。スタッツには残すがレーティングには入れない
function pcCu() { return softGames().filter(g => g.type === 'cu' && g.src !== 'dl' && !g.practice); }
function pcCri() { return softGames().filter(g => g.type === 'cri' && g.src !== 'dl' && !g.practice); }
function recentN(arr, n) { return arr.slice().sort((a, b) => a.ts - b.ts).slice(-n); }
function withinDays(games, dateStr, days) {
  const t = parseYmd(dateStr).getTime(), lo = t - days * 864e5, hi = t + days * 864e5;
  return games.filter(g => { const gt = parseYmd(g.date).getTime(); return gt >= lo && gt <= hi; });
}
// その本番日“当時”の練習Rt（±21日の練習ゲーム。無ければ直近30Gで代用）
function practiceRtAsOf(dateStr) {
  const cu = withinDays(pcCu(), dateStr, 21), cri = withinDays(pcCri(), dateStr, 21);
  let rt = (cu.length || cri.length) ? ratingFor(cu, cri) : null;
  if (rt == null) rt = ratingFor(pcCu(), pcCri());
  return rt;
}
/* 本番想定Rt: 「基準となる練習Rt − 学習した落ち幅δ」を中央に、本番のムラσでレンジ化。
   基準は“今日の練習”があれば今日、無ければ直近の練習。目的＝今日の調子で本番だと何Rt出るか。 */
function liveEstimate() {
  const L = (DB.live || []).filter(r => r.rt != null && !isNaN(r.rt));
  if (!L.length) return null;
  // 基準となる練習Rt（今日 → 無ければ直近30G）
  const ds = todayStr();
  const tCu = pcCu().filter(g => g.date === ds), tCri = pcCri().filter(g => g.date === ds);
  let baseRt, baseLabel;
  if (tCu.length || tCri.length) { baseRt = ratingFor(tCu, tCri); baseLabel = '今日の練習'; }
  else { baseRt = ratingFor(pcCu(), pcCri()); baseLabel = '直近の練習'; }
  // 落ち幅δ（当時の練習Rt − 本番Rt）を新しい記録ほど重く加重平均
  const recs = L.slice().sort((a, b) => (a.date < b.date ? 1 : -1));  // 新しい順
  let wsum = 0, dsum = 0;
  recs.forEach((r, k) => {
    const base = practiceRtAsOf(r.date);
    if (base == null) return;
    const w = Math.pow(0.75, k);
    wsum += w; dsum += w * (base - r.rt);
  });
  const avgDrop = wsum ? dsum / wsum : 0;
  const center = baseRt != null ? baseRt - avgDrop
    : recs.reduce((s, r) => s + r.rt, 0) / recs.length;
  // ブレ幅σ: 各LEGのばらつき（01÷5, クリケ×5でRt換算）＋3件以上でセッション間ばらつき＋件数が少ない不確実性
  let l01 = [], lc = [];
  recs.forEach(r => { l01 = l01.concat(r.legs01 || []); lc = lc.concat(r.legscri || []); });
  const parts = [];
  const s01 = stdev(l01) / 5, scr = stdev(lc) * 5;
  if (s01 > 0) parts.push(s01);
  if (scr > 0) parts.push(scr);
  if (recs.length >= 3) parts.push(stdev(recs.map(r => r.rt)));
  const sigLegs = parts.length ? parts.reduce((s, x) => s + x, 0) / parts.length : 0;
  const sigUnc = 1.2 / Math.sqrt(recs.length);   // 件数が少ないほど広く（不確実性）
  const sigma = sigLegs + 0.5 * sigUnc;
  const clamp = v => Math.max(1, Math.min(18, v));
  return {
    baseRt, baseLabel, avgDrop, center: clamp(center), sigma,
    down: clamp(center - 0.5 * sigma), up: clamp(center + 0.3 * sigma),
    n: recs.length, hasLegs: l01.length + lc.length > 0, target: LIVE_TARGET_N,
  };
}

/* ================= Practice Rating（アプリ側の橋渡し） =================
   計算本体は rating.js。ここでは DB のゲーム記録を rating.js が扱う形に直し、
   画面表示用のカードを組み立てる。旧方式は設定で切り替えて残してある。 */
function RT_TABLES() { return DB.settings.ratingTables || RT_TABLES_DEFAULT; }
function prCfg() { return ratingCfg(DB.settings.rating); }
function isPracticeMode() { return DB.settings.ratingMode !== 'legacy'; }

/* ゲーム配列 → 新しい順のスタッツ配列（保存済みの値を優先、無ければその場で計算） */
function gameTime(g) { return g.ts != null ? g.ts : (g.date ? parseYmd(g.date).getTime() : 0); }
function cuStatsOf(games) {
  return games.slice().sort((a, b) => gameTime(b) - gameTime(a)).map(g => ({
    ppr: g.ppr != null ? g.ppr : cuPPR(g.total),
    ppd: g.ppd != null ? g.ppd : cuPPD(g.total),
    score: g.total, date: g.date, ts: g.ts,
  }));
}
function criStatsOf(games) {
  return games.filter(g => g.marks != null).sort((a, b) => gameTime(b) - gameTime(a)).map(g => ({
    mpr: g.mpr != null ? g.mpr : ccuMPR(g.marks),
    marks: g.marks, score: g.total, date: g.date, ts: g.ts,
  }));
}
function practiceRatingOf(cuGames, criGames) {
  cuGames = cuGames.filter(g => !g.practice); criGames = criGames.filter(g => !g.practice);  // 練習モードはレーティング対象外
  return practiceRatingFrom(cuStatsOf(cuGames), criStatsOf(criGames), prCfg(), RT_TABLES());
}
/* 総合Rt の共通窓口（グラフ・本番想定・日別詳細から呼ぶ。方式切替に追従する） */
function ratingFor(cuGames, criGames) {
  if (!isPracticeMode()) return ratingInfo(cuGames, criGames).totalF;
  return practiceRatingOf(cuGames, criGames).practiceRating;
}
/* 実戦転換率: 直近の本番記録の平均スタッツ ÷ 自宅の Skill Stat */
function matchTransferNow(pr) {
  if (!pr) return null;
  const cfg = prCfg();
  const L = (DB.live || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, cfg.transferN);
  if (!L.length) return null;
  const a01 = rtMean(L.map(r => r.a01).filter(v => v != null));
  const mpr = rtMean(L.map(r => r.mpr).filter(v => v != null));
  const t = matchTransfer({ ppr: pr.dl01 ? pr.dl01.skill : null, mpr: pr.dlCri ? pr.dlCri.skill : null }, { a01, mpr });
  return t ? Object.assign({}, t, { n: L.length, a01, mpr }) : null;
}
/* 既存ゲームに ppr/ppd/mpr とラウンド別の生データを補完（1回だけ走る） */
function roundScoresOf(g) {
  const bm = DB.settings.bullMode, out = [];
  for (let i = 0; i + 3 <= g.darts.length; i += 3) {
    out.push(g.darts.slice(i, i + 3).reduce((s, d) => s + cuPoint(d, bm), 0));
  }
  return out;
}
function roundMarksOf(g) {
  const out = [];
  for (let i = 0; i + 3 <= g.darts.length; i += 3) {
    out.push(g.darts.slice(i, i + 3).reduce((s, d) => s + criMark(d), 0));
  }
  return out;
}
function migrateGameStats() {
  let dirty = false;
  DB.games.forEach(g => {
    const hasDarts = Array.isArray(g.darts) && g.darts.length >= 3;
    if (g.type === 'cu') {
      if (g.ppr == null && g.total != null) { g.ppr = cuPPR(g.total); g.ppd = cuPPD(g.total); dirty = true; }
      if (!g.rounds && hasDarts) { g.rounds = roundScoresOf(g); dirty = true; }
    } else if (g.type === 'cri') {
      if (g.marks == null && hasDarts) {                       // 旧記録のマーク数を1投ごとの記録から復元
        g.marks = g.darts.reduce((s, d) => s + criMark(d), 0);
        dirty = true;
      }
      if (g.mpr == null && g.marks != null) { g.mpr = ccuMPR(g.marks); dirty = true; }
      if (!g.roundMarks && hasDarts) { g.roundMarks = roundMarksOf(g); dirty = true; }
    }
  });
  if (dirty) saveDB();
}

/* ---- ？をタップして出す説明（ホームの指標と設定項目） ---- */
const PR_HELP = {
  ppr: 'PPR＝カウントアップの1ラウンド（3投）あたりの平均点。スコア÷8で、DARTSLIVEの01スタッツと同じ単位です。DL Practice Rating の01側はこの値で判定します。例: 584点 → 73.00。単純平均ではなく Skill Stat（直近ほど重い加重平均×0.7＋中央値×0.3）です。',
  mpr: 'MPR＝クリケットCUの1ラウンドあたりの平均マーク数。総マーク数÷8。得点ではなくマーク数で見るのは、20〜15とBULLで1マークあたりの点数が違うためです。例: 24マーク → 3.00。こちらも Skill Stat（加重平均×0.7＋中央値×0.3）です。',
  ppd: 'PPD＝カウントアップの1投あたりの平均点。スコア÷24（＝PPR÷3）。PHOENIXは01をこの単位で判定するので、PHX Practice Rating の計算に使います。例: 584点 → 24.33。',
  cons: 'Consistency＝同じ水準をどれだけ繰り返せているかの再現性スコア（0〜100）。対象ゲームのばらつき（標準偏差÷平均）から算出し、ブレが小さいほど高くなります。目安は 85以上=S / 70以上=A / 55以上=B / 40以上=C。平均が同じでも「毎回800点前後」の方が「1000点と550点を行き来」より高く出ます。レーティング自体は上下させない別指標です。',
  trend: '直近10ゲームのレーティングと、その前の10ゲームのレーティングの差。+0.15以上で ↑ Improving、−0.15以下で ↓ Declining、その間は → Stable。1ゲームごとの上下ではなく10ゲーム単位の傾向を見ます。合計20ゲーム貯まると表示されます（比較するゲーム数は設定で変更可）。',
  mt: 'Match Transfer＝自宅で出せている力を本番でどれだけ再現できているか。「本番の01スタッツ÷自宅のPPR」と「本番のMPR÷自宅のMPR」の平均です。100%に近いほど本番でも普段どおり投げられている、低いほど本番で崩れている、という読み方。履歴のDARTSLIVE記録を入れると計算されます。',
  mode: 'Practice＝新しい算出方法（直近ほど重い加重平均＋中央値で Skill Stat を出し、DARTSLIVE/PHOENIXの実際の境界表に線形補間）。旧方式＝導入前の計算（直近30ゲームの単純平均、PPR=5×Rt+30の式）。記録は共通なので、いつでも切り替えて見比べられます。',
  recentN: 'レーティングの計算に使う直近ゲーム数。カウントアップとクリケットCUで別々に数えます。少なくすると今の調子に敏感になり、多くすると安定します（既定30）。',
  w1: '直近1〜10ゲームに掛ける重み。大きいほど最近の成績が強く反映されます（既定1.00）。',
  w2: '11〜20ゲーム前に掛ける重み（既定0.75）。',
  w3: '21〜30ゲーム前に掛ける重み（既定0.50）。0にするとその範囲を計算から除外できます。',
  avgRatio: 'Skill Stat のうち「加重平均」が占める割合（既定0.70）。大きくすると好調・不調がそのまま数値に出ます。',
  medRatio: 'Skill Stat のうち「中央値」が占める割合（既定0.30）。大きくすると、会心の1ゲームや大崩れ1ゲームの影響が小さくなります。',
  mix01: '総合レーティングでカウントアップ（01能力）が占める割合（既定0.50）。',
  mixCri: '総合レーティングでクリケットCUが占める割合（既定0.50）。01との合計が1.0になるようにするのが基本です（合計が1でなくても比率として扱います）。',
  cvZero: 'Consistency が0点になるばらつきの大きさ（変動係数＝標準偏差÷平均）。既定0.35。小さくすると採点が厳しく、大きくすると甘くなります。',
  trendWindow: 'Trend で比較するゲーム数（既定10＝「直近10G」と「その前の10G」を比較）。表示にはこの2倍のゲーム数が必要です。',
  transferN: 'Match Transfer に使う本番（DARTSLIVE）記録の件数を新しい順で指定します（既定5）。',
  qualMode: '項目ごと（既定）＝そのラウンドで実際に動かした項目だけを記録します。気づいた項目だけ評価でき、動かさなかった項目は「未評価」として平均から除外されます。各項目の平均は、その項目を評価したラウンドだけで計算します。／ラウンドごと（旧仕様）＝1つでも動かしたラウンドは、触っていない項目も6点（普通）として5項目すべてを記録します。',
};
function prHelpBtn(k) { return `<button class="qhelp" onclick="qHelp('pr_${k}')">?</button>`; }
function prTip(k) { return QHELP['pr_' + k] ? `<div class="qtip">${escHtml(PR_HELP[k])}</div>` : ''; }

/* ---- ホームのレーティングカード ---- */
function prNum(v, d) { return v == null ? '—' : rtFix(v, d == null ? 2 : d); }
function practiceCard(ds, after) {   // after: レーティング枠の直下に差し込むカード
  const pr = practiceRatingOf(pcCu(), pcCri());
  const today = practiceRatingOf(pcCu().filter(g => g.date === ds), pcCri().filter(g => g.date === ds));
  const mt = matchTransferNow(pr);
  const tr = pr.trend;
  const tl = tr ? trendLabel(tr.diff) : null;
  const cell = (v, l, color, hk) => `<div><div class="v"${color ? ` style="color:${color}"` : ''}>${v}</div><div class="l">${l}${hk ? prHelpBtn(hk) : ''}</div></div>`;
  if (pr.practiceRating == null) {
    return `<div class="card"><h3>Practice Rating</h3>
      <div class="sub center">COUNT-UP / CRICKET COUNT-UP をプレイすると表示されます</div></div>
      ${after || ''}`;
  }
  return `<div class="card">
    <h3>Practice Rating<span class="sub" style="font-weight:400">　直近${pr.cfg.recentN}G・自宅練習</span></h3>
    <div class="rt-main"><span class="rt-num">${prNum(pr.practiceRating)}</span><span class="rt-fl">${flightOf(Math.floor(pr.practiceRating))}フライト</span></div>
    <div class="prmix">
      <span><i>DL Practice Rating</i><b>${prNum(pr.dlPracticeRating)}</b></span>
      <span><i>PHX Practice Rating</i><b>${prNum(pr.phxPracticeRating)}</b></span>
    </div>
    <div class="statgrid" style="margin-top:10px">
      ${cell(pr.dl01 ? prNum(pr.dl01.skill, 2) : '—', `PPR<br>DL Rt ${pr.dl01 ? prNum(pr.dl01.rating) : '—'}`, 'var(--yel)', 'ppr')}
      ${cell(pr.dlCri ? prNum(pr.dlCri.skill, 2) : '—', `MPR<br>DL Rt ${pr.dlCri ? prNum(pr.dlCri.rating) : '—'}`, 'var(--yel)', 'mpr')}
      ${cell(pr.phx01 ? prNum(pr.phx01.skill, 2) : '—', `PPD<br>PHX Rt ${pr.phx01 ? prNum(pr.phx01.rating) : '—'}`, '', 'ppd')}
    </div>
    ${prTip('ppr')}${prTip('mpr')}${prTip('ppd')}
    <div class="statgrid" style="margin-top:8px">
      ${cell(pr.consistency != null ? pr.consistency : '—', `Consistency<br>/100${pr.consistency != null ? '（' + consistencyGrade(pr.consistency) + '）' : ''}`,
        pr.consistency != null && pr.consistency >= 70 ? 'var(--green)' : '', 'cons')}
      ${cell(tr ? (tr.diff >= 0 ? '+' : '') + prNum(tr.diff, 2) : '—', `${pr.cfg.trendWindow * 2}G Trend<br>${tl ? tl.icon + ' ' + tl.text : '記録が貯まると表示'}`,
        tr ? (tr.diff >= 0.15 ? 'var(--green)' : tr.diff <= -0.15 ? '#ff9d96' : '') : '', 'trend')}
      ${cell(mt ? prNum(mt.total, 0) + '%' : '—', `Match Transfer<br>${mt ? '本番' + mt.n + '件と比較' : '本番記録が必要'}`, '', 'mt')}
    </div>
    ${prTip('cons')}${prTip('trend')}${prTip('mt')}
    ${today.practiceRating != null ? `<div class="rt-today" style="margin-top:10px"><span class="lbl">今日のみ</span><span class="rt-today-num">${prNum(today.practiceRating)}</span><span class="rt-today-fl">${flightOf(Math.floor(today.practiceRating))}</span></div>
    <div class="rt-detail" style="margin-top:6px">
      01: ${today.dl01 ? `PPR ${prNum(today.dl01.skill)}（Rt.${prNum(today.dl01.rating)}）` : '—'}<br>
      CRICKET: ${today.dlCri ? `MPR ${prNum(today.dlCri.skill)}（Rt.${prNum(today.dlCri.rating)}）` : '—'}
    </div>` : ''}
    ${(() => {
      const e = liveEstimate();
      if (!e) return '';
      return `<div class="rt-today" style="margin-top:8px"><span class="lbl">本番想定<br><span style="font-size:9px">${e.baseLabel}から</span></span><span class="rt-today-num" style="font-size:20px">Rt.${e.down.toFixed(1)}〜${e.up.toFixed(1)}</span><span class="rt-today-fl">${flightOf(Math.floor(e.center))}</span></div>`;
    })()}
    <div class="sub center" style="margin-top:8px">※DARTSLIVE / PHOENIX の公式レーティングではなく、自宅練習用の独自指標です（ファットブル基準）</div>
  </div>
  ${after || ''}
  ${prDetailCard(pr)}`;
}
/* 直近30ゲームの内訳 */
function prDetailCard(pr) {
  if (!pr || (!pr.dl01 && !pr.dlCri)) return '';
  // 主要な数値は大きめの枠で、残りはラベル＋値の1行で見せる
  const cell = (val, label) => `<span><b>${val}</b><i>${label}</i></span>`;
  const row = (l, v) => `<div class="prow"><span>${l}</span><b>${v}</b></div>`;
  const cons = x => x.consistency != null ? `${x.consistency} / 100（${consistencyGrade(x.consistency)}）` : '—';
  const cu = pr.dl01, cr = pr.dlCri;
  return `<div class="card">
    <h3>直近ゲームの内訳</h3>
    ${cu ? `<div class="prsec"><span class="tybadge cu">COUNT-UP</span><span class="sub">${cu.n}ゲーム</span></div>
      <div class="prmix">
        ${cell(prNum(cu.avg * 8, 1), '平均スコア')}
        ${cell(prNum(cu.median * 8, 1), '中央値')}
      </div>
      <div class="prmix plain">
        ${cell(prNum(cu.skill, 2), 'PPR')}
        ${cell(prNum(pr.phx01 ? pr.phx01.skill : null, 2), 'PPD')}
      </div>
      ${row('最高 / 最低', `${prNum(cu.best * 8, 0)} / ${prNum(cu.worst * 8, 0)}`)}
      ${row('ばらつき（標準偏差）', `${prNum(cu.stdev * 8, 1)}点`)}
      ${row('Consistency', cons(cu))}` : ''}
    ${cr ? `<div class="prsec" style="margin-top:14px"><span class="tybadge cri">CRICKET COUNT-UP</span><span class="sub">${cr.n}ゲーム</span></div>
      <div class="prmix">
        ${cell(prNum(cr.avg, 2), '平均MPR')}
        ${cell(prNum(cr.median, 2), '中央値')}
      </div>
      <div class="prmix plain">
        ${cell(prNum(cr.skill, 2), 'MPR（Skill）')}
        ${cell(prNum(cr.stdev, 2), 'ばらつき')}
      </div>
      ${row('最高 / 最低 MPR', `${prNum(cr.best, 2)} / ${prNum(cr.worst, 2)}`)}
      ${row('Consistency', cons(cr))}` : ''}
    <div class="sub" style="margin-top:8px">Skill Stat = 加重平均×${pr.cfg.avgRatio} + 中央値×${pr.cfg.medRatio}（重み 直近10G=${pr.cfg.w1} / 11〜20G=${pr.cfg.w2} / 21〜30G=${pr.cfg.w3}）。ベストスコアはRatingに影響しません。</div>
  </div>`;
}
/* 旧方式（互換）のカード */
function legacyRatingCard(ds, rAll, rToday) {
  const block = r => r.totalF == null
    ? '<div class="sub center">ゲームをプレイすると表示されます</div>'
    : `<div class="rt-main"><span class="rt-num">Rt.${r.totalF.toFixed(2)}</span><span class="rt-fl">${flightOf(Math.floor(r.totalF))}フライト</span></div>
       <div class="rt-detail">
         01: ${r.ppr != null ? `PPR ${r.ppr.toFixed(2)}（Rt.${r.r01}）` : '—'}<br>
         CRICKET: ${r.mpr != null ? `MPR ${r.mpr.toFixed(2)}（Rt.${r.rcri}）` : '—'}
       </div>`;
  return `<div class="card">
    <h3>レーティング（旧方式・直近30G）</h3>
    ${block(rAll)}
    ${rToday.totalF != null ? `<div class="rt-today" style="margin-top:10px"><span class="lbl">今日のみ</span><span class="rt-today-num">Rt.${rToday.totalF.toFixed(2)}</span><span class="rt-today-fl">${flightOf(Math.floor(rToday.totalF))}</span></div>
    <div class="rt-detail" style="margin-top:6px">
      01: ${rToday.ppr != null ? `PPR ${rToday.ppr.toFixed(2)}（Rt.${rToday.r01}）` : '—'}<br>
      CRICKET: ${rToday.mpr != null ? `MPR ${rToday.mpr.toFixed(2)}（Rt.${rToday.rcri}）` : '—'}
    </div>` : ''}
    ${(() => {
      const e = liveEstimate();
      if (!e) return '';
      return `<div class="rt-today" style="margin-top:8px"><span class="lbl">本番想定<br><span style="font-size:9px">${e.baseLabel}から</span></span><span class="rt-today-num" style="font-size:20px">Rt.${e.down.toFixed(1)}〜${e.up.toFixed(1)}</span><span class="rt-today-fl">${flightOf(Math.floor(e.center))}</span></div>`;
    })()}
    <div class="sub center" style="margin-top:6px">※ファットブル基準の換算値です（設定で Practice Rating に戻せます）</div>
  </div>`;
}
function ratingCardHTML(ds, rAll, rToday, after) {
  return isPracticeMode() ? practiceCard(ds, after) : legacyRatingCard(ds, rAll, rToday) + (after || '');
}
/* 設定変更 */
function setRatingCfg(k, v) {
  DB.settings.rating = DB.settings.rating || {};
  const n = parseFloat(v);
  if (isNaN(n)) delete DB.settings.rating[k]; else DB.settings.rating[k] = n;
  saveDB(); render();
}
function setRatingMode(m) { DB.settings.ratingMode = m; saveDB(); render(); }
function resetRatingCfg() { DB.settings.rating = {}; saveDB(); render(); }

/* ================= 目標 ================= */
function goalList(ds) {
  const g = DB.settings.goals, out = [];
  if (g.cuBest > 0) {
    const s = dayStats(ds, 'cu');
    out.push({ label: `カウントアップ ${g.cuBest}点`, met: !!s && s.best >= g.cuBest });
  }
  if (g.criBest > 0) {
    const s = dayStats(ds, 'cri');
    out.push({ label: `クリケットCU ${g.criBest}点`, met: !!s && s.best >= g.criBest });
  }
  return out;   // アワードカウンターは目標対象外（カウント機能のみ）
}
function dayStatus(ds) {
  const played = DB.games.some(g => g.date === ds);
  const e = DB.days[ds];
  const memo = !!(e && e.memo);
  const adj = !!(e && ((e.adj && Object.values(e.adj).some(v => v)) || (e.hadj && Object.values(e.hadj).some(v => v)) || e.free || e.bounce));
  const goals = goalList(ds);
  return { activity: played || memo || adj, played, total: goals.length, met: goals.filter(x => x.met).length };
}

/* ================= 画面制御 ================= */
const $ = s => document.querySelector(s);
let PAGE = 'home';
let G = null;                 // 進行中のゲーム {type, darts:[], fin:savedGame|null}
let M = 1;                    // シングル/ダブル/トリプル
let HTAB = 'days';            // 履歴タブ
let HM = METRICS[0].k;        // グラフ指標（初期表示はプルダウン最上部の項目）
let HP = 30;                  // グラフ期間
let CAL = { y: new Date().getFullYear(), m: new Date().getMonth() };

let LAST_PAGE = null;
function nav(p) { timerStop(); PAGE = p; render(); }
function render() {
  checkBullRollover();   // プレイ日付を回った中断データを自動完了
  checkCrkRollover();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.p === PAGE));
  // 同じ画面の再描画ではスクロール位置を保つ（カウンターの +/− で先頭に戻らないように）
  const samePage = PAGE === LAST_PAGE;
  const y = window.scrollY;
  const side = document.querySelector('#view .split>div:last-child');
  const sideY = side ? side.scrollTop : 0;
  // プレイ中: 広い画面では2カラム化、さらに1画面固定レイアウト（スクロール無効・ナビ非表示）
  const inGame = (PAGE === 'play' && !!G && !G.fin) || (PAGE === 'robot' && !!RB && RB.stage === 'play');
  $('#view').classList.toggle('wide', inGame);
  $('#view').classList.toggle('game', inGame);
  document.body.classList.toggle('ingame', inGame);
  ({ home: renderHome, play: renderPlay, hist: renderHist, ana: renderAna, cal: renderCal, set: renderSet, robot: renderRobot })[PAGE]();
  if (inGame) {
    const controls = document.querySelector('#view .playhead > span:last-child');
    if (controls) controls.insertAdjacentHTML('afterbegin', freeRoundChipHTML(todayStr()));
  }
  setNextBanner();                                     // 練習セット中は結果画面の先頭に次のゲームを出す
  // カードが3枚以上ある画面だけ多段組みにする（1枚だけの画面は横幅いっぱいで見せる）
  $('#view').classList.toggle('cols', !inGame && document.querySelectorAll('#view > .card').length >= 3);
  if (samePage) {
    if (y) window.scrollTo(0, y);
    const side2 = document.querySelector('#view .split>div:last-child');
    if (side2 && sideY) side2.scrollTop = sideY;
  } else {
    window.scrollTo(0, 0);
  }
  LAST_PAGE = PAGE;
}

/* ================= フリースローのブル率 =================
   フリースローカウンター（投げたラウンド）とアワードカウンターの「ゲーム外」分から推定する。
   ブル本数 = ONE BULL×1 + LOW TON×2 + HIGH TON×2 + ハットトリック×3（BLACKはハットに含まれるので数えない）
   ブル率 = ブル本数 ÷（ラウンド×3）。想定レーティングは 01 基準 PPR = 30 + 1.2×ブル率 から換算（目安） */
function ftBullOf(ds) {
  const a = awardSplit(ds, false).out;
  const n = k => Number(a[k]) || 0;
  // 投げたラウンド（ゲーム外）から、TRIPLE・NO TRIPLE・BED で数えたトリプル練習のラウンドを除いた分だけをブル率の母数にする
  // （BEDはアワードカウンターで数える＝ゲーム外分は押したとき投げたラウンドにも＋1されているので、ここで同数を差し引く）
  const bed = n('bed20') + n('bed19') + n('bed18') + n('bed17') + n('bed16') + n('bed15');
  // 新モデル（ターゲット別トリプル練習）の n0+n1+n2 ラウンドも母数から除外（n3 は上の bed 差し引きでカバー）
  const r = Math.max(0, dayNumSplit(ds, 'free').out - dayNum(ds, 'triple') - dayNum(ds, 'notriple') - bed - triNon3Rounds(ds));
  const one = n('onebull'), two = n('lowton') + n('highton'), hat = n('hat');
  return { rounds: r, bulls: one + two * 2 + hat * 3, one, two, hat };
}
function ftBullSum(list) {
  const s = { rounds: 0, bulls: 0, one: 0, two: 0, hat: 0 };
  list.forEach(o => { for (const k in s) s[k] += o[k]; });
  // アワードの数がラウンドを超えるとき（ラウンドを数え忘れた等）はブル率を出さない
  s.ok = s.rounds > 0 && s.one + s.two + s.hat <= s.rounds;
  s.rate = s.ok ? Math.min(100, s.bulls / (s.rounds * 3) * 100) : null;
  s.rt = s.rate != null ? rt01Frac(30 + 1.2 * s.rate) : null;
  return s;
}
/* cls: 置き場所のクラス（ホームは狭い画面用 hide-wide と広い画面用 only-wide colstart の2枚、プレイは colstart の1枚） */
function ftBullCardHTML(ds, cls) {
  const days = Object.keys(DB.days).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= ds);
  if (!days.includes(ds)) days.push(ds);
  const per = days.map(d => [d, ftBullOf(d)]);
  const today = ftBullSum(per.filter(([d]) => d === ds).map(x => x[1]));
  const month = ftBullSum(per.filter(([d]) => d.slice(0, 7) === ds.slice(0, 7)).map(x => x[1]));   // 今月1日〜今日の累計
  const all = ftBullSum(per.map(x => x[1]));
  if (!all.rounds) return '';
  const pct = s => s.rate != null ? Number(s.rate).toFixed(1) : '—';
  const rt = s => s.rt != null ? Number(s.rt).toFixed(2) : '—';
  const fl = s => s.rt != null ? `<i>${flightOf(Math.floor(s.rt))}</i>` : '';
  const block = (title, s) => `<div class="ftb-col">
      <div class="ftb-ttl">${title}</div>
      <div class="ftb-rate">${pct(s)}<small>%</small></div>
      <div class="ftb-rt">想定 Rt.${rt(s)}${fl(s)}</div>
      <div class="sub">${Number(s.rounds) || 0}R / ブル ${Number(s.bulls) || 0}本</div>
    </div>`;
  const warn = [today, month, all].some(s => s.rounds && !s.ok)
    ? '<div class="sub" style="margin-top:6px;color:#ff9d96">アワードの数が投げたラウンドより多い日があるため、その集計はブル率を出していません</div>' : '';
  return `<div class="card ftbull${cls ? ' ' + cls : ''}">
    <h3>フリースローのブル率${tipBtn()}</h3>
    ${tipNote('プレイ画面のフリースローカウンター（投げたラウンド）とアワードカウンターのゲーム外の数から推定します。ブル本数 = ONE BULL×1 + LOW TON×2 + HIGH TON×2 + ハットトリック×3。想定レーティングは PPR = 30 + 1.2×ブル率（DARTSLIVE 01基準の目安）から換算しています。ゲーム内の記録は含みません。')}
    <div class="ftb-grid">${block('今日', today)}${block(`今月（${Number(ds.slice(5, 7))}月）`, month)}${block('通算', all)}</div>
    ${warn}
  </div>`;
}

/* ================= ホーム ================= */
/* 今日のブル数・トリプル数（全ゲーム累計）のカード。
   広い画面（折り畳みを開いたときなど）は右カラムの先頭、狭い画面はレーティング枠の下に置く。
   同じカードを2か所に出して CSS で表示を切り替えている（.hide-wide / .only-wide） */
function todayHitsCardHTML(ds, cls) {
  const h = dayHits(ds);
  const note = [];
  if (h.games) note.push(`全${h.games}ゲーム${h.n ? ` / ${h.n}投` : ''}`);
  if (h.dl) note.push(`うちDARTSLIVE ${h.dl}本`);
  const skipLabel = h.skip.map(t => TYPE_LABEL[t] || t).join('・');
  return `<div class="card ${cls || ''}">
    <h3>今日のヒット（全ゲーム累計）</h3>
    <div class="statgrid" style="grid-template-columns:1fr 1fr">
      <div><div class="v" style="color:var(--red)">${h.bull}</div><div class="l">ブル<br>（アウト・イン含む）</div></div>
      <div><div class="v" style="color:var(--green)">${h.tri}</div><div class="l">トリプル<br>（ブル以外）</div></div>
    </div>
    <div class="sub center" style="margin-top:6px">うちインブル ${h.ibull}本${note.length ? `　/　${note.join('　/　')}` : ''}</div>
    ${skipLabel ? `<div class="sub" style="margin-top:6px">${skipLabel}は1本ごとの内訳を記録していないため含みません</div>` : ''}
  </div>`;
}
function renderHome() {
  const ds = todayStr();
  const cuS = dayStats(ds, 'cu');
  const crG = gamesOn(ds, 'cri');
  const crS = dayStats(ds, 'cri');
  const mpr = mprOf(crG);
  const rAll = ratingInfo(recentGames('cu', 30), recentGames('cri', 30));
  const rToday = ratingInfo(gamesOn(ds, 'cu'), crG);
  const goals = goalList(ds);
  const met = goals.filter(g => g.met).length;

  const statBlock = (title, s, extra) => `
    <h3>${title}</h3>
    ${s ? `<div class="statgrid">
      <div><div class="v">${s.best}</div><div class="l">最高</div></div>
      <div><div class="v">${s.min}</div><div class="l">最低</div></div>
      <div><div class="v">${s.avg.toFixed(1)}</div><div class="l">平均</div></div>
    </div>
    <div class="sub center" style="margin-top:6px">${s.n}ゲーム${s.dl ? '＋DL記録' : ''}${extra || ''}</div>`
    : '<div class="sub">まだ記録がありません</div>'}`;

  $('#view').innerHTML = `
  <h2>ホーム${DB.settings.dateOverride ? ` <span class="badge part">記録日: ${fmtDate(DB.settings.dateOverride)}（手動）</span>` : ''}</h2>

  ${ftBullCardHTML(ds, 'hide-wide')}

  ${ratingCardHTML(ds, rAll, rToday, todayHitsCardHTML(ds, 'hide-wide'))}

  ${(() => {
    const rt = +DB.settings.goals.targetRt || 0;
    if (!rt) return '';
    const avgOf = gs => gs.length ? gs.reduce((s, g) => s + g.total, 0) / gs.length : null;
    const rc = recentGames('cu', 30), rr = recentGames('cri', 30);
    const curCuAvg = avgOf(rc), curPPR = curCuAvg != null ? curCuAvg / 8 : null;
    const curCriAvg = avgOf(rr), curMPR = mprOf(rr);
    const tot = totalBullRate(), curBull = tot ? tot.rate : null;
    // 各項目を「今の値 / 目標値」＋達成率バー＋残りで表示する
    const cmp = (label, cur, tgt, unit, dec) => {
      const f = v => v == null ? '—' : (dec ? v.toFixed(dec) : Math.round(v)) + unit;
      const pct = (cur != null && tgt > 0) ? Math.max(0, Math.min(100, cur / tgt * 100)) : 0;
      let cls = '', gap = '<span class="bdr-gap">記録なし</span>';
      if (cur != null) {
        const met = cur >= tgt - 1e-9, d = cur - tgt;
        cls = met ? 'met' : 'short';
        gap = met
          ? `<span class="bdr-gap">✓ 達成（+${dec ? d.toFixed(dec) : Math.round(d)}${unit}）</span>`
          : `<span class="bdr-gap">あと ${dec ? (-d).toFixed(dec) : Math.round(-d)}${unit}　達成率 ${pct.toFixed(0)}%</span>`;
      }
      return `<div class="bdr ${cls}">
        <div class="bdr-top"><span class="bl">${label}</span><span class="bv">${f(cur)}<i> / 目標 ${f(tgt)}</i></span></div>
        <div class="bdr-bar"><i style="width:${pct.toFixed(1)}%"></i></div>
        ${gap}
      </div>`;
    };
    const met = [[curCuAvg, tgtCountup(rt)], [curPPR, tgtPPR(rt)], [curBull, tgtBull(rt)], [curCriAvg, tgtCricket(rt)], [curMPR, tgtMPR(rt)]]
      .filter(([c, t]) => c != null && c >= t - 1e-9).length;
    return `<div class="card">
      <div class="bdr-head">
        <span class="ttl">🎯 目標のボーダー</span>
        <span class="rt">Rt.${rt.toFixed(1)}<i>${flightOf(Math.floor(rt))}</i></span>
      </div>
      <div class="sub center" style="margin-bottom:8px">5項目中 <b style="color:${met === 5 ? 'var(--green)' : 'var(--tx)'};font-size:15px">${met}</b> 項目が到達</div>
      ${cmp('カウントアップ', curCuAvg, tgtCountup(rt), '点')}
      ${cmp('PPR', curPPR, tgtPPR(rt), '', 2)}
      ${cmp('ブル率', curBull, tgtBull(rt), '%', 1)}
      ${cmp('クリケットCU', curCriAvg, tgtCricket(rt), '点')}
      ${cmp('MPR', curMPR, tgtMPR(rt), '', 2)}
      <div class="sub" style="margin-top:10px">大きい数字が「今」（直近30ゲーム平均・ブル率はトータル）、その右が目標値です。DARTSLIVE基準の目安です。</div>
    </div>`;
  })()}

  ${(() => {   // 広い画面（折り畳みを開いたとき）は右カラムの先頭にブル率、その下に今日のヒット
    const fb = ftBullCardHTML(ds, 'only-wide colstart');
    return fb + todayHitsCardHTML(ds, fb ? 'only-wide' : 'only-wide colstart');
  })()}

  <div class="card">${statBlock('カウントアップ（今日）', cuS, (() => {
    if (!cuS) return '';
    const db = dayBulls(ds);
    const tot = totalBullRate();
    let extra = ` / 1R平均スタッツ ${(cuS.avg / 8).toFixed(2)}`;
    if (db && db.rounds) extra += `<br>1R平均ブル ${(db.appB / db.rounds).toFixed(2)}本（アウト・イン含む）`;
    const parts = [];
    if (db && db.rate != null) parts.push(`今日のブル率 ${db.rate.toFixed(1)}%`);
    if (tot) parts.push(`トータル ${tot.rate.toFixed(1)}%`);
    if (parts.length) extra += `<br>${parts.join(' / ')}`;
    return extra;
  })())}</div>

  <div class="card">${statBlock('クリケットCU（今日）', crS, mpr != null ? ` / 1R平均マーク(MPR) ${mpr.toFixed(2)}` : '')}</div>

  ${(() => {
    const d = cnuDayStats(ds);
    if (!d) return '';
    const gs = gamesOn(ds, 'cnu');
    const byNum = {};
    gs.forEach(g => { (byNum[g.num] = byNum[g.num] || []).push(g.total); });
    const rows = Object.keys(byNum).map(Number).sort((a, b) => b - a).map(n => {
      const t = byNum[n], best = Math.max(...t), min = Math.min(...t), avg = t.reduce((s, x) => s + x, 0) / t.length;
      return `<div class="sub" style="font-size:13px;padding:3px 0;color:var(--tx)">No.${n}：最高 ${best} / 最低 ${min} / 平均 ${avg.toFixed(1)}<span class="sub">（${t.length}G）</span></div>`;
    }).join('');
    return `<div class="card">
      <h3>クリケナンバーCU（今日）</h3>
      <div class="sub center" style="margin-bottom:6px">全${d.n}ゲーム / MPR ${d.mpr.toFixed(2)} / トリプル率 ${d.tripleRate.toFixed(1)}%</div>
      ${rows}
      <div class="sub" style="margin-top:6px">最高・最低・平均はナンバー別。MPR・トリプル率は全ナンバー合算。</div>
    </div>`;
  })()}

  ${(() => {
    const b = bulStats(ds);
    if (!b.allN) return '';
    return `<div class="card">
      <h3>連続ブルチャレンジ</h3>
      <div class="statgrid">
        <div><div class="v" style="color:var(--yel)">${b.best}</div><div class="l">最高連続（通算）${b.bestDate ? `<br>${recDate(b.bestDate)}` : ''}</div></div>
        <div><div class="v">${b.avg.toFixed(1)}</div><div class="l">平均<br>（${b.allN}回）</div></div>
        <div><div class="v" style="color:var(--green)">${b.todayBest != null ? b.todayBest : '—'}</div><div class="l">今日の最高${b.todayN ? `<br>（${b.todayN}回）` : ''}</div></div>
      </div>
      ${b.todayN ? `<div class="sub center" style="margin-top:6px">今日の平均 ${b.todayAvg.toFixed(1)}本</div>` : ''}
    </div>`;
  })()}

  ${(() => {
    const rc = rckStats(ds);
    if (!rc.allN) return '';
    const top = rc.miss.filter(m => m.miss > 0).slice(0, 3);
    return `<div class="card">
      <h3>ランダムクリケチャレンジ</h3>
      <div class="statgrid">
        <div><div class="v" style="color:var(--yel)">${rc.best.toFixed(2)}</div><div class="l">最高MPR${rc.bestDate ? `<br>${recDate(rc.bestDate)}` : ''}</div></div>
        <div><div class="v">${rc.avg.toFixed(2)}</div><div class="l">平均MPR<br>（${rc.allN}G）</div></div>
        <div><div class="v" style="color:var(--green)">${rc.todayBest != null ? rc.todayBest.toFixed(2) : '—'}</div><div class="l">今日の最高</div></div>
      </div>
      ${top.length ? `<h3 style="margin-top:12px">ミスの傾向</h3>
        ${top.map((m, i) => `<div class="tgt-row"><span class="tl">${i === 0 ? '💧 ' : ''}${rcLabel(m.t)}<span class="sub">（${m.att}投）</span></span>
          <span class="tv" style="color:#ff9d96">ミス ${m.miss}</span><span class="tc">${m.missRate.toFixed(0)}%</span></div>`).join('')}`
        : '<div class="sub" style="margin-top:8px">ミスなし</div>'}
    </div>`;
  })()}

  ${(() => {
    const k = kikStats(ds);
    if (!k.allN) return '';
    const goal = +DB.settings.goals.kikTarget || 0;
    return `<div class="card">
      <h3>菊池山口練習法</h3>
      <div class="statgrid">
        <div><div class="v">${k.todayBest != null ? k.todayBest : '—'}</div><div class="l">今日の最少投数${k.todayN ? `<br>（${k.todayN}回）` : ''}</div></div>
        <div><div class="v">${k.todayAvg != null ? k.todayAvg.toFixed(1) : '—'}</div><div class="l">今日の平均</div></div>
        <div><div class="v" style="color:var(--yel)">${k.allAvg != null ? k.allAvg.toFixed(1) : '—'}</div><div class="l">通算平均<br>（${k.allN}回）</div></div>
      </div>
      <div class="sub center" style="margin-top:6px">自己ベスト ${k.allBest}投${k.allBestDate ? `（${fmtDate(k.allBestDate)}）` : ''}${goal ? `　/　目標 ${goal}投` : ''}</div>
      <h3 style="margin-top:12px">ナンバー別の平均投数</h3>
      ${KIK_NUMS.map(n => {
        const a = k.perAvg[n], t = k.perAvgToday[n];
        return `<div class="tgt-row"><span class="tl">${kikLabel(n)}</span>
          <span class="tv">${t != null ? t.toFixed(1) + '投' : '—'}</span>
          <span class="tc">${a != null ? '通算 ' + a.toFixed(1) + '投' : '—'}</span></div>`;
      }).join('')}
      <div class="sub" style="margin-top:6px">左が今日の平均、右が通算の平均（10マークに要した投数）</div>
    </div>`;
  })()}

  ${softGames().some(g => g.type === 'cnu') ? cnuRankingCard() : ''}

  ${(() => {
    const bs = DB.bullSuspend, cs = DB.crkSuspend;
    const bActive = bs && bs.date === ds && (bs.darts || []).length;
    const cActive = cs && cs.date === ds && (cs.darts || []).length;
    if (!bActive && !cActive) return '';
    const rows = [];
    if (bActive) {
      const st = bullStats(bs.darts), total = bullChScore(bs.darts);
      rows.push(`<div class="ctr-row"><span class="name">🔵 ブルチャレンジ<br><span class="sub">${total}点${bs.target > 0 ? ' / 目標' + bs.target : ''}・${st.n}投（${st.rounds}R）</span></span><button class="btn small blue" onclick="startGame('bull')">再開</button></div>`);
    }
    if (cActive) {
      const st = crkStats(cs.darts, cs.num), total = crkScore(cs.darts, cs.num);
      rows.push(`<div class="ctr-row"><span class="name">🟣 クリケチャレンジ No.${cs.num}<br><span class="sub">${total}点${cs.target > 0 ? ' / 目標' + cs.target : ''}・${st.n}投（${st.rounds}R）</span></span><button class="btn small purple" onclick="startGame('crk')">再開</button></div>`);
    }
    return `<div class="card">
      <h3>中断中のチャレンジ（今日）</h3>
      ${rows.join('')}
      <div class="sub" style="margin-top:8px">日付が変わると自動的に記録が完了します。</div>
    </div>`;
  })()}

  ${steelCardHTML(ds, 'スティールの記録（今日）')}

  <div class="card">
    <h3>今日の目標 ${goals.length ? `（${met} / ${goals.length} 達成）` : ''}</h3>
    ${goals.length ? `
      <div class="gbar"><i style="width:${Math.round(met / goals.length * 100)}%"></i></div>
      ${goals.map(g => `<div class="goal-row ${g.met ? 'met' : 'unmet'}"><span class="mk">${g.met ? '✓' : '○'}</span>${escHtml(g.label)}</div>`).join('')}`
    : '<div class="sub">設定画面で1日の目標を設定できます</div>'}
    ${warnList(ds).map(w => `<div class="warn-row"><span class="mk">⚠</span>${escHtml(w.label)} 最低 ${w.min}（下限 ${w.lim} を下回りました）</div>`).join('')}
  </div>`;
}

function counterRow(ds, c, ctr, hard, sp) {
  const v = Number(ctr[c.k]) || 0;
  sp = sp || awardSplit(ds, !!hard);
  // 0の行は内訳も0/0なので出さない（画面の高さを節約）
  const splitNote = v > 0 ? `<br><span class="sub">ゲーム外 <b>${Number(sp.out[c.k]) || 0}</b>　/　ゲーム内 <b>${Number(sp.inn[c.k]) || 0}</b></span>` : '';
  const dl = (DB.days[ds] && DB.days[ds].dl && DB.days[ds].dl.awards) || {};
  const dlNote = !hard && dl[c.k] > 0 ? `<br><span class="sub">うちDARTSLIVE ${dl[c.k]}</span>` : '';
  const hn = !hard ? (hardAwardsNow(ds)[c.k] || 0) : 0;
  const hardNote = hn > 0 ? `<br><span class="sub hbnote">うちハードボード ${hn}</span>` : '';
  const h = hard ? ',1' : '';
  return `<div class="ctr-row${c.big ? ' big' : ''}">
    <span class="name">${escHtml(c.label)}${splitNote}${dlNote}${hardNote}</span>
    <button onclick="adjCounter('${ds}','${c.k}',-1${h})">−</button>
    <span class="cnt">${v}</span>
    <button onclick="adjCounter('${ds}','${c.k}',1${h})">＋</button>
  </div>`;
}
/* スティール時のナンバーカウンター: 今日のスティール記録＋プレイ中の確定済みダーツから自動集計（手動調整なし） */
const STEEL_NUM_CTRS = [
  ...[20, 19, 18, 17, 16, 15].map(n => ({ label: n + 'T', hit: d => d.seg === n && d.mult === 3 })),
  { label: 'BULL', hit: d => d.seg === 25 && d.mult !== 2 },
  { label: 'IN-BULL', hit: d => d.seg === 25 && d.mult === 2 },
];
function steelNumberCounters(ds) {
  const darts = [];
  steelOn(ds).forEach(g => (g.darts || []).forEach(d => { if (d && typeof d.seg === 'number') darts.push(d); }));
  if (G && G.steel && !G.fin && G.darts) G.darts.slice(0, G.confirmed || 0).forEach(d => { if (d && typeof d.seg === 'number') darts.push(d); });
  const adj = (DB.days[ds] && DB.days[ds].sadj) || {};
  return STEEL_NUM_CTRS.map(c => ({ label: c.label, n: Math.max(0, darts.filter(c.hit).length + (adj[c.label] || 0)) }));
}
function adjSteelCounter(ds, label, v) {
  const cur = (steelNumberCounters(ds).find(c => c.label === label) || {}).n || 0;
  if (v < 0 && cur <= 0) return;
  const d = day(ds);
  d.sadj = d.sadj || {};
  d.sadj[label] = (d.sadj[label] || 0) + v;
  saveDB();
  if ($('#modal-root').innerHTML) {
    const m = document.querySelector('#modal-root .modal');
    const top = m ? m.scrollTop : 0;
    MODAL_KIND === 'panel' ? openGamePanel() : openDay(ds);
    const m2 = document.querySelector('#modal-root .modal');
    if (m2 && top) m2.scrollTop = top;
  } else render();
}
/* フリースローカウンター（投げたR数）と弾かれカウンター: 日別の単純カウンター。days[ds].free / days[ds].bounce */
/* 復元したバックアップの値がそのままHTMLに入らないよう、必ず数値にして返す */
function dayNum(ds, k) { return Number(DB.days[ds] && DB.days[ds][k]) || 0; }
/* 弾かれた時に狙っていたナンバー: クリケットCUはそのラウンドの狙い、クリケナンバーCUは最初に選んだナンバー。それ以外は null（合計のみ） */
function bounceKey(ds) {
  if (!G || G.fin || PAGE !== 'play' || ds !== todayStr()) return null;
  if (G.type === 'cri') return CRI_TGT_LABEL[Math.min(Math.floor((G.confirmed || 0) / 3), 7)];
  if (G.type === 'cnu') return String(G.num);
  return null;
}
const BOUNCE_ORDER = ['20', '19', '18', '17', '16', '15', 'BULL', 'ALL'];
function bounceByText(ds) {
  const b = (DB.days[ds] && DB.days[ds].bounceBy) || {};
  return BOUNCE_ORDER.filter(k => b[k] > 0).map(k => `${k}×${b[k]}`).join(' ');
}
/* 日別カウンターを v だけ増減する（保存・再描画はしない）。変えられなかったら false */
function dayNumApply(ds, k, v) {
  const cur = dayNum(ds, k);
  if (v < 0 && cur <= 0) return false;
  const d = day(ds);
  if (k === 'bounce') {
    // ゲーム中に数えた分(bounceIn)とゲーム外の分を別々に持つ。減らせるのは今いる側の分だけ
    const inGame = !!(G && !G.fin && PAGE === 'play' && ds === todayStr());
    const bIn = bounceInOf(ds);
    if (v < 0 && (inGame ? bIn : cur - Math.min(cur, bIn)) <= 0) return false;
    const key = bounceKey(ds);
    if (key) {
      d.bounceBy = d.bounceBy || {};
      const c = d.bounceBy[key] || 0;
      if (v < 0 && c <= 0) return false;
      d.bounceBy[key] = c + v;
    }
    if (inGame) d.bounceIn = bIn + v;
  }
  d[k] = cur + v;
  if (k === 'bounce' && G && !G.fin && PAGE === 'play' && ds === todayStr()) G.bounce = Math.max(0, (G.bounce || 0) + v);
  // ゲーム外（プレイ選択画面）で数えたフリースロー・弾かれは、その時点の使用セッティング別にも控える
  // days[ds].ft[組み合わせ] = {dset, steel, free(R), bounce(本)}。ゲーム中の弾かれはゲーム記録側(g.bounce)で集計する
  if ((k === 'free' || k === 'bounce') && !(G && !G.fin) && PAGE === 'play' && ds === todayStr()) {
    const sn = dartSnap();
    if (sn) {
      const key = dsetText(sn) + (STEEL ? '|S' : '');
      d.ft = d.ft || {};
      const e = d.ft[key] = d.ft[key] || { dset: sn, steel: STEEL ? 1 : 0, free: 0, bounce: 0 };
      e.dset = sn;
      e[k] = Math.max(0, (e[k] || 0) + v);
    }
  }
  return true;
}
/* 保存して、開いている画面（日別詳細・プレイ中のシート・通常画面）を描き直す。モーダルはスクロール位置を保つ */
function saveAndRefreshDay(ds) {
  saveDB();
  if ($('#modal-root').innerHTML) {
    const m = document.querySelector('#modal-root .modal');
    const top = m ? m.scrollTop : 0;
    MODAL_KIND === 'panel' ? openGamePanel() : openDay(ds);
    const m2 = document.querySelector('#modal-root .modal');
    if (m2 && top) m2.scrollTop = top;
  } else render();
}
/* NO BULL（ブルが1本も入らなかったラウンド）・TRIPLE・NO TRIPLE は1R投げた記録でもあるので、投げたラウンドも一緒に増減する
   （TRIPLE・NO TRIPLE はトリプル練習用。投げたラウンドには入れるが、フリースローのブル率の計算には含めない） */
function adjDayNum(ds, k, v) {
  if (!dayNumApply(ds, k, v)) return;
  if (k === 'nobull' || k === 'triple' || k === 'notriple') dayNumApply(ds, 'free', v);
  saveAndRefreshDay(ds);
}
/* フリースローの画面（ゲームを始めていないプレイ画面）か。ここで押したアワードは投げたラウンドも＋1する */
function onFreeThrowScreen(ds) { return PAGE === 'play' && !G && ds === todayStr() && !$('#modal-root').innerHTML; }
/* 数字は合計（ゲーム外＋ゲーム内）。内訳は名前の下に出す。＋/−で変えられるのは、いま居る側（ゲーム外 / ゲーム内）の分 */
function dayNumRow(ds, k, label, unit) {
  const s = dayNumSplit(ds, k), u = unit || '';
  return `<div class="ctr-row big">
    <span class="name">${label}（合計）<br><span class="sub">ゲーム外 <b>${s.out}${u}</b>　/　ゲーム内 <b>${s.inn}${u}</b></span></span>
    <button onclick="adjDayNum('${ds}','${k}',-1)">−</button>
    <span class="cnt">${s.total}${u}</span>
    <button onclick="adjDayNum('${ds}','${k}',1)">＋</button>
  </div>`;
}
/* 内訳（ゲーム外/ゲーム内）を持たない単純な日別カウンターの行（TRIPLE・NO TRIPLE 用） */
function dayNumRowSimple(ds, k, label, unit) {
  const v = dayNum(ds, k), u = unit || '';
  return `<div class="ctr-row big">
    <span class="name">${label}</span>
    <button onclick="adjDayNum('${ds}','${k}',-1)">−</button>
    <span class="cnt">${v}${u}</span>
    <button onclick="adjDayNum('${ds}','${k}',1)">＋</button>
  </div>`;
}
/* フリースロー・弾かれ・NO BULL・TRIPLE・NO TRIPLEのカウンターを1枚のカードにまとめる。
   横向き（折り畳みを開いたときなど）の低い画面でも、カード分の余白を節約してスクロールなしで見えやすくする */
function freeThrowCardHTML(ds, cls) {
  return `<div class="card ftctr${cls ? ' ' + cls : ''}">
    <h3>フリースローカウンター（今日）${tipBtn()}</h3>
    ${tipNote('1ラウンド（3投）投げるごとに＋1。ゲーム中に投げたラウンドも自動でゲーム内に加算します。この画面でアワードカウンター・NO BULLカウンターの＋を押したときや、ボード入力βでラウンドを確定したときも自動で＋1します。使用セッティングを選んでいれば、セッティング別にも記録します。')}
    ${dayNumRow(ds, 'free', '投げたラウンド', 'R')}
    ${ftbRounds(ds).length ? `<div class="sub" style="margin-top:6px">うちボード入力 <b>${ftbRounds(ds).length}</b>R</div>` : ''}
    <h3 class="ftsub">弾かれカウンター（今日）${tipBtn()}</h3>
    ${tipNote('ダーツがボードに弾かれた本数。各ゲームの画面上部でも数えられます（同じ数値）。クリケットCU・クリケナンバーCUでは、狙っていたナンバー別にも集計します。')}
    ${dayNumRow(ds, 'bounce', '弾かれた数', '本')}
    ${bounceByText(ds) ? `<div class="sub" style="margin-top:6px">狙い別: <b>${bounceByText(ds)}</b></div>` : ''}
    <h3 class="ftsub">NO BULLカウンター（今日）${tipBtn()}</h3>
    ${tipNote('ブルに1本も入らなかったラウンドの数。＋を押すと投げたラウンドも＋1、−で一緒に戻します（弾かれた本数は弾かれカウンターで別に数えます）。')}
    ${dayNumRow(ds, 'nobull', 'NO BULL', 'R')}
    <h3 class="ftsub">トリプル練習（今日）${tipBtn()}</h3>
    ${tipNote('狙ったターゲット(20〜15)のトリプルに何本入ったかを、上部の「簡易TRIPLE」で記録します。THREE TRIPLE は BED＋9マークを自動記録。トリプル練習のラウンドは投げたラウンドに含みますが、フリースローのブル率には入れません。')}
    ${triSummaryHTML(ds)}
  </div>`;
}
/* ゲーム画面の上部に今日のフリースロー合計とゲーム内ラウンドを小さく表示 */
function freeRoundChipHTML(ds) {
  const s = dayNumSplit(ds, 'free');
  return `<span class="fchip" title="ゲーム外 ${s.out}R / ゲーム内 ${s.inn}R">フリースロー <b>${s.total}R</b><small>ゲーム内 ${s.inn}R</small></span>`;
}
/* ================= 簡易カウントモード =================
   フリースロー中に NO BULL / ONE BULL / LOW TON / ハットトリック を、
   画面いっぱいの大きなボタンでタップ集計する。小さな＋ボタンを押さずに数えられる。 */
function scOn() { return !!DB.settings.simpleCount; }
function scTripleOn() { return !!DB.settings.simpleTriple; }
/* 簡易カウントと簡易TRIPLEカウントは同時には出さない。どちらかを付けたら他方は消す */
function setSimpleCount(on) { DB.settings.simpleCount = !!on; if (on) DB.settings.simpleTriple = false; saveDB(); render(); }
function setSimpleTriple(on) { DB.settings.simpleTriple = !!on; if (on) DB.settings.simpleCount = false; saveDB(); render(); }
/* nobull/triple/notriple は dayNum 系、onebull/lowton/hat・BED はアワード系。どちらも「投げたラウンド」を連動加算する既存処理に乗せる */
function scAdj(k, v) {
  const ds = todayStr();
  if (k === 'nobull' || k === 'triple' || k === 'notriple') adjDayNum(ds, k, v);
  else adjCounter(ds, k, v);
}
/* ===== トリプル練習（ターゲット別 0/1/2/3本）=====
   1ラウンド3投で、選んだターゲット(20〜15)のトリプルに何本入ったかを NO/ONE/TWO/THREE で記録。
   THREE TRIPLE = そのターゲットのトリプル3本 = BED＋9マークを自動でアワードカウンターに加算。
   各ラウンドは「投げたラウンド」に連動加算するが、フリースローのブル率の母数には入れない。 */
const TRI_TARGETS = ['20', '19', '18', '17', '16', '15'];
const TRI_CATS = [
  ['n0', 'NO TRIPLE',    'var(--red)'],
  ['n1', 'ONE TRIPLE',   'var(--yel)'],
  ['n2', 'TWO TRIPLE',   'var(--blue)'],
  ['n3', 'THREE TRIPLE', 'var(--green)'],
];
function triTargetCur() { const t = String(DB.settings.triTarget || '20'); return TRI_TARGETS.includes(t) ? t : '20'; }
function setTriTarget(t) { DB.settings.triTarget = String(t); saveDB(); render(); }
function triCell(ds, t) {
  const e = (DB.days[ds] && DB.days[ds].tri && DB.days[ds].tri[t]) || {};
  return { n0: +e.n0 || 0, n1: +e.n1 || 0, n2: +e.n2 || 0, n3: +e.n3 || 0 };
}
/* 1ラウンド分の集計（ラウンド数・総トリプル本数・投数・トリプル率） */
function triStat(c) {
  const rounds = c.n0 + c.n1 + c.n2 + c.n3;
  const triples = c.n1 + c.n2 * 2 + c.n3 * 3;
  const darts = rounds * 3;
  return { rounds, triples, darts, rate: darts ? triples / darts * 100 : 0 };
}
/* その日の全ターゲット合計（新モデル） */
function triAllCell(ds) {
  const s = { n0: 0, n1: 0, n2: 0, n3: 0 };
  TRI_TARGETS.forEach(t => { const c = triCell(ds, t); s.n0 += c.n0; s.n1 += c.n1; s.n2 += c.n2; s.n3 += c.n3; });
  return s;
}
/* ブル率の母数から差し引く「新モデルの n0+n1+n2 ラウンド」。n3 は BED 差し引きでカバーされる */
function triNon3Rounds(ds) { const s = triAllCell(ds); return s.n0 + s.n1 + s.n2; }
/* 1ラウンド記録（±1）。投げたラウンドに連動。n3 はそのターゲットの BED＋9マークを自動で加減 */
function triAdj(ds, t, cat, v) {
  const c = triCell(ds, t);
  if (v < 0 && (c[cat] || 0) <= 0) return;
  if (v < 0 && dayNum(ds, 'free') <= 0) return;
  const d = day(ds);
  d.tri = d.tri || {};
  d.tri[t] = d.tri[t] || { n0: 0, n1: 0, n2: 0, n3: 0 };
  d.tri[t][cat] = Math.max(0, (d.tri[t][cat] || 0) + v);
  dayNumApply(ds, 'free', v);
  if (cat === 'n3') {
    const cur = countersOn(ds);
    if (!(v < 0 && (Number(cur['bed' + t]) || 0) <= 0)) awardApply(ds, 'bed' + t, v);
    if (!(v < 0 && (Number(cur.m9) || 0) <= 0)) awardApply(ds, 'm9', v);
  }
  saveAndRefreshDay(ds);
}
/* トリプル練習のサマリ（通常のフリースローカウンター欄・日別詳細で共用）。全合計＋ターゲット別＋旧記録 */
function triSummaryHTML(ds) {
  const allSt = triStat(triAllCell(ds));
  const legacy = dayNum(ds, 'triple') + dayNum(ds, 'notriple');
  if (!allSt.rounds && !legacy) {
    return `<div class="sub">トリプル練習の記録はまだありません。上部の「簡易TRIPLE」から記録できます。</div>`;
  }
  const rows = TRI_TARGETS.map(x => { const s = triStat(triCell(ds, x)); return s.rounds ? `<tr><td>T${x}</td><td>${s.triples}</td><td>${s.darts}</td><td>${s.rate.toFixed(1)}%</td></tr>` : ''; }).join('');
  return `<div class="tri-sum">
    <div class="tri-tot-row grand"><span>トリプル合計（15〜20）</span><b>${allSt.triples}本 / ${allSt.darts}投 / 率 ${allSt.rate.toFixed(1)}%</b></div>
    ${rows ? `<table class="tri-table"><thead><tr><th>狙い</th><th>トリプル</th><th>投数</th><th>率</th></tr></thead><tbody>${rows}</tbody></table>` : ''}
    ${legacy ? `<div class="sub" style="margin-top:4px">旧記録: TRIPLE ${dayNum(ds, 'triple')}R / NO TRIPLE ${dayNum(ds, 'notriple')}R（ターゲット別以前の記録）</div>` : ''}
  </div>`;
}
/* 簡易TRIPLEカウント画面のBED折り畳みの開閉状態（保存せず、セッション中だけ保持。再描画でも閉じないように） */
let SC_BED_OPEN = false;
function toggleScBed() { SC_BED_OPEN = !SC_BED_OPEN; render(); }
function simpleCountHTML(ds) {
  const ctr = countersOn(ds);
  const items = [
    ['nobull',  'NO BULL',        dayNumSplit(ds, 'nobull').total, 'var(--red)'],
    ['onebull', 'ONE BULL',       Number(ctr.onebull) || 0,        'var(--blue)'],
    ['lowton',  'LOW TON',        Number(ctr.lowton) || 0,         'var(--yel)'],
    ['hat',     'HAT TRICK',      Number(ctr.hat) || 0,            'var(--green)'],
  ];
  const scTotal = items.reduce((a, it) => a + (Number(it[2]) || 0), 0);
  const scPct = n => scTotal ? Math.round(n / scTotal * 100) : 0;
  return `<div class="card sccard">
    <div class="sub center" style="margin-bottom:10px">タップで ＋1 ／ 右上の − で取り消し。押すと「投げたラウンド」も一緒に数えます。下の％は4項目合計に対する割合です。</div>
    <div class="simplecount">
      ${items.map(([k, label, n, color]) => `<button class="sc-btn" style="--sc:${color}" onclick="scAdj('${k}',1)">
        <span class="minus" onclick="event.stopPropagation();scAdj('${k}',-1)">−</span>
        <span class="lbl">${label}</span>
        <b class="num">${n}</b>
        <span class="pct">${scPct(n)}%</span>
      </button>`).join('')}
    </div>
  </div>`;
}
/* 簡易TRIPLEカウント画面: 狙うターゲット(20〜15)を選び、1R(3投)でトリプルが何本入ったかを
   NO / ONE / TWO / THREE TRIPLE で記録。THREE TRIPLE＝そのターゲットの BED＋9マークを自動加算。
   選択ターゲット・全ターゲット合計・ターゲット別のトリプル本数と率を表示する。 */
function simpleTripleHTML(ds) {
  const t = triTargetCur();
  const c = triCell(ds, t);
  const st = triStat(c);
  const allSt = triStat(triAllCell(ds));
  const cat = { n0: c.n0, n1: c.n1, n2: c.n2, n3: c.n3 };
  const pct = n => st.rounds ? Math.round(n / st.rounds * 100) : 0;
  const tgtBtns = TRI_TARGETS.map(x => `<button class="tri-tgt${x === t ? ' on' : ''}" onclick="setTriTarget('${x}')">${x}</button>`).join('');
  const bigBtns = TRI_CATS.map(([k, label, color]) => `<button class="sc-btn" style="--sc:${color}" onclick="triAdj('${ds}','${t}','${k}',1)">
      <span class="minus" onclick="event.stopPropagation();triAdj('${ds}','${t}','${k}',-1)">−</span>
      <span class="lbl">${label}</span>
      <b class="num">${cat[k]}</b>
      <span class="pct">${pct(cat[k])}%</span>
    </button>`).join('');
  const rows = TRI_TARGETS.map(x => { const s = triStat(triCell(ds, x)); return `<tr${x === t ? ' class="on"' : ''}><td>T${x}</td><td>${s.triples}</td><td>${s.darts}</td><td>${s.rate.toFixed(1)}%</td></tr>`; }).join('');
  return `<div class="card sccard">
    <div class="sub center" style="margin-bottom:8px">狙うターゲットを選び、1ラウンド(3投)ごとにトリプルが何本入ったかをタップ。THREE TRIPLE＝そのターゲットの BED＋9マークを自動で記録します。各ラウンドはブル率の母数には入れません。</div>
    <div class="tri-tgtrow"><span class="tri-tgtlbl">狙い</span>${tgtBtns}</div>
    <div class="simplecount tri4">${bigBtns}</div>
    <div class="tri-tot">
      <div class="tri-tot-row"><span>T${t}（選択中）</span><b>トリプル ${st.triples}本 / ${st.darts}投 / 率 ${st.rate.toFixed(1)}%</b></div>
      <div class="tri-tot-row grand"><span>全ターゲット合計（15〜20）</span><b>トリプル ${allSt.triples}本 / ${allSt.darts}投 / 率 ${allSt.rate.toFixed(1)}%</b></div>
    </div>
    <div class="tri-bytgt">
      <div class="sub" style="margin-bottom:4px">ターゲット別トータル</div>
      <table class="tri-table"><thead><tr><th>狙い</th><th>トリプル</th><th>投数</th><th>率</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
  </div>`;
}
/* 各ゲームの画面上部に置く弾かれカウンター（今日の合計を共有） */
function bounceChipHTML() {
  const ds = todayStr();
  const by = G && (G.type === 'cri' || G.type === 'cnu') ? bounceByText(ds) : '';
  const k = bounceKey(ds);
  return `<span class="bchip"><button onclick="adjDayNum('${ds}','bounce',-1)">−</button><span>弾かれ <b>${dayNum(ds, 'bounce')}</b></span><button onclick="adjDayNum('${ds}','bounce',1)">＋</button></span>`
    + (G && (G.type === 'cri' || G.type === 'cnu') ? `<span class="bby">${k ? `狙い ${k}` : ''}${by ? `<br>${by}` : ''}</span>` : '');
}
/* 入力パッドに置く「弾かれ」ボタン: タップで弾かれカウンター＋1（右上の − で取り消し）。数は今日の合計 */
function bncBtnHTML() {
  const ds = todayStr();
  return `<button class="bnc" onclick="adjDayNum('${ds}','bounce',1)">弾かれ<b>${dayNum(ds, 'bounce')}</b><span class="bm" onclick="event.stopPropagation();adjDayNum('${ds}','bounce',-1)">−</span></button>`;
}
/* 画面上部: クリケットCU・クリケナンバーCUは狙い別の内訳だけ小さく表示 */
/* 本番のカウントアップ・クリケットCU（レーティング対象）では「弾かれ」は1投を消費せずカウントだけ数える */
function bncCountOnly() { return G && (G.type === 'cu' || G.type === 'cri') && !G.practice; }
/* カウントアップ・クリケットCU・クリケナンバーCU・アレンジ練習: 弾かれは1投（0点）として入力し、弾かれカウンターも＋1。
   取り消しは「⌫ 戻す」（その1投と弾かれカウントを一緒に戻す）。
   ただし本番のcu/criはスコア入力を妨げずカウントのみ（取り消しはボタン右上の − で） */
function bncDartBtnHTML() {
  const ds = todayStr();
  const undo = bncCountOnly() ? `<span class="bm" onclick="event.stopPropagation();adjDayNum('${ds}','bounce',-1)">−</span>` : '';
  return `<button class="bnc" onclick="bounceDart()">弾かれ<b>${dayNum(ds, 'bounce')}</b>${undo}</button>`;
}
function bounceDart() {
  if (!G || G.fin) return;
  // 本番のカウントアップ・クリケットCU: 1投を消費せず弾かれカウントだけ＋1（スコア入力はそのまま続けられる）
  if (bncCountOnly()) { adjDayNum(todayStr(), 'bounce', 1); return; }
  // 練習のcu/cri、およびクリケナンバーCU・アレンジ練習: 従来どおり0点の1投として記録
  if (G.type === 'arr') { if (G.done) return; arrHit(0, 0, { bo: 1 }); }
  else {
    if (G.darts.length - (G.confirmed || 0) >= 3) return;
    AP = null;
    hit(0, 0, G.type === 'cu' && DB.settings.analysisMode ? { am: 1, bo: 1 } : { bo: 1 });
  }
  adjDayNum(todayStr(), 'bounce', 1);
}
/* スコア入力画面の本番／練習トグル（cu/cri のみ。レーティング反映の有無。入力開始後はロック） */
function modeToggleHTML() {
  if (!G || (G.type !== 'cu' && G.type !== 'cri')) return '';
  const locked = (G.darts.length || 0) > 0;
  const prac = !!G.practice;
  return `<span class="modetg${locked ? ' locked' : ''}" title="${locked ? '入力中は本番／練習を切り替えできません' : '本番＝レーティングに反映／練習＝反映しない（タップで切替）'}">`
    + `<button class="prod${!prac ? ' on' : ''}"${locked ? ' disabled' : ''} onclick="setGamePractice(0)">本番</button>`
    + `<button class="prac${prac ? ' on' : ''}"${locked ? ' disabled' : ''} onclick="setGamePractice(1)">練習</button>`
    + `</span>`;
}
function setGamePractice(v) {
  if (!G || G.fin) return;
  if ((G.darts.length || 0) > 0) return;   // スコア入力開始後は切替不可
  if (v) G.practice = 1; else delete G.practice;
  render();
}
function bounceInfoHTML() {
  if (!G || (G.type !== 'cri' && G.type !== 'cnu')) return '';
  const ds = todayStr(), by = bounceByText(ds), k = bounceKey(ds);
  return `<span class="bby">${k ? `弾かれ 狙い ${k}` : ''}${by ? `<br>${by}` : ''}</span>`;
}
function steelView() { return G ? !!G.steel : STEEL; }
/* ソフト選択のままハード盤に投げたときは「ハード盤」に切り替えてハードボードアワードカウンターを使う。スティール選択中はナンバーカウンター固定 */
function hbView() { return !steelView() && DB.settings.ctrMode === 'hard'; }
function setCtrMode(m) {
  DB.settings.ctrMode = m; saveDB();
  if ($('#modal-root').innerHTML && MODAL_KIND === 'panel') openGamePanel(); else render();
}
/* 説明文は「?」をタップしたときだけ出す（画面のスペース確保） */
function tipBtn() { return `<button class="qhelp tip" onclick="event.stopPropagation();tipToggle(this)">?</button>`; }
/* 「?」の直後（見出しの次の要素）にある説明文だけを開閉する。1枚のカードに複数の「?」があっても独立して開閉できる */
function tipToggle(el) {
  const h = el.closest('h2,h3');
  const n = h ? h.nextElementSibling : el.closest('.card').querySelector('.tipnote');
  if (n && n.classList.contains('tipnote')) n.classList.toggle('show');
}
function tipNote(t) { return `<div class="sub tipnote">${t}</div>`; }
function counterHeadHTML(note, hideSw) {
  const steel = steelView(), hb = hbView();
  const sw = (steel || hideSw) ? '' : `<span class="ctrsw"><button class="${hb ? '' : 'on'}" onclick="setCtrMode('award')">ソフト盤</button><button class="${hb ? 'on' : ''}" onclick="setCtrMode('hard')">ハード盤</button></span>`;
  const t = steel ? 'ナンバーカウンター（今日・スティール）' : hb ? 'ハードボードアワードカウンター（今日）' : 'アワードカウンター（今日）';
  return `<h3 class="ctrhead"><span>${t}${note ? tipBtn() : ''}</span>${sw}</h3>${note ? tipNote(note) : ''}`;
}
function counterNoteText() {
  return steelView() ? 'スティールの記録から自動集計した合計。+/− で手動調整できます。'
    : hbView() ? 'ハード盤に投げた分のアワード。アワードカウンターの合計にも含まれます。+/− で手動調整できます。'
    : '自動判定分も含む合計（ハード盤の分を含む）。+/− で手動調整できます。';
}
function counterListHTML(ds, ctr) {
  if (steelView()) return steelNumberCounters(ds).map(c => `<div class="ctr-row">
    <span class="name">${c.label}</span>
    <button onclick="adjSteelCounter('${ds}','${c.label}',-1)">−</button>
    <span class="cnt">${c.n}</span>
    <button onclick="adjSteelCounter('${ds}','${c.label}',1)">＋</button></div>`).join('');
  if (hbView()) { const h = hardAwardsNow(ds), sp = awardSplit(ds, true); return COUNTERS.map(c => counterRow(ds, c, h, true, sp)).join(''); }
  const sp = awardSplit(ds, false);
  return COUNTERS.map(c => counterRow(ds, c, ctr, false, sp)).join('');
}
function adjCounter(ds, k, v, hard) {
  const cur = (hard ? hardAwardsNow(ds) : countersOn(ds))[k] || 0;
  if (v < 0 && cur <= 0) return;
  const ft = onFreeThrowScreen(ds);
  awardApply(ds, k, v, hard);
  if (k === 'black' && v > 0) awardApply(ds, 'hat', 1, hard);   // BLACK手動+1はハットにも+1
  if (ft) dayNumApply(ds, 'free', v);   // フリースロー中にアワードが出た = 1R投げたので、投げたラウンドも一緒に増減
  saveAndRefreshDay(ds);
}
/* アワードの手動分を v だけ増減する（保存・再描画はしない） */
function awardApply(ds, k, v, hard) {
  const d = day(ds);
  const key = hard ? 'hadj' : 'adj';
  d[key] = d[key] || {};
  d[key][k] = (d[key][k] || 0) + v;
  // 手動で数えたアワードは、その時点の使用セッティング別にも控える: days[ds].aset[組み合わせ] = {dset, aw:{種別:回数}}
  // （ゲームで自動判定された分は、そのゲーム記録の dset で集計する）
  if (PAGE === 'play' && ds === todayStr()) {
    const sn = dartSnap();
    if (sn) {
      const skey = dsetText(sn);
      d.aset = d.aset || {};
      const e = d.aset[skey] = d.aset[skey] || { dset: sn, aw: {} };
      e.dset = sn;
      const bump = (kk, n) => { e.aw[kk] = Math.max(0, (e.aw[kk] || 0) + n); };
      bump(k, v);
    }
  }
}

/* 記録日の手動変更（0時の自動切替と併用。目標設定は共通設定なのでそのまま適用される） */
function openDateChange() {
  MODAL_KIND = 'date';
  const ds = todayStr();
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">記録する日付の変更</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <div class="sub" style="margin-bottom:10px">深夜0時をまたぐ練習を同じ日として記録したい場合などに使います。スコア・アワードカウンター・メモは選んだ日付に記録されます。目標設定はそのまま適用されます。</div>
        <input type="date" id="dateov" class="dateinput" value="${ds}">
        <button class="btn primary big" style="margin-top:12px" onclick="applyDateOverride(document.getElementById('dateov').value)">この日付で記録する</button>
        <button class="btn big" style="margin-bottom:0" onclick="applyDateOverride(null)">実際の日付（自動）に戻す</button>
        <div class="sub center" style="margin-top:10px">現在: ${DB.settings.dateOverride ? `手動設定中（${fmtDate(DB.settings.dateOverride)}）` : '自動（実際の日付で0時に切替）'}</div>
      </div>
    </div>
  </div>`;
}
function applyDateOverride(v) {
  DB.settings.dateOverride = (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : null;
  saveDB();
  closeModal();
}

/* プレイ中にカウンター・メモを開くシート（閉じた画面用） */
let MODAL_KIND = null;
function openGamePanel() {
  if (!G || G.fin) return;
  MODAL_KIND = 'panel';
  const ds = todayStr();
  const live = detectAwards((G.darts || []).slice(0, G.confirmed || 0), G.type);
  const disp = { ...countersOn(ds) };
  for (const k in live) disp[k] = (disp[k] || 0) + live[k];
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">アワード・メモ</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        ${counterHeadHTML('プレイ中の自動判定分も表示に含めています（保存時に確定）。')}
        ${counterListHTML(ds, disp)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
}
function memoInput(ds, val) { day(ds).memo = val; saveDB(); }

/* ================= プレイ ================= */
/* ================= 練習セット =================
   ゲームの種類・回数・順番をあらかじめ決めておき、プレイ画面から順番どおりに進める。
   DB.settings.sets = [{ id, name, steps:[{k:'cu', n:3}, {k:'cnu', n:2, num:15}, ...] }]
   進行状況は DB.setRun = { date, setId, done } に持つ（日付が変わったらリセット）。 */
const SET_PICKABLE = ['up', 'cu', 'cri', 'cnu', 'arr', 'bull', 'crk', 'kik', 'bul', 'rck'];
let SET_EDIT_ID = null;
function setList() { return (DB.settings.sets || []); }
function setById(id) { return setList().find(x => x.id === id) || null; }
function setCurrent() {
  const l = setList();
  if (!l.length) return null;
  return setById(DB.settings.setActive) || l[0];
}
/* ナンバーを選ぶゲームかどうか / 「全ナンバー一周」の並び */
function setNumGame(k) { return k === 'cnu' || k === 'crk'; }
function setOrderOf(st) {
  const o = (st.order || []).filter(n => CRK_NUMS.includes(n));
  return o.length ? o : CRK_NUMS.slice();
}
/* そのステップが何ゲームになるか（全ナンバー一周は1周ぶんを掛ける） */
function stepGames(st) {
  const n = Math.max(1, Math.min(20, +st.n || 1));
  return setNumGame(st.k) && st.num === 'all' ? n * setOrderOf(st).length : n;
}
/* steps を1ゲームずつに展開する（回数ぶん並べる） */
function setSequence(set) {
  if (!set) return [];
  const out = [];
  (set.steps || []).forEach(st => {
    const n = Math.max(1, Math.min(20, +st.n || 1));
    if (setNumGame(st.k) && st.num === 'all') {
      const order = setOrderOf(st);
      for (let i = 0; i < n; i++) order.forEach(num => out.push({ ...setStepOpts(st), num }));
      return;
    }
    for (let i = 0; i < n; i++) out.push(setStepOpts(st));
  });
  return out;
}
function setStepLabel(st) {
  let x = TYPE_LABEL[st.k];
  if (setNumGame(st.k) && st.num === 'all') x += ` 全ナンバー（${setOrderOf(st).join('→')}）`;
  else if (setNumGame(st.k) && st.num != null) x += ` No.${st.num}`;
  if ((st.k === 'bull' || st.k === 'crk') && st.target > 0) x += ` ${st.target}点`;
  if (st.k === 'up' && st.target > 0) x += ` ${st.target}R`;
  if (st.k === 'arr') x += ` ${ARR_RULE_LABEL[st.rule || 'double']}・${st.mode && st.mode !== 'random' ? st.mode : 'ランダム'}`;
  if ((st.k === 'cu' || st.k === 'cri') && st.practice) x += '（練習）';
  return x;
}
/* ステップに指定した開始設定を1ゲーム分に持ち回す */
function setStepOpts(st) {
  return { k: st.k, num: st.num != null ? st.num : null, target: st.target != null ? st.target : null,
    rule: st.rule || null, mode: st.mode || null, ...(st.practice ? { practice: 1 } : {}) };
}
function setRunOf(set) {
  const r = DB.setRun;
  if (!set || !r || r.date !== todayStr() || r.setId !== set.id) return 0;
  return r.done || 0;
}
function setRunReset() {
  const set = setCurrent();
  if (!set) return;
  DB.setRun = { date: todayStr(), setId: set.id, done: 0, games: [] };
  SET_AUTO = null;
  saveDB(); render();
}
/* ゲームを保存したときに、順番どおりのゲームなら1つ進める */
function setRunAdvance(g) {
  const set = setCurrent();
  const r = DB.setRun;
  if (!set || !r || r.date !== todayStr() || r.setId !== set.id) return;
  const seq = setSequence(set), cur = seq[r.done || 0];
  if (!cur || cur.k !== g.type) return;
  if (typeof cur.num === 'number' && g.num !== cur.num) return;
  r.done = (r.done || 0) + 1;
  r.games = r.games || [];
  r.games.push(g.id);
  // 次のゲームがあれば自動スタートのカウントダウンを始める
  SET_AUTO = seq[r.done] ? { deadline: Date.now() + SET_AUTO_SEC * 1000 } : null;
}
function pushGame(game) {
  if (!game.steel && !game.src && DB.settings.ctrMode === 'hard') game.hb = 1;
  const sn = dartSnap();
  if (sn && !game.src && !game.dset) game.dset = sn;       // どのセッティングで投げたか（保存時点の内容を控える）
  if (G && !game.src && game.type === G.type && game.bounce == null) game.bounce = G.bounce || 0;   // このゲーム中に弾かれた本数
  DB.games.push(game); setRunAdvance(game);
}
function setSelect(id) { DB.settings.setActive = id; saveDB(); render(); }
let SET_OPEN = false;            // プレイ画面の練習セット一覧を開いているか
const SET_AUTO_SEC = 6;          // 1ゲーム終わってから次を自動スタートするまでの秒数
let SET_AUTO = null;             // { deadline } カウントダウン中のみ
let SET_TICK = null;
function setAutoCancel() { SET_AUTO = null; clearTimeout(SET_TICK); SET_TICK = null; render(); }
function setStartNext() {
  const set = setCurrent();
  if (!set) return;
  const cur = setSequence(set)[setRunOf(set)];
  if (!cur) return;
  if (!DB.setRun || DB.setRun.date !== todayStr() || DB.setRun.setId !== set.id) {
    DB.setRun = { date: todayStr(), setId: set.id, done: 0, games: [] };
  }
  SET_AUTO = null; clearTimeout(SET_TICK); SET_TICK = null;
  G = null;
  // セットで決めた開始設定をそのまま使う（目標点数は設定画面の値も更新する）
  if (cur.k === 'up') {
    if (cur.target != null) DB.settings.goals.upRounds = cur.target;
    saveDB(); startUp(); return;
  }
  if (cur.k === 'bull') {
    if (cur.target != null) DB.settings.goals.bullTarget = cur.target;
    saveDB(); startGame('bull'); return;
  }
  if (cur.k === 'crk') {
    if (cur.target != null) DB.settings.goals.crkTarget = cur.target;
    saveDB();
    const sus = DB.crkSuspend;
    if (sus && sus.date === todayStr() && (sus.darts || []).length) { startGame('crk'); return; }
    startCrk('new', typeof cur.num === 'number' ? cur.num : 20); return;
  }
  saveDB();
  if (cur.k === 'cnu' && typeof cur.num === 'number') { startCnu(cur.num); return; }
  if (cur.k === 'arr') { startArrGame(cur.rule || 'double', cur.mode || 'random'); return; }
  startGame(cur.k, cur.practice);
}

/* 結果画面の上に「次のゲーム」または「セット完了の分析」を差し込む */
function setNextBanner() {
  clearTimeout(SET_TICK); SET_TICK = null;
  const old = document.getElementById('setnext');
  if (old) old.remove();
  if (!(PAGE === 'play' && G && G.fin)) { SET_AUTO = null; return; }
  const set = setCurrent();
  const r = DB.setRun;
  if (!set || !r || r.date !== todayStr() || r.setId !== set.id) return;
  const seq = setSequence(set), cur = seq[r.done];
  const v = $('#view');
  if (!cur) { v.insertAdjacentHTML('afterbegin', setSummaryHTML(set)); return; }
  const left = SET_AUTO ? Math.max(0, Math.ceil((SET_AUTO.deadline - Date.now()) / 1000)) : null;
  v.insertAdjacentHTML('afterbegin', `<div class="card setnext" id="setnext">
    <h3>📋 ${escHtml(set.name)}<span class="sub">（${r.done}/${seq.length} ゲーム）</span></h3>
    <button class="btn primary big" style="margin-bottom:6px" onclick="setStartNext()">▶ 次: ${escHtml(setStepLabel(cur))}${left != null ? `<span class="sub" style="font-weight:400">（${left}秒後に自動スタート）</span>` : ''}</button>
    ${left != null
      ? '<button class="btn" style="width:100%" onclick="setAutoCancel()">⏸ 自動スタートを止める</button>'
      : '<div class="sub center">自動スタートは止めています。上のボタンで次へ進めます。</div>'}
  </div>`);
  if (left != null) {
    if (left <= 0) { SET_AUTO = null; setTimeout(setStartNext, 0); return; }
    SET_TICK = setTimeout(render, 400);
  }
}

/* セットを最後までやり切ったときの分析 */
function setSummaryHTML(set) {
  const ids = (DB.setRun && DB.setRun.games) || [];
  const gs = DB.games.filter(g => ids.includes(g.id));
  const row = (l, val) => `<div class="prow"><span>${l}</span><b>${val}</b></div>`;
  const by = {};
  gs.forEach(g => { (by[g.type] = by[g.type] || []).push(g); });
  const num = (a, f) => a.map(f).filter(x => x != null);
  const rows = Object.keys(by).map(k => {
    const a = by[k], n = a.length;
    const head = `${TYPE_LABEL[k]}<span class="sub">（${n}G）</span>`;
    const t = num(a, g => g.total);
    const avg = t.length ? t.reduce((x, y) => x + y, 0) / t.length : null;
    if (k === 'cu') return row(head, `最高 ${Math.max(...t)} / 平均 ${avg.toFixed(1)} / 1R平均 ${(avg / 8).toFixed(2)}`);
    if (k === 'cri') return row(head, `最高 ${Math.max(...t)} / 平均 ${avg.toFixed(1)} / MPR ${(a.reduce((x, g) => x + (g.marks || 0), 0) / n / 8).toFixed(2)}`);
    if (k === 'cnu') return row(head, `最高 ${Math.max(...t)} / 平均 ${avg.toFixed(1)}`);
    if (k === 'arr') {
      const ok = a.reduce((x, g) => x + (g.total || 0), 0), tr = a.reduce((x, g) => x + (g.tries || 0), 0);
      return row(head, `3投以内 ${ok}/${tr}（${tr ? (ok / tr * 100).toFixed(0) : 0}%）`);
    }
    if (k === 'bull' || k === 'crk') return row(head, `最高 ${Math.max(...t)}点 / 達成 ${a.filter(g => g.reached).length}/${n}`);
    if (k === 'kik') return row(head, `最少 ${Math.min(...t)}投 / 平均 ${avg.toFixed(1)}投`);
    if (k === 'bul') return row(head, `最高 ${Math.max(...t)}本連続`);
    if (k === 'rck') return row(head, `最高MPR ${Math.max(...num(a, g => g.mpr)).toFixed(2)}`);
    return row(head, `${n}G`);
  }).join('');
  const rt = ratingFor(gs.filter(g => g.type === 'cu'), gs.filter(g => g.type === 'cri'));
  const aw = {};
  gs.forEach(g => { for (const k in (g.awards || {})) aw[k] = (aw[k] || 0) + g.awards[k]; });
  const awList = COUNTERS.filter(c => aw[c.k] > 0);
  const hits = gs.reduce((acc, g) => {
    const h = gameHits(g);
    if (h) { acc.bull += h.bull; acc.ib += h.ibull; acc.tri += h.tri; acc.n += h.n; }
    return acc;
  }, { bull: 0, ib: 0, tri: 0, n: 0 });
  return `<div class="card setnext" id="setnext">
    <h3>🏁 ${escHtml(set.name)} 完了<span class="sub">（全${gs.length}ゲーム）</span></h3>
    ${rt != null ? `<div class="prmix"><span><b>${rt.toFixed(2)}</b><i>このセットのレーティング（${flightOf(Math.floor(rt))}）</i></span></div>` : ''}
    ${rows}
    ${hits.n ? row('ブル / トリプル', `ブル ${hits.bull}本（イン${hits.ib}）/ トリプル ${hits.tri}本　<span class="sub">${hits.n}投</span>`) : ''}
    ${awList.length ? `<div class="chips" style="margin-top:8px">${awList.map(c => `<span>${escHtml(c.label)} ×${aw[c.k]}</span>`).join('')}</div>` : ''}
    <button class="btn primary big" style="margin:10px 0 0" onclick="setRunReset();nav('play')">↻ もう一度このセットをやる</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}
/* プレイ選択画面のカード（メモの下に置く） */
function setCardHTML() {
  const sets = setList();
  if (!sets.length) {
    return `<div class="card">
      <h3>📋 練習セット</h3>
      <div class="sub">ゲームの種類・回数・順番を決めておくと、ここから順番どおりに進められます。</div>
      <button class="btn big" style="margin:10px 0 0" onclick="openSetEdit(null)">＋ 練習セットを作る</button>
    </div>`;
  }
  const set = setCurrent();
  const seq = setSequence(set), done = setRunOf(set), cur = seq[done];
  let acc = 0;
  const stepHTML = (set.steps || []).map(st => {
    const n = stepGames(st);
    const from = acc, to = acc + n; acc = to;
    const fin = Math.max(0, Math.min(n, done - from));
    const state = fin >= n ? 'done' : (done >= from && done < to ? 'cur' : '');
    return `<div class="setrow ${state}"><span class="mk">${fin >= n ? '✓' : state === 'cur' ? '▶' : '○'}</span>
      <span class="nm">${escHtml(setStepLabel(st))}</span><span class="ct">${fin}/${n}</span></div>`;
  }).join('');
  return `<div class="card">
    <h3>📋 練習セット<span class="sub">（${done}/${seq.length} ゲーム）</span></h3>
    ${sets.length > 1 ? `<select onchange="setSelect(this.value)" style="margin-bottom:8px">
      ${sets.map(x => `<option value="${x.id}" ${set && x.id === set.id ? 'selected' : ''}>${escHtml(x.name)}</option>`).join('')}
    </select>` : `<div class="sub" style="margin-bottom:6px">${escHtml(set.name)}</div>`}
    <div class="gbar"><i style="width:${seq.length ? Math.round(done / seq.length * 100) : 0}%"></i></div>
    ${stepHTML
      ? `<details class="setfold"${SET_OPEN ? ' open' : ''} ontoggle="SET_OPEN=this.open">
           <summary>内容を見る<span class="sub">（${(set.steps || []).length}項目 / 全${seq.length}ゲーム）</span></summary>
           ${stepHTML}
         </details>`
      : '<div class="sub">ゲームがまだ登録されていません。</div>'}
    ${cur
      ? `<button class="btn primary big" style="margin:10px 0 0" onclick="setStartNext()">▶ 次: ${escHtml(setStepLabel(cur))}<span class="sub" style="font-weight:400">（${done + 1}/${seq.length}）</span></button>`
      : '<div class="sub center" style="margin-top:10px;color:var(--green)">✓ このセットは今日ぶん完了しました</div>'}
    <div class="brow" style="grid-template-columns:1fr 1fr;margin-top:8px">
      <button onclick="setRunReset()">↻ 最初から</button>
      <button onclick="openSetEdit('${set.id}')">✏️ 編集</button>
    </div>
  </div>`;
}

/* --- 練習セットの編集（設定・プレイ画面の両方から開ける） --- */
function newSetId() { return 's' + Date.now() + Math.floor(Math.random() * 1000); }
function setsSave() {
  const m = document.querySelector('#modal-root .modal');
  const top = m ? m.scrollTop : 0;            // 並べ替えで先頭に戻らないようにスクロール位置を保つ
  saveDB();
  openSetEdit(SET_EDIT_ID);
  const m2 = document.querySelector('#modal-root .modal');
  if (m2 && top) m2.scrollTop = top;
}
function openSetEdit(id) {
  DB.settings.sets = DB.settings.sets || [];
  if (!id) {
    const ns = { id: newSetId(), name: '練習セット' + (DB.settings.sets.length + 1), steps: [{ k: 'cu', n: 3 }] };
    DB.settings.sets.push(ns);
    DB.settings.setActive = ns.id;
    id = ns.id;
    saveDB();
  }
  SET_EDIT_ID = id;
  MODAL_KIND = 'set';
  const set = setById(id);
  if (!set) { closeModal(); return; }
  const seq = setSequence(set);
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this){closeModal();render()}">
    <div class="modal">
      <div class="modal-head"><span class="ttl">練習セットの編集</span><button onclick="closeModal();render()">閉じる</button></div>
      <div class="card">
        <h3>メニュー名</h3>
        <input type="text" class="setname" value="${escHtml(set.name)}" maxlength="30" onfocus="selAll(this)" oninput="setRename('${set.id}', this.value)">
      </div>
      <div class="card">
        <h3>ゲームの順番と回数<span class="sub">（全${seq.length}ゲーム）</span></h3>
        ${(set.steps || []).map((st, i) => `<div class="setedit">
          <span class="no">${i + 1}</span>
          <select onchange="setStepK('${set.id}',${i},this.value)">
            ${SET_PICKABLE.map(k => `<option value="${k}" ${k === st.k ? 'selected' : ''}>${TYPE_LABEL[k]}</option>`).join('')}
          </select>
          <span class="brk"></span>
          ${setNumGame(st.k) ? `<select class="num" onchange="setStepNum('${set.id}',${i},this.value)">
            <option value="all" ${st.num === 'all' ? 'selected' : ''}>全ナンバー</option>
            ${CRK_NUMS.map(n => `<option value="${n}" ${st.num === n ? 'selected' : ''}>No.${n}</option>`).join('')}
          </select>` : ''}
          ${(st.k === 'bull' || st.k === 'crk' || st.k === 'up') ? `<span class="lb">${st.k === 'up' ? 'ラウンド' : '目標'}</span>
            <input type="number" class="cnt" min="0" step="${st.k === 'up' ? 1 : 5}" value="${st.target != null ? st.target : ''}" placeholder="デフォルト" onfocus="selAll(this)" onchange="setStepTarget('${set.id}',${i},this.value)">
            <span class="tail">${st.k === 'up' ? 'R' : '点'}</span>` : ''}
          ${st.k === 'arr' ? `<select class="rule" onchange="setStepRule('${set.id}',${i},this.value)">
              ${Object.keys(ARR_RULE_LABEL).map(r => `<option value="${r}" ${(st.rule || 'double') === r ? 'selected' : ''}>${ARR_RULE_LABEL[r]}</option>`).join('')}
            </select>
            <input type="number" class="cnt" min="21" max="180" value="${st.mode && st.mode !== 'random' ? st.mode : ''}" placeholder="ﾗﾝﾀﾞﾑ" onfocus="selAll(this)" onchange="setStepMode('${set.id}',${i},this.value)">` : ''}
          ${(st.k === 'cu' || st.k === 'cri') ? `<label class="pracTg${st.practice ? ' on' : ''}" title="オンにするとレーティングに反映しない練習モードになります">
            <input type="checkbox" ${st.practice ? 'checked' : ''} onchange="setStepPractice('${set.id}',${i},this.checked);this.closest('.pracTg').classList.toggle('on',this.checked)">練習</label>` : ''}
          <input type="number" class="cnt" min="1" max="20" value="${st.n || 1}" onfocus="selAll(this)" onchange="setStepN('${set.id}',${i},this.value)">
          <span class="tail">回</span>
          <button onclick="setStepMove('${set.id}',${i},-1)" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button onclick="setStepMove('${set.id}',${i},1)" ${i === (set.steps.length - 1) ? 'disabled' : ''}>↓</button>
          <button class="del" onclick="setStepDel('${set.id}',${i})">×</button>
          ${(setNumGame(st.k) && st.num === 'all') ? `<div class="ordwrap">
            <div class="sub">一周する順番（ドラッグで並べ替え / タップで外す / 下から足す）</div>
            <div class="ordrow" data-set="${set.id}" data-idx="${i}">${setOrderOf(st).map(n => `<button class="on" data-n="${n}" onpointerdown="ordDown(event,this)">${n}</button>`).join('')}</div>
            ${CRK_NUMS.filter(n => !setOrderOf(st).includes(n)).length ? `<div class="ordrow rest">${CRK_NUMS.filter(n => !setOrderOf(st).includes(n)).map(n => `<button onclick="setOrderAdd('${set.id}',${i},${n})">＋${n}</button>`).join('')}</div>` : ''}
            <div class="ordfoot"><span class="sub">${setOrderOf(st).length}ナンバー × ${Math.max(1, +st.n || 1)}周 = ${stepGames(st)}ゲーム</span>
              <button class="btn small" onclick="setOrderReset('${set.id}',${i})">デフォルトの並びに戻す</button></div>
          </div>` : ''}
        </div>`).join('')}
        <button class="btn big" style="margin:10px 0 0" onclick="setStepAdd('${set.id}')">＋ ゲームを追加</button>
        <div class="sub" style="margin-top:8px">上から順番に進みます。ナンバー・目標点数・アウトルールをここで決めておくと、
          ゲーム開始時に選び直さずそのまま始まります（目標点数の空欄は設定画面の値を使います）。</div>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="closeModal();render()">✔ 保存して閉じる</button>
        <button class="btn big danger" style="margin-bottom:0" onclick="setDel('${set.id}')">この練習セットを削除</button>
        <div class="sub" style="margin-top:8px">変更はその場で保存されます。このボタンは確認して閉じるためのものです。</div>
      </div>
    </div>
  </div>`;
}
function setRename(id, v) { const st = setById(id); if (st) { st.name = v.slice(0, 30); saveDB(); } }
function setStepK(id, i, k) {
  const st = setById(id); if (!st) return;
  const step = st.steps[i];
  step.k = k;
  if (setNumGame(k) && step.num == null) step.num = 20;
  else if (!setNumGame(k)) { delete step.num; delete step.order; }
  if (k === 'arr') { step.rule = step.rule || 'double'; step.mode = step.mode || 'random'; }
  else { delete step.rule; delete step.mode; }
  if (k !== 'bull' && k !== 'crk' && k !== 'up') delete step.target;
  if (k !== 'cu' && k !== 'cri') delete step.practice;   // 練習トグルはカウントアップ・クリケットCUだけ
  setsSave();
}
function setStepPractice(id, i, v) {
  const st = setById(id); if (!st) return;
  if (v) st.steps[i].practice = 1; else delete st.steps[i].practice;
  saveDB();
}
function setStepNum(id, i, v) {
  const st = setById(id); if (!st) return;
  const step = st.steps[i];
  if (v === 'all') { step.num = 'all'; if (!step.order) step.order = CRK_NUMS.slice(); }
  else step.num = +v;
  setsSave();
}
/* 順番チップのドラッグ並べ替え（指でもマウスでも動く）。動かさずに離したらタップ＝外す */
let ORD = null;
function ordDown(e, el) {
  const row = el.parentElement;
  ORD = { row, el, id: row.dataset.set, idx: +row.dataset.idx, x: e.clientX, y: e.clientY, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch (err) { /* 未対応でも並べ替えは動く */ }
  el.classList.add('drag');
  e.preventDefault();
}
function ordMove(e) {
  if (!ORD) return;
  if (!ORD.moved && Math.abs(e.clientX - ORD.x) + Math.abs(e.clientY - ORD.y) < 8) return;
  ORD.moved = true;
  const chips = [...ORD.row.children];
  const over = chips.find(c => {
    if (c === ORD.el) return false;
    const r = c.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  });
  if (!over) return;
  const chipsNow = [...ORD.row.children];
  if (chipsNow.indexOf(over) < chipsNow.indexOf(ORD.el)) ORD.row.insertBefore(ORD.el, over);
  else ORD.row.insertBefore(ORD.el, over.nextSibling);
}
function ordUp() {
  if (!ORD) return;
  const { row, el, id, idx, moved } = ORD;
  ORD = null;
  el.classList.remove('drag');
  if (!moved) { setOrderDel(id, idx, +el.dataset.n); return; }
  const st = setById(id);
  if (st) { st.steps[idx].order = [...row.children].map(c => +c.dataset.n); setsSave(); }
}
document.addEventListener('pointermove', ordMove);
document.addEventListener('pointerup', ordUp);
document.addEventListener('pointercancel', ordUp);

function setOrderAdd(id, i, n) {
  const st = setById(id); if (!st) return;
  const step = st.steps[i];
  step.order = setOrderOf(step).concat([n]).filter((x, k, a) => a.indexOf(x) === k);
  setsSave();
}
function setOrderDel(id, i, n) {
  const st = setById(id); if (!st) return;
  const step = st.steps[i];
  const next = setOrderOf(step).filter(x => x !== n);
  if (!next.length) return;                  // 最低1ナンバーは残す
  step.order = next;
  setsSave();
}
function setOrderReset(id, i) {
  const st = setById(id); if (!st) return;
  st.steps[i].order = CRK_NUMS.slice();
  setsSave();
}
function setStepTarget(id, i, v) {
  const st = setById(id); if (!st) return;
  const n = parseInt(v, 10);
  if (isNaN(n) || n <= 0) delete st.steps[i].target; else st.steps[i].target = n;
  setsSave();
}
function setStepRule(id, i, v) { const st = setById(id); if (st) { st.steps[i].rule = v; setsSave(); } }
function setStepMode(id, i, v) {
  const st = setById(id); if (!st) return;
  const n = parseInt(v, 10);
  if (isNaN(n) || n < 21 || n > 180) st.steps[i].mode = 'random'; else st.steps[i].mode = n;
  setsSave();
}
function setStepN(id, i, v) { const st = setById(id); if (st) { st.steps[i].n = Math.max(1, Math.min(20, +v || 1)); setsSave(); } }
function setStepAdd(id) { const st = setById(id); if (st) { st.steps.push({ k: 'cu', n: 1 }); setsSave(); } }
function setStepDel(id, i) {
  const st = setById(id); if (!st) return;
  st.steps.splice(i, 1);
  if (!st.steps.length) st.steps.push({ k: 'cu', n: 1 });
  setsSave();
}
function setStepMove(id, i, d) {
  const st = setById(id); if (!st) return;
  const j = i + d;
  if (j < 0 || j >= st.steps.length) return;
  const t = st.steps[i]; st.steps[i] = st.steps[j]; st.steps[j] = t;
  setsSave();
}
function setDel(id) {
  if (!confirm('この練習セットを削除しますか？')) return;
  DB.settings.sets = setList().filter(x => x.id !== id);
  if (DB.settings.setActive === id) DB.settings.setActive = (setList()[0] || {}).id || null;
  if (DB.setRun && DB.setRun.setId === id) DB.setRun = null;
  saveDB();
  closeModal();
  render();
}

function startGame(type, practice) {
  if (type === 'up') { startUp(); return; }
  if (type === 'bull') { openBullStart(); return; }
  if (type === 'crk') { openCrkStart(); return; }
  if (type === 'cnu') { openCnuNumberSelect(); return; }
  if (type === 'arr') { startArr(); return; }
  if (type === 'kik') { startKik(); return; }
  if (type === 'bul') { startBul(); return; }
  if (type === 'rck') { startRck(); return; }
  if (G && !G.fin && gameStarted() && !confirm('進行中のゲームをキャンセルして新しく始めますか？（記録は残りません）')) return;
  G = { type, steel: STEEL ? 1 : 0, darts: [], confirmed: 0, fin: null, q: qDefault(), qual: [], qTouched: false, qFoc: false, qEditRound: null, ...(practice ? { practice: 1 } : {}) };
  M = 1;
  timerStop();
  PAGE = 'play';
  render();
}

/* ブルチャレンジ開始: その日の中断データがあれば新規/再開を選択、なければ新規のみ */
function openBullStart() {
  checkBullRollover();
  const sus = DB.bullSuspend;
  if (sus && sus.date === todayStr() && sus.darts && sus.darts.length) { openBullChooser(); return; }
  startBull('new');
}
function openBullChooser() {
  const sus = DB.bullSuspend;
  const total = bullChScore(sus.darts), st = bullStats(sus.darts);
  const tgt = +DB.settings.goals.bullTarget || 0;
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">ブルチャレンジ</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <div class="sub" style="margin-bottom:10px">今日の中断データがあります。</div>
        <div class="tgt-row"><span class="tl">中断時点</span><span class="tc">${total}点${tgt > 0 ? ' / 目標 ' + tgt : ''}・${st.n}投（${st.rounds}R）</span></div>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="startBull('resume')">▶ 続きから再開</button>
        <button class="btn big" style="margin-bottom:0" onclick="if(confirm('今日の中断データを破棄して新規で始めますか？'))startBull('new')">＋ 新規で始める</button>
      </div>
    </div>
  </div>`;
}
function startBull(mode) {
  closeModal();
  if (mode === 'resume' && DB.bullSuspend && DB.bullSuspend.date === todayStr()) {
    const sus = DB.bullSuspend;
    G = { type: 'bull', steel: sus.steel ? 1 : 0, gdate: sus.date, darts: sus.darts.slice(),
      confirmed: sus.confirmed != null ? sus.confirmed : Math.floor(sus.darts.length / 3) * 3, fin: null };
  } else {
    DB.bullSuspend = null;
    G = { type: 'bull', steel: STEEL ? 1 : 0, gdate: todayStr(), darts: [], confirmed: 0, fin: null };
    saveDB();
  }
  PAGE = 'play';
  render();
}

/* クリケチャレンジ開始: その日の中断があれば新規/再開を選択、新規はナンバー選択へ */
function openCrkStart() {
  checkCrkRollover();
  const sus = DB.crkSuspend;
  if (sus && sus.date === todayStr() && sus.darts && sus.darts.length) { openCrkChooser(); return; }
  openCrkNumberSelect();
}
function openCrkChooser() {
  const sus = DB.crkSuspend;
  const total = crkScore(sus.darts, sus.num), st = crkStats(sus.darts, sus.num);
  const tgt = +DB.settings.goals.crkTarget || 0;
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">クリケチャレンジ</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <div class="sub" style="margin-bottom:10px">今日の中断データがあります。</div>
        <div class="tgt-row"><span class="tl">中断時点</span><span class="tc">ナンバー${sus.num}・${total}点${tgt > 0 ? ' / 目標 ' + tgt : ''}・${st.n}投（${st.rounds}R）</span></div>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="startCrk('resume')">▶ 続きから再開</button>
        <button class="btn big" style="margin-bottom:0" onclick="if(confirm('今日の中断データを破棄して新規で始めますか？'))openCrkNumberSelect()">＋ 新規で始める</button>
      </div>
    </div>
  </div>`;
}
function openCrkNumberSelect() {
  MODAL_KIND = 'crknum';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">狙うナンバーを選択</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        ${targetRowHTML('crkTarget')}
        <div class="sub" style="margin-top:6px">前回の目標点数がそのまま入っています。変えたいときだけ書き換えてください。</div>
      </div>
      <div class="card">
        <div class="padgrid cri">${[20, 19, 18, 17, 16, 15].map(n => `<button onclick="startCrk('new',${n})">${n}</button>`).join('')}</div>
        <div class="sub" style="margin-top:8px">ナンバーを選ぶとすぐに始まります。トリプル+3 / ダブル+2 / シングル+1 / それ以外−2。</div>
      </div>
    </div>
  </div>`;
}
function startCrk(mode, num) {
  closeModal();
  if (mode === 'resume' && DB.crkSuspend && DB.crkSuspend.date === todayStr()) {
    const sus = DB.crkSuspend;
    G = { type: 'crk', steel: sus.steel ? 1 : 0, gdate: sus.date, num: sus.num, darts: sus.darts.slice(),
      confirmed: sus.confirmed != null ? sus.confirmed : Math.floor(sus.darts.length / 3) * 3, fin: null };
  } else {
    DB.crkSuspend = null;
    G = { type: 'crk', steel: STEEL ? 1 : 0, gdate: todayStr(), num, darts: [], confirmed: 0, fin: null };
    saveDB();
  }
  PAGE = 'play';
  render();
}
/* クリケナンバーCU開始: ナンバー選択 → 8ラウンドのカウントアップ */
function openCnuNumberSelect() {
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">狙うナンバーを選択</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <div class="padgrid cri">${CRK_NUMS.map(n => `<button onclick="startCnu(${n})">${n}</button>`).join('')}</div>
        <div class="sub" style="margin-top:8px">選んだナンバーのトリプルを狙い、S=${'ナンバー'}/D=2倍/T=3倍の実点数を8ラウンド累計します。</div>
      </div>
    </div>
  </div>`;
}
function startCnu(num) {
  closeModal();
  G = { type: 'cnu', steel: STEEL ? 1 : 0, num, darts: [], confirmed: 0, fin: null };
  M = 1;
  PAGE = 'play';
  render();
}
function setM(m) { M = m; render(); }
let FLASH = null;  // 直前に入力したボタンを光らせるための情報
function hit(seg, mult, extra) {
  if (!G || G.fin) return;
  if (G.type === 'bull') {
    // ブルチャレンジ: 他のゲームと同じく3投そろえてからラウンド確定
    if (G.darts.length - G.confirmed >= 3) return;
    G.darts.push({ seg, mult });
    FLASH = { seg, mult };
    persistBull();
    render();
    return;
  }
  if (G.type === 'crk') {
    // 他のゲームと同じく3投そろえてからラウンド確定
    if (G.darts.length - G.confirmed >= 3) return;
    G.darts.push({ seg, mult });
    FLASH = { seg, mult };
    persistCrk();
    render();
    return;
  }

  if (G.darts.length - G.confirmed >= 3) return;  // 3投入力済み→確定待ち
  const m = mult !== undefined ? mult : (seg === 0 ? 0 : M);
  G.darts.push({ seg, mult: m, ...(extra || {}) });
  FLASH = { seg, mult: m };
  M = 1;
  render();
}
/* ===== 分析モード（カウントアップ）: どこに刺さったかを細かく記録する入力方式 =====
   インブルはそのまま、アウターブルは上下左右の4分割（q: UL/UR/LL/LR）、
   ブル以外はアウターブルの淵から1〜10ビット（bit）、10ビット超は数字のみ（bit なし）。分析モードで入れたダーツには am:1 が付く */
let AP = null;                // 選択中の数字 {seg, mult, g}（ビット入力待ち）。数字→ビットの順に入力する
const BIT_MM = 8, BIT_N = 10;   // 1ビットの幅(mm換算)と入力できる最大ビット数
const QUAD_LABEL = { UL: '左上', UR: '右上', LL: '左下', LR: '右下' };
function setAnalysis(on) { DB.settings.analysisMode = !!on; if (on) DB.settings.boardTap = false; AP = null; saveDB(); render(); }
function pickNum(seg, mult) {
  if (!G || G.fin || G.darts.length - G.confirmed >= 3) return;
  AP = { seg, mult: mult !== undefined ? mult : M, g: G };
  render();
}
function cancelPick() { AP = null; render(); }
function commitBit(n) {
  if (!AP || AP.g !== G) return;
  const { seg, mult } = AP;
  AP = null;
  hit(seg, mult, n ? { am: 1, bit: n } : { am: 1 });
}
const DIR8 = ['上', '右上', '右', '右下', '下', '左下', '左', '左上'];
const dir8 = ang => Math.round(ang / 45) % 8;
const qOfAng = a => a < 90 ? 'UR' : a < 180 ? 'LR' : a < 270 ? 'LL' : 'UL';
/* アウターブルの図をタップした位置で入力: 中心付近=インブル、リング部分=角度(ang, 上=0°で時計回り)を記録 */
function bullTap(ev) {
  const svg = ev.currentTarget, rc = svg.getBoundingClientRect();
  const x = (ev.clientX - rc.left) / rc.width * 224 - 112, y = (ev.clientY - rc.top) / rc.height * 224 - 112;
  const r = Math.hypot(x, y);
  if (r > 92) return;
  AP = null;
  if (r < 37) { hit(25, 2, { am: 1 }); return; }
  const ang = (Math.round(Math.atan2(x, -y) * 180 / Math.PI) + 360) % 360;
  hit(25, 1, { am: 1, ang, q: qOfAng(ang) });
}
function bullDiagramHTML() {
  let g = '';
  for (let i = 0; i < 8; i++) {
    const a = i * 45 * Math.PI / 180, c = Math.sin(a), d = -Math.cos(a);
    g += `<line x1="${(37 * c).toFixed(1)}" y1="${(37 * d).toFixed(1)}" x2="${(92 * c).toFixed(1)}" y2="${(92 * d).toFixed(1)}" stroke="rgba(255,255,255,.3)" stroke-width="1" stroke-dasharray="3 3"/>`;
    if (i % 2 === 0) g += `<text x="${(104 * c).toFixed(1)}" y="${(104 * d).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="#9fb0cf">${DIR8[i]}</text>`;
  }
  return `<svg class="bulltap" viewBox="-112 -112 224 224" onclick="bullTap(event)">
    <circle r="92" fill="#2d7a4a" stroke="#0f1522" stroke-width="2"/>${g}
    <circle r="37" fill="#c0392b" stroke="#0f1522" stroke-width="2"/>
    <text y="1" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#fff" pointer-events="none">D-BULL</text>
  </svg>`;
}
function hitD() { AP = null; hit(25, 2, { am: 1 }); }
function dartLabelA(d) {
  const b = dartLabel(d);
  if (!d.am) return b;
  if (d.seg === 25 && d.mult !== 2) return b + (d.ang != null ? ' ' + DIR8[dir8(d.ang)] : d.q ? ' ' + QUAD_LABEL[d.q] : '');
  if (d.seg && d.seg !== 25) return b + (d.bit ? ` ${d.bit}b` : ' ' + BIT_N + '超');
  return b;
}
function confirmRound() {
  if (!G || G.fin) return;
  if (G.type === 'bull' || G.type === 'crk') {
    // 3投そろってから確定。確定した時点で目標に届いていれば終了
    if (G.darts.length - G.confirmed !== 3) return;
    G.confirmed += 3;
    const bull = G.type === 'bull';
    if (bull) persistBull(); else persistCrk();
    const tgt = +DB.settings.goals[bull ? 'bullTarget' : 'crkTarget'] || 0;
    const sc = bull ? bullChScore(G.darts) : crkScore(G.darts, G.num);
    if (tgt > 0 && sc >= tgt) { finishGame(); return; }
    render();
    return;
  }
  const inCnt = G.darts.length - G.confirmed;
  if (G.type === 'cri' || G.type === 'cnu') {
    // クリケットCU / クリケナンバーCU は空きを自動的にMISSで埋めて確定できる
    for (let i = inCnt; i < 3; i++) G.darts.push({ seg: 0, mult: 0 });
  } else if (inCnt !== 3) {
    return;
  }
  const rIdx = Math.floor(G.confirmed / 3);
  if (G.type === 'cu' || G.type === 'cri') qCommit(rIdx);
  G.confirmed += 3;
  if (G.confirmed >= 24) { finishGame(); return; }
  if (G.type === 'cu' || G.type === 'cri') {
    timerStart();                                   // 次に投げるまでのカウントダウン
    if (isNarrow() && DB.settings.qualSheet !== false) { render(); openQualSheet(rIdx); return; }
  }
  render();
}
function undoDart() {
  if (!G || G.fin || !G.darts.length) return;
  if (G.type === 'bull') {
    if (G.darts.length === G.confirmed) G.confirmed = Math.max(0, G.confirmed - 3);   // 現在ラウンドが空なら前のラウンドへ
    G.darts.pop(); persistBull(); render(); return;
  }
  if (G.type === 'crk') {
    if (G.darts.length === G.confirmed) G.confirmed = Math.max(0, G.confirmed - 3);   // 現在ラウンドが空なら前のラウンドへ
    G.darts.pop(); persistCrk(); render(); return;
  }
  // 現在ラウンドが空なら直前の確定済みラウンドを開き直す
  if (G.darts.length === G.confirmed) {
    G.confirmed = Math.max(0, G.confirmed - 3);
    if (G.type === 'cu' || G.type === 'cri') qRestore(Math.floor(G.confirmed / 3));
  }
  const d = G.darts.pop();
  AP = null;
  if (d && d.bo) { adjDayNum(todayStr(), 'bounce', -1); return; }   // 弾かれの1投ならカウンターも戻す（再描画込み）
  render();
}
/* そのゲームがもう始まっているか（darts を持たないゲームもあるので種類ごとに見る） */
function gameStarted() {
  if (!G) return false;
  if (G.type === 'up') return G.left < G.total;
  if (G.type === 'rck') return !!(G.hist && G.hist.length) || (G.res || []).some(x => x != null);
  if (G.type === 'arr') return !!((G.attempts && G.attempts.length) || (G.darts && G.darts.length));
  if (G.type === 'kik') return (G.total || 0) > 0;
  return !!(G.darts && G.darts.length);
}
function quitGame() {
  if (!G) return;
  if (!gameStarted() || confirm('このゲームをキャンセルしますか？（記録は残りません）')) {
    if (G.type === 'bull') { DB.bullSuspend = null; saveDB(); }
    if (G.type === 'crk') { DB.crkSuspend = null; saveDB(); }
    timerStop();
    BT_FULL = false;
    G = null; render();
  }
}
/* ブルチャレンジの中断（進行中データを日付付きで保存。破棄・完了時にクリア） */
function persistBull() {
  if (!G || G.type !== 'bull') return;
  DB.bullSuspend = { dset: dartSnap(), date: G.gdate || todayStr(), steel: G.steel ? 1 : 0, darts: G.darts, confirmed: G.confirmed || 0, target: +DB.settings.goals.bullTarget || 0 };
  saveDB();
}
/* プレイ日付を回った中断データを自動的に完了・記録する（ゲーム未実行時のみ） */
function checkBullRollover() {
  const sus = DB.bullSuspend;
  if (!sus || G) return;
  if (sus.date === todayStr()) return;
  if (sus.darts && sus.darts.length) {
    const st = bullStats(sus.darts), total = bullChScore(sus.darts);
    DB.games.push({
      id: 'bull-' + Date.parse(sus.date) + '-' + Math.floor(Math.random() * 10000),
      date: sus.date, ts: parseYmd(sus.date).getTime() + 12 * 3600 * 1000,
      type: 'bull', total, target: sus.target || 0, reached: sus.target > 0 && total >= sus.target,
      rounds: st.rounds, dartCount: st.n, bulls: st.bulls, dbulls: st.dbulls,
      awards: detectAwards(sus.darts, 'bull'), darts: sus.darts, auto: true,
      ...(sus.steel ? { steel: 1 } : {}),
      ...(sus.dset ? { dset: sus.dset } : {}),
    });
  }
  DB.bullSuspend = null;
  saveDB();
}
function suspendBull() { persistBull(); G = null; render(); }

/* クリケチャレンジの中断・ロールオーバー（ブルチャレンジと同じ仕組み） */
function persistCrk() {
  if (!G || G.type !== 'crk') return;
  DB.crkSuspend = { dset: dartSnap(), date: G.gdate || todayStr(), steel: G.steel ? 1 : 0, num: G.num, darts: G.darts, confirmed: G.confirmed || 0, target: +DB.settings.goals.crkTarget || 0 };
  saveDB();
}
function checkCrkRollover() {
  const sus = DB.crkSuspend;
  if (!sus || G) return;
  if (sus.date === todayStr()) return;
  if (sus.darts && sus.darts.length) {
    const st = crkStats(sus.darts, sus.num), total = crkScore(sus.darts, sus.num);
    DB.games.push({
      id: 'crk-' + Date.parse(sus.date) + '-' + Math.floor(Math.random() * 10000),
      date: sus.date, ts: parseYmd(sus.date).getTime() + 12 * 3600 * 1000,
      type: 'crk', num: sus.num, total, target: sus.target || 0, reached: sus.target > 0 && total >= sus.target,
      rounds: st.rounds, dartCount: st.n, triples: st.triples, doubles: st.doubles, singles: st.singles, hits: st.hits,
      awards: detectAwards(sus.darts, 'crk'), darts: sus.darts, auto: true,
      ...(sus.steel ? { steel: 1 } : {}),
      ...(sus.dset ? { dset: sus.dset } : {}),
    });
  }
  DB.crkSuspend = null;
  saveDB();
}
function suspendCrk() { persistCrk(); G = null; render(); }
function finishGame() {
  timerStop();
  if (G.type === 'bull') {
    const st = bullStats(G.darts);
    const total = bullChScore(G.darts);
    const target = +DB.settings.goals.bullTarget || 0;
    const gdate = G.gdate || todayStr();
    const game = {
      id: Date.now() + '-' + Math.floor(Math.random() * 10000),
      date: gdate, ts: Date.now(),
      type: 'bull', total, target, reached: target > 0 && total >= target,
      rounds: st.rounds, dartCount: st.n, bulls: st.bulls, dbulls: st.dbulls,
      awards: detectAwards(G.darts, 'bull'), darts: G.darts, ...(G.steel ? { steel: 1 } : {}),
    };
    pushGame(game);
    DB.bullSuspend = null;   // 完了したので中断データをクリア
    saveDB();
    G.fin = game;
    render();
    return;
  }
  if (G.type === 'crk') {
    const num = G.num, st = crkStats(G.darts, num), total = crkScore(G.darts, num);
    const target = +DB.settings.goals.crkTarget || 0;
    const game = {
      id: Date.now() + '-' + Math.floor(Math.random() * 10000),
      date: G.gdate || todayStr(), ts: Date.now(),
      type: 'crk', num, total, target, reached: target > 0 && total >= target,
      rounds: st.rounds, dartCount: st.n, triples: st.triples, doubles: st.doubles, singles: st.singles, hits: st.hits,
      awards: detectAwards(G.darts, 'crk'), darts: G.darts, ...(G.steel ? { steel: 1 } : {}),
    };
    pushGame(game);
    DB.crkSuspend = null;
    saveDB();
    G.fin = game;
    render();
    return;
  }
  if (G.type === 'cnu') {
    const num = G.num, st = cnuStats(G.darts, num);
    const game = {
      id: Date.now() + '-' + Math.floor(Math.random() * 10000),
      date: todayStr(), ts: Date.now(),
      type: 'cnu', num, total: st.total, marks: st.marks, triples: st.triples,
       dartCount: st.n, target: cnuTarget(num), awards: detectAwards(G.darts, 'cnu'), darts: G.darts, ...(G.steel ? { steel: 1 } : {}),
    };
    pushGame(game);
    saveDB();
    G.fin = game;
    render();
    return;
  }
  const bullMode = DB.settings.bullMode;
  const total = G.darts.reduce((s, d) => s + dartPoint(d, G.type, bullMode), 0);
  const marks = G.type === 'cri' ? G.darts.reduce((s, d) => s + criMark(d), 0) : 0;
  // LOW TON/HIGH TON: カウントアップで1ラウンド100点以上（ブル3本の1Rは除く。結果画面にのみ表示）
  let lowTon = 0, highTon = 0, bulls = 0, dbulls = 0;
  if (G.type === 'cu') {
    for (let i = 0; i + 3 <= G.darts.length; i += 3) {
      const r = G.darts.slice(i, i + 3);
      if (r.every(d => d.seg === 25)) continue;
      const pts = r.reduce((s, d) => s + cuPoint(d, bullMode), 0);
      if (pts >= 151) highTon++;
      else if (pts >= 100) lowTon++;
    }
    // ブル数・インブル数（アワードカウンターには含めない集計用）
    G.darts.forEach(d => { if (d.seg === 25) { bulls++; if (d.mult === 2) dbulls++; } });
  }
  // Practice Rating 用: ラウンド別の生データとスタッツを保存する
  const roundScores = [], roundMarks = [];
  for (let i = 0; i + 3 <= G.darts.length; i += 3) {
    const r = G.darts.slice(i, i + 3);
    roundScores.push(r.reduce((s, dd) => s + dartPoint(dd, G.type, bullMode), 0));
    if (G.type === 'cri') roundMarks.push(r.reduce((s, dd) => s + criMark(dd), 0));
  }
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: G.type, total, marks, lowTon, highTon, bulls, dbulls,
    rounds: roundScores,
    ...(G.type === 'cri' ? { roundMarks, mpr: ccuMPR(marks) } : { ppr: cuPPR(total), ppd: cuPPD(total) }),
    awards: detectAwards(G.darts, G.type),
    qual: G.qual || [],
    darts: G.darts,
    ord: 1,
    ...(G.steel ? { steel: 1 } : {}),                    // 1投目・2投目・3投目を投げた順に記録したゲームの目印（1投目スタッツの対象）
    ...(G.practice ? { practice: 1 } : {}),              // 練習モード（レーティング対象外。スタッツには残す）
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}

/* ブルチャレンジ: ダブルブル+2 / シングルブル+1 / その他-1 の累計で目標点を目指す */
function bullChPoint(d) { return d.seg === 25 ? (d.mult === 2 ? 2 : 1) : -1; }
function bullChScore(darts) { return darts.reduce((s, d) => s + bullChPoint(d), 0); }
function bullStats(darts) {
  let bulls = 0, dbulls = 0;
  darts.forEach(d => { if (d.seg === 25) { bulls++; if (d.mult === 2) dbulls++; } });
  const n = darts.length;
  return {
    bulls, dbulls, n, rounds: Math.ceil(n / 3),
    bullRate: n ? bulls / n * 100 : 0, ibRate: n ? dbulls / n * 100 : 0,
  };
}

/* クリケチャレンジ: 指定ナンバーの T+3 / D+2 / S+1 / それ以外-2 の累計で目標点を目指す */
function crkPoint(d, num) {
  if (d.seg === num) return d.mult === 3 ? 3 : d.mult === 2 ? 2 : 1;
  return -2;
}
function crkScore(darts, num) { return darts.reduce((s, d) => s + crkPoint(d, num), 0); }
function crkStats(darts, num) {
  let triples = 0, doubles = 0, singles = 0, hits = 0;
  darts.forEach(d => { if (d.seg === num) { hits++; if (d.mult === 3) triples++; else if (d.mult === 2) doubles++; else singles++; } });
  const n = darts.length;
  return { triples, doubles, singles, hits, n, rounds: Math.ceil(n / 3), tripleRate: n ? triples / n * 100 : 0 };
}
function crkDartLabel(d, num) { return d.seg === num ? (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') : d.bo ? '弾かれ' : 'ミス'; }

/* クリケナンバーCU: 選んだナンバーの実点数を累計（S=N/D=2N/T=3N・それ以外0）。8ラウンド固定 */
function cnuPoint(d, num) { return d.seg === num ? num * d.mult : 0; }
function cnuMark(d, num) { return d.seg === num ? d.mult : 0; }
function cnuScore(darts, num) { return darts.reduce((s, d) => s + cnuPoint(d, num), 0); }
function cnuStats(darts, num) {
  let triples = 0, marks = 0, hits = 0;
  darts.forEach(d => { if (d.seg === num) { hits++; marks += d.mult; if (d.mult === 3) triples++; } });
  const n = darts.length;
  return { total: cnuScore(darts, num), marks, triples, hits, n, mpr: marks / 8, tripleRate: n ? triples / n * 100 : 0 };
}
// 目標点数 = 目標MPR × 8ラウンド × ナンバー（目標Rt未設定なら0）
function cnuTarget(num) {
  const rt = +DB.settings.goals.targetRt || 0;
  return rt > 0 ? Math.round(tgtMPR(rt) * 8 * num) : 0;
}
// その日のクリケナンバーCU集計（最高/最低/平均・MPR・トリプル率）
function cnuDayStats(ds, steel) {
  const gs = steel ? steelOn(ds, 'cnu') : gamesOn(ds, 'cnu');
  if (!gs.length) return null;
  const s = scoreStats(gs);
  const mpr = gs.reduce((a, g) => a + g.marks, 0) / gs.length / 8;
  const tri = gs.reduce((a, g) => a + (g.triples || 0), 0);
  const darts = gs.reduce((a, g) => a + (g.dartCount || 24), 0);
  return { n: s.n, best: s.best, min: s.min, avg: s.avg, mpr, tripleRate: darts ? tri / darts * 100 : 0 };
}
// 各ナンバー(15〜20)の平均トリプル率ランキング（全cnuゲーム）
function cnuNumberRanking() {
  const map = {};
  CRK_NUMS.forEach(n => { map[n] = { num: n, games: 0, tri: 0, darts: 0, score: 0, marks: 0 }; });
  softGames().filter(g => g.type === 'cnu').forEach(g => {
    const m = map[g.num]; if (!m) return;
    m.games++; m.tri += g.triples || 0; m.darts += g.dartCount || 24;
    m.score += g.total || 0; m.marks += g.marks || 0;
  });
  return CRK_NUMS.map(n => {
    const m = map[n];
    return {
      num: n, games: m.games,
      tripleRate: m.darts ? m.tri / m.darts * 100 : null,
      avgStats: m.games ? m.score / m.games / 8 : null,   // 1ラウンド平均スタッツ
      mpr: m.games ? m.marks / m.games / 8 : null,
    };
  });
}
function cnuRankingCard() {
  const rows = cnuNumberRanking();
  const notYet = rows.filter(r => r.games === 0).map(r => r.num);
  if (notYet.length) {
    return `<div class="card"><h3>得意・不得意ナンバー</h3>
      <div class="sub">全6ナンバーをプレイすると表示されます（あと${notYet.length}：${notYet.join(', ')}）</div></div>`;
  }
  const sorted = rows.slice().sort((a, b) => b.tripleRate - a.tripleRate);
  return `<div class="card"><h3>得意・不得意ナンバー（トリプル率）</h3>
    ${sorted.map((r, i) => `<div class="tgt-row">
      <span class="tl">${i === 0 ? '🎯 得意　' : i === sorted.length - 1 ? '💧 不得意　' : '　'}No.${r.num}<span class="sub">（${r.games}G）</span></span>
      <span class="tv" style="color:${i === 0 ? 'var(--green)' : i === sorted.length - 1 ? '#ff9d96' : 'var(--tx)'}">${r.tripleRate.toFixed(1)}%</span>
      <span class="tc">MPR ${r.mpr != null ? r.mpr.toFixed(2) : '—'}</span>
    </div>`).join('')}
    <div class="sub" style="margin-top:6px">左がトリプル率、右が平均MPR（全ゲーム平均）</div>
  </div>`;
}

/* ================= アレンジ練習 =================
   21〜180のランダムな残り数字を、選んだアウトルールで上がる練習。
   3投以内で上がれる最短ルートを全通り算出して表示する。 */
const ARR_RULE_LABEL = { single: 'シングルアウト', double: 'ダブルアウト', master: 'マスターアウト' };
function arrSegs() {
  const segs = [];
  for (let n = 1; n <= 20; n++) {
    segs.push({ label: 'S' + n, v: n, kind: 's' });
    segs.push({ label: 'D' + n, v: n * 2, kind: 'd' });
    segs.push({ label: 'T' + n, v: n * 3, kind: 't' });
  }
  if (DB.settings.bullMode === 'separate') {
    segs.push({ label: 'BULL', v: 25, kind: 's' });
    segs.push({ label: 'D-BULL', v: 50, kind: 'd' });
  } else {
    segs.push({ label: 'BULL', v: 50, kind: 'd' });   // ファットブルは50点・ダブル扱い
  }
  return segs;
}
function arrIsFinisher(s, rule) {
  if (rule === 'single') return true;
  if (rule === 'double') return s.kind === 'd';
  return s.kind === 'd' || s.kind === 't';            // マスターアウト
}
/* 最短本数で上がれるルートを全通り返す（順番違いの重複は除く） */
function arrangeOuts(target, rule) {
  const segs = arrSegs();
  const fins = segs.filter(s => arrIsFinisher(s, rule));
  const seen = new Set(), out = [];
  const push = (pre, f) => {
    const key = pre.map(x => x.label).sort().join(',') + '|' + f.label;
    if (seen.has(key)) return;
    seen.add(key);
    out.push([...pre, f]);
  };
  fins.forEach(f => { if (f.v === target) push([], f); });
  if (out.length) return { n: 1, routes: arrSort(out) };
  segs.forEach(a => fins.forEach(f => { if (a.v + f.v === target) push([a], f); }));
  if (out.length) return { n: 2, routes: arrSort(out) };
  segs.forEach(a => segs.forEach(b => fins.forEach(f => { if (a.v + b.v + f.v === target) push([a, b], f); })));
  return { n: out.length ? 3 : 0, routes: arrSort(out) };
}
function arrSort(routes) {   // 1投目が大きい順（実戦的な狙い方を上に）
  return routes.sort((a, b) => (b[0].v - a[0].v) || ((b[1] ? b[1].v : 0) - (a[1] ? a[1].v : 0)));
}
/* ランダムの出題は、そのルールで3投以内に上がれる数字だけから選ぶ */
function arrNextTarget(rule) {
  const ok = arrReachable(rule || (G && G.rule) || 'double');
  const pool = [];
  for (let n = 21; n <= 180; n++) if (ok[n]) pool.push(n);
  if (!pool.length) return 21;
  return pool[Math.floor(Math.random() * pool.length)];
}
/* 自分の上がりパターン登録（登録したルートは一覧の先頭に表示） */
function arrFavKey(target, rule, route) { return `${rule}:${target}:${route.map(s => s.label).join('-')}`; }
let FAV_CTX = null;   // 設定からパターン登録中の { rule, num }
function toggleArrFav(k) {
  const f = DB.settings.arrFav = DB.settings.arrFav || [];
  const i = f.indexOf(k);
  if (i >= 0) f.splice(i, 1); else f.push(k);
  saveDB();
  if (MODAL_KIND === 'favroutes' && FAV_CTX) openFavRoutes(FAV_CTX.rule, FAV_CTX.num);
  else if (MODAL_KIND === 'favlist') openFavSettings();
  else render();
}
/* 登録キー "rule:target:T20-D20" を分解 */
function favParse(k) {
  const i1 = k.indexOf(':'), i2 = k.indexOf(':', i1 + 1);
  return { rule: k.slice(0, i1), target: +k.slice(i1 + 1, i2), route: k.slice(i2 + 1) };
}
function favSorted() {
  return (DB.settings.arrFav || []).map(favParse).sort((a, b) => a.rule.localeCompare(b.rule) || b.target - a.target);
}
function favRow(f) {
  const k = `${f.rule}:${f.target}:${f.route}`;
  return `<div class="favrow">
    <span class="tg">${f.target}</span>
    <span class="rl">${favLabels(f.route).join(' → ')}</span>
    <span class="ru sub">${ARR_RULE_LABEL[f.rule] || f.rule}</span>
    <button class="del" onclick="toggleArrFav('${k}')">削除</button>
  </div>`;
}
/* 設定から: 登録済み一覧 → アウトルール選択 */
function openFavSettings() {
  MODAL_KIND = 'favlist'; FAV_CTX = null;
  const list = favSorted();
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">上がりパターンの登録</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <h3>登録済み（${list.length}件）</h3>
        ${list.length ? list.map(favRow).join('') : '<div class="sub">まだ登録がありません</div>'}
      </div>
      <div class="card">
        <h3>新しく登録する（アウトルールを選択）</h3>
        <button class="btn primary big" onclick="openFavNum('double')">ダブルアウト</button>
        <button class="btn green big" onclick="openFavNum('master')">マスターアウト</button>
        <button class="btn big" onclick="openFavNum('single')">シングルアウト</button>
        <div class="sub" style="margin-bottom:0">数字を選ぶと上がり方の一覧が出ます。一覧にない自分だけのパターンは手入力で追加できます。</div>
      </div>
    </div>
  </div>`;
}
/* 手入力でパターンを作る（数字を入れて 1投目→2投目→3投目） */
let FAVB = null;
function favSegOf(seg, mult) {
  const sepa = DB.settings.bullMode === 'separate';
  if (seg === 25) {
    if (sepa) return mult === 2 ? { label: 'D-BULL', v: 50, kind: 'd' } : { label: 'BULL', v: 25, kind: 's' };
    return { label: 'BULL', v: 50, kind: 'd' };
  }
  return { label: (mult === 3 ? 'T' : mult === 2 ? 'D' : 'S') + seg, v: seg * mult, kind: mult === 3 ? 't' : mult === 2 ? 'd' : 's' };
}
function openFavBuilder(rule, target) {
  FAVB = { rule, target: target || 0, darts: [] };
  M = 1;
  renderFavBuilder();
}
function favTargetInput(v) {   // 入力中はフォーカスを保つため状態表示だけ更新
  FAVB.target = Math.max(0, Math.min(180, parseInt(v, 10) || 0));
  const el = document.getElementById('favStatus');
  if (el) el.outerHTML = favStatusHtml();
}
function favAddDart(seg, mult) {
  if (!FAVB || FAVB.darts.length >= 3) return;
  FAVB.darts.push(favSegOf(seg, mult));
  M = 1;
  renderFavBuilder();
}
function favUndoDart() { if (FAVB && FAVB.darts.length) { FAVB.darts.pop(); renderFavBuilder(); } }
function favValidate() {
  const t = FAVB.target, ds = FAVB.darts;
  if (!t || t < 2) return { ok: false, msg: '上がる数字を入力してください' };
  if (!ds.length) return { ok: false, msg: '1投目を入力してください' };
  const sum = ds.reduce((s, d) => s + d.v, 0);
  if (sum !== t) return { ok: false, msg: `合計 ${sum} / ${t}　（${sum < t ? 'あと ' + (t - sum) : (sum - t) + ' オーバー'}）` };
  if (!arrIsFinisher({ kind: ds[ds.length - 1].kind }, FAVB.rule)) {
    return { ok: false, msg: `最後の1投が${ARR_RULE_LABEL[FAVB.rule]}の条件を満たしていません` };
  }
  return { ok: true, msg: `${t} を ${ds.length}投で上がり` };
}
function favStatusHtml() {
  const v = favValidate();
  return `<div id="favStatus" class="favstatus ${v.ok ? 'ok' : ''}">${v.ok ? '✓ ' : ''}${v.msg}</div>`;
}
function favSave() {
  const v = favValidate();
  if (!v.ok) { alert(v.msg); return; }
  const key = `${FAVB.rule}:${FAVB.target}:${FAVB.darts.map(d => d.label).join('-')}`;
  const f = DB.settings.arrFav = DB.settings.arrFav || [];
  if (!f.includes(key)) f.push(key);
  saveDB();
  openFavSettings();
}
function renderFavBuilder() {
  MODAL_KIND = 'favbuild';
  const sepa = DB.settings.bullMode === 'separate';
  const chips = [0, 1, 2].map(i => `<span class="${FAVB.darts[i] ? '' : 'empty'}">${FAVB.darts[i] ? `${FAVB.darts[i].label}<b>${FAVB.darts[i].v}</b>` : (i + 1) + '投目'}</span>`).join('');
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">パターンを手入力（${ARR_RULE_LABEL[FAVB.rule]}）</span><button onclick="${FAVB.target ? `openFavRoutes('${FAVB.rule}',${FAVB.target})` : `openFavNum('${FAVB.rule}')`}">戻る</button></div>
      <div class="card">
        <div class="set-row"><label>上がる数字（2〜180）</label>
          <input type="number" min="2" max="180" id="favTarget" value="${FAVB.target || ''}" placeholder="100" oninput="favTargetInput(this.value)"></div>
        <div class="dartchips favchips">${chips}</div>
        ${favStatusHtml()}
      </div>
      <div class="card padwrap">
        <div class="mrow">
          <button class="${M === 1 ? 'on' : ''}" onclick="setMFav(1)">SINGLE</button>
          <button class="${M === 2 ? 'on' : ''}" onclick="setMFav(2)">DOUBLE</button>
          <button class="${M === 3 ? 'on' : ''}" onclick="setMFav(3)">TRIPLE</button>
        </div>
        <div class="padgrid">${Array.from({ length: 20 }, (_, i) => `<button onclick="favAddDart(${i + 1},M)">${i + 1}</button>`).join('')}</div>
        <div class="brow" style="grid-template-columns:${sepa ? '1fr 1fr 1fr' : '1fr 1fr'}">
          <button class="bull" onclick="favAddDart(25,1)">BULL${sepa ? ' 25' : ' 50'}</button>
          ${sepa ? '<button class="bull" onclick="favAddDart(25,2)">D-BULL 50</button>' : ''}
          <button class="undo" onclick="favUndoDart()">⌫ 戻す</button>
        </div>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="favSave()">このパターンを登録</button>
        <button class="btn big" style="margin-bottom:0" onclick="${FAVB.target ? `openFavRoutes('${FAVB.rule}',${FAVB.target})` : `openFavNum('${FAVB.rule}')`}">📋 上がり方の一覧に戻る</button>
      </div>
    </div>
  </div>`;
}
function setMFav(m) { M = m; renderFavBuilder(); }

/* 数字を選ぶ（アウト不可はグレーアウト） */
function openFavNum(rule) {
  MODAL_KIND = 'favnum';
  const reach = arrReachable(rule);
  const nums = [];
  for (let n = 180; n >= 20; n--) nums.push(n);
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">数字を選択（${ARR_RULE_LABEL[rule]}）</span><button onclick="openFavSettings()">戻る</button></div>
      <div class="card">
        <div class="numgrid">${nums.map(n => reach[n]
          ? `<button onclick="openFavRoutes('${rule}',${n})">${n}</button>`
          : `<button class="ng" disabled>${n}</button>`).join('')}</div>
        <div class="sub" style="margin-top:8px">グレーの数字は${ARR_RULE_LABEL[rule]}では3投以内に上がれません。</div>
      </div>
    </div>
  </div>`;
}
/* その数字の上がり方から★を選ぶ */
function openFavRoutes(rule, num) {
  MODAL_KIND = 'favroutes'; FAV_CTX = { rule, num };
  const res = arrangeOuts(num, rule);
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">${num}（${ARR_RULE_LABEL[rule]}）</span><button onclick="openFavNum('${rule}')">戻る</button></div>
      <div class="card">
        <div class="sub" style="margin-bottom:8px">★を付けたパターンは、アレンジ練習で一覧の先頭に表示されます。</div>
        ${res.n === 0 ? '<div class="arrng">アウト不可</div>' : arrRouteList(num, rule, res.routes)}
      </div>
      <div class="card">
        <button class="btn primary big" onclick="openFavBuilder('${rule}',${num})">✏️ 手入力でパターンを追加</button>
        <div class="sub" style="margin-bottom:10px">一覧にない上がり方（1投目・2投目・3投目を自分で指定）を登録できます。</div>
        <button class="btn big" style="margin-bottom:0" onclick="openFavSettings()">登録一覧に戻る</button>
      </div>
    </div>
  </div>`;
}
function favLabels(routeStr) {   // "T20-D-BULL" のような連結を正しく分解
  return routeStr.match(/D-BULL|BULL|[TDS]\d+/g) || [];
}
function arrRouteList(target, rule, routes) {
  const fav = DB.settings.arrFav || [];
  const list = routes.map(r => { const k = arrFavKey(target, rule, r); return { r, k, on: fav.includes(k) }; });
  // 手入力で登録した独自パターン（自動算出の一覧にないもの）も表示する
  const prefix = `${rule}:${target}:`;
  fav.filter(k => k.startsWith(prefix) && !list.some(x => x.k === k)).forEach(k => {
    list.push({ r: favLabels(k.slice(prefix.length)).map(l => ({ label: l })), k, on: true });
  });
  list.sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0));   // 登録済みを上に（それ以外の順序は維持）
  return `<div class="arrlist">${list.map(x => `<div class="arrroute${x.on ? ' fav' : ''}">
      <button class="favbtn" onclick="toggleArrFav('${x.k}')" title="自分のパターンに登録">${x.on ? '★' : '☆'}</button>
      <span class="rte">${x.r.map((s, i) => `<span class="${i === x.r.length - 1 ? 'fin' : ''}">${s.label}</span>`).join('<span class="ar">→</span>')}</span>
    </div>`).join('')}</div>`;
}
/* 3投以内で上がれる数字の一覧（グレーアウト判定用・ルールごとにキャッシュ） */
const ARR_REACH = {};
function arrReachable(rule) {
  const key = rule + '|' + DB.settings.bullMode;
  if (ARR_REACH[key]) return ARR_REACH[key];
  const segs = arrSegs();
  const V = [...new Set(segs.map(s => s.v))];
  const F = [...new Set(segs.filter(s => arrIsFinisher(s, rule)).map(s => s.v))];
  const ok = new Uint8Array(181);
  F.forEach(f => { if (f <= 180) ok[f] = 1; });
  V.forEach(a => F.forEach(f => { const t = a + f; if (t <= 180) ok[t] = 1; }));
  V.forEach(a => V.forEach(b => F.forEach(f => { const t = a + b + f; if (t <= 180) ok[t] = 1; })));
  return (ARR_REACH[key] = ok);
}
function arrDartPts(d) {
  if (d.seg === 25) return DB.settings.bullMode === 'separate' ? (d.mult === 2 ? 50 : 25) : 50;
  return d.seg * d.mult;
}
function arrDartKind(d) {
  if (d.seg === 25) return DB.settings.bullMode === 'separate' ? (d.mult === 2 ? 'd' : 's') : 'd';
  return d.mult === 3 ? 't' : d.mult === 2 ? 'd' : 's';
}
function arrDartLabel(d) {
  if (d.seg === 0) return d.bo ? '弾かれ' : 'MISS';
  if (d.seg === 25) return d.mult === 2 ? 'D-BULL' : 'BULL';
  return (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') + d.seg;
}

/* 開始: ①アウトルール → ②数字（ランダム/指定） */
function startArr() {
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">アウトルールを選択</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <button class="btn primary big" onclick="arrPickNum('double')">ダブルアウト</button>
        <div class="sub" style="margin-bottom:12px">最後の1本がダブル（またはブル）で上がり。</div>
        <button class="btn green big" onclick="arrPickNum('master')">マスターアウト</button>
        <div class="sub" style="margin-bottom:12px">最後の1本がダブルかトリプル（またはブル）で上がり。</div>
        <button class="btn big" onclick="arrPickNum('single')">シングルアウト</button>
        <div class="sub" style="margin-bottom:12px">ちょうど0になれば上がり（DARTSLIVE標準）。</div>
        <button class="btn big" style="margin-bottom:0" onclick="openArrAnalysis()">📊 これまでの分析を見る</button>
      </div>
    </div>
  </div>`;
}
function arrPickNum(rule) {
  const reach = arrReachable(rule);
  const nums = [];
  for (let n = 180; n >= 20; n--) nums.push(n);
  const ng = nums.filter(n => !reach[n]).length;
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">数字を選択（${ARR_RULE_LABEL[rule]}）</span><button onclick="startArr()">戻る</button></div>
      <div class="card">
        <button class="btn primary big" style="margin-bottom:0" onclick="startArrGame('${rule}','random')">🎲 ランダム（21〜180）</button>
        <div class="sub" style="margin-bottom:0;margin-top:8px">毎回ちがう数字が出ます。</div>
      </div>
      <div class="card">
        <h3>数字を指定して練習</h3>
        <div class="numgrid">${nums.map(n => reach[n]
          ? `<button onclick="startArrGame('${rule}',${n})">${n}</button>`
          : `<button class="ng" disabled title="アウト不可">${n}</button>`).join('')}</div>
        <div class="sub" style="margin-top:8px">選んだ数字を繰り返し練習します。${ng ? `グレーの${ng}個は${ARR_RULE_LABEL[rule]}では3投以内に上がれない数字です。` : ''}</div>
      </div>
    </div>
  </div>`;
}
/* ================= アップラウンド =================
   投げ始めのアップ用。1投ごとのスコアは入れず、残りラウンドを数えるだけ。
   既定15Rから1つずつ減らし、0で終了。終了画面でメモと☆5の評価を残せる。 */
function upRounds() { const n = +DB.settings.goals.upRounds; return n > 0 ? n : 15; }
function startUp() {
  const n = upRounds();
  G = { type: 'up', steel: STEEL ? 1 : 0, total: n, left: n, fin: null };
  PAGE = 'play';
  render();
}
function upNext() {
  if (!G || G.type !== 'up' || G.fin) return;
  G.left--;
  if (G.left <= 0) { upFinish(); return; }
  render();
}
function upUndo() {
  if (!G || G.type !== 'up' || G.fin || G.left >= G.total) return;
  G.left++;
  render();
}
function upFinish() {
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: 'up', total: G.total, rounds: G.total, stars: 0, note: '',
    awards: {}, darts: [], ...(G.steel ? { steel: 1 } : {}),
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}
/* 終了画面での評価・メモ（保存済みのゲームをその場で書き換える） */
function upStars(n) { if (G && G.fin) { G.fin.stars = (G.fin.stars === n ? 0 : n); saveDB(); render(); } }
function upNote(v) { if (G && G.fin) { G.fin.note = v; saveDB(); } }
function renderUp(v, ds) {
  const done = G.total - G.left;
  const ctr = countersOn(ds);
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}アップラウンド　<span class="sub">残り ${G.left}R / 全${G.total}R・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceChipHTML()}
      <button class="btn small panelbtn" onclick="openGamePanel()">📋 メモ</button>
      <button class="btn small danger" onclick="quitGame()">キャンセル</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="upwrap">
        <div class="card center upcard">
          <div class="sub">残りラウンド</div>
          <div class="upleft">${G.left}</div>
          <div class="gbar"><i style="width:${Math.round(done / G.total * 100)}%"></i></div>
          <div class="sub">${done}R 投げ終わり</div>
        </div>
        <button class="upbtn" onclick="upNext()">NEXT ROUND<span>投げ終わったら押す</span></button>
        <button class="btn undo upundoback" onclick="upUndo()" ${G.left >= G.total ? 'disabled' : ''}>⌫ 1つ戻す</button>
      </div>
    </div>
    <div>
      <div class="card ctr-compact">
        ${counterHeadHTML('+/− で手動調整できます。')}
        ${counterListHTML(ds, ctr)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
}
function renderUpResult(v, g) {
  const st = [1, 2, 3, 4, 5].map(n => `<button class="${(g.stars || 0) >= n ? 'on' : ''}" onclick="upStars(${n})">${(g.stars || 0) >= n ? '★' : '☆'}</button>`).join('');
  const all = softGames().filter(x => x.type === 'up' && (x.stars || 0) > 0);
  const avg = all.length ? all.reduce((a, x) => a + x.stars, 0) / all.length : null;
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>アップラウンド</h3>
    <div class="bigscore">${g.rounds}<span style="font-size:20px">R</span></div>
    <div class="sub">アップ完了</div>
  </div>
  <div class="card">
    <h3>今日のアップの調子</h3>
    <div class="stars">${st}</div>
    <div class="sub center" style="margin-top:6px">${g.stars ? `${g.stars} / 5${avg != null ? `　（通算平均 ${avg.toFixed(1)}）` : ''}` : '☆をタップして評価できます'}</div>
  </div>
  <div class="card">
    <h3>アップのメモ</h3>
    <textarea class="memo" placeholder="手の感じ・グリップ・スタンスなど" oninput="upNote(this.value)">${escHtml(g.note || '')}</textarea>
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startGame('cu')">▶ カウントアップへ</button>
    <button class="btn big" onclick="startUp()">↻ もう1セット</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

const ARR_ROUNDS = 8;                      // 他のゲームと同じく8ラウンドで1ゲーム
function startArrGame(rule, mode) {
  closeModal();
  G = { type: 'arr', steel: STEEL ? 1 : 0, rule, mode, round: 1, attempts: [], fin: null };
  arrNewAttempt();
  PAGE = 'play';
  render();
}
/* 1ラウンド終了 → 次のラウンドへ。8ラウンド終わったらそのままゲーム終了 */
function arrNextRound() {
  if (!G || G.type !== 'arr' || G.fin) return;
  if (G.round >= ARR_ROUNDS) { arrFinish(); return; }
  G.round++;
  arrNewAttempt();
  render();
}
function arrNewAttempt() {
  const t = G.mode === 'random' ? arrNextTarget(G.rule) : G.mode;
  G.start = t; G.remain = t; G.darts = []; G.msg = ''; G.done = false;
}
/* 1投入力（上がり・バーストを判定し、残ればその残り数字のアレンジを再表示） */
function arrHit(seg, mult, extra) {
  if (!G || G.type !== 'arr' || G.done) return;
  G.msg = '';
  const d = { seg, mult, ...(extra || {}) };
  const pts = arrDartPts(d);
  const after = G.remain - pts;
  G.darts.push(d);
  ARR_FLASH = { seg, mult };
  M = 1;   // 1投ごとに SINGLE に戻す
  let bust = false, fin = false;
  if (after < 0) bust = true;
  else if (after === 0) { if (arrIsFinisher({ kind: arrDartKind(d) }, G.rule)) fin = true; else bust = true; }
  else if (after === 1 && G.rule !== 'single') bust = true;   // ダブル/マスターは残り1で上がれない
  if (fin) {
    G.done = true; G.roundOk = G.darts.length <= 3; G.msg = `上がり！ ${G.darts.length}投`;
    G.attempts.push({ target: G.start, darts: G.darts.length, ok: true, d: G.darts.slice() });
    render();
    setTimeout(() => { if (G && G.type === 'arr' && !G.fin) arrNextRound(); }, 1100);
    return;
  }
  if (bust) {
    // バーストしても残り数字は減らさない（この1投は投数に含める）。バースト前の数字から続行
    d.bust = true;
    G.msg = 'BUST!';
  } else {
    G.remain = after;
  }
  render();          // 3投を超えても、0にするまで同じ数字を投げ続ける
}
function arrUndo() {
  if (!G || G.type !== 'arr' || G.done || !G.darts.length) return;   // ラウンド確定後は戻せない
  const d = G.darts.pop();
  if (!d.bust) G.remain += arrDartPts(d);   // バースト分は減点していないので戻さない
  G.msg = '';
  if (d.bo) { adjDayNum(todayStr(), 'bounce', -1); return; }   // 弾かれの1投ならカウンターも戻す（再描画込み）
  render();
}
function arrGiveUp() {   // 上がらずに切り上げる（そのラウンドは失敗として記録）
  if (!G || G.done) return;
  G.attempts.push({ target: G.start, darts: G.darts.length, ok: false, d: G.darts.slice() });
  arrNextRound();
}
/* 数字を引き直す（ラウンドは進めず、記録にも残さない） */
function arrSkip() { if (G) { arrNewAttempt(); render(); } }
/* 上がり率は「3投以内で上がれた」場合のみ成功として計算する。
   投数は0にするまで（バースト分も含む）を記録し、平均投数として別に出す。 */
function arrStats(attempts) {
  const n = attempts.length;
  const ok = attempts.filter(a => a.ok && a.darts <= 3);   // 成功＝3投以内の上がり
  const finA = attempts.filter(a => a.ok);                 // 上がれたもの（投数は問わない）
  const avg = ok.length ? ok.reduce((s, a) => s + a.darts, 0) / ok.length : null;
  const avgFin = finA.length ? finA.reduce((s, a) => s + a.darts, 0) / finA.length : null;
  return { n, ok: ok.length, fin: finA.length, rate: n ? ok.length / n * 100 : 0, avg, avgFin };
}
function arrFinish() {
  const st = arrStats(G.attempts);
  if (!st.n) { G = null; render(); return; }
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: 'arr', rule: G.rule, mode: G.mode, total: st.ok, tries: st.n, rounds: ARR_ROUNDS,
    rate: +st.rate.toFixed(1), finished: st.fin,
    avgDarts: st.avg != null ? +st.avg.toFixed(2) : null,
    avgFinDarts: st.avgFin != null ? +st.avgFin.toFixed(2) : null,
    attempts: G.attempts, awards: {}, darts: [], ...(G.steel ? { steel: 1 } : {}),
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}

/* --- 分析（上がり率・得意/苦手な上がり目） --- */
function arrAnalysis() {
  const all = [];
  softGames().filter(g => g.type === 'arr').forEach(g => (g.attempts || []).forEach(a => all.push(a)));
  if (!all.length) return null;
  const st = arrStats(all);
  const byNum = {};
  all.forEach(a => {
    const m = byNum[a.target] = byNum[a.target] || { target: a.target, n: 0, ok: 0, darts: 0 };
    m.n++; if (a.ok) { m.ok++; m.darts += a.darts; }
  });
  const nums = Object.values(byNum).map(m => ({ ...m, rate: m.ok / m.n * 100, avg: m.ok ? m.darts / m.ok : null }));
  const enough = nums.filter(m => m.n >= 3).sort((a, b) => b.rate - a.rate || b.n - a.n);
  const ranges = [[21, 40], [41, 60], [61, 100], [101, 140], [141, 180]].map(([lo, hi]) => {
    const g = all.filter(a => a.target >= lo && a.target <= hi);
    const ok = g.filter(a => a.ok).length;
    return { label: `${lo}〜${hi}`, n: g.length, ok, rate: g.length ? ok / g.length * 100 : null };
  });
  // 得意/苦手が同じ数字で重複しないよう、上位・下位を半分ずつに分ける
  const half = Math.min(5, Math.floor(enough.length / 2));
  const best = half ? enough.slice(0, half) : enough.slice(0, 1);
  const worst = half ? enough.slice(-half).reverse() : [];
  return { st, best, worst, ranges, needMore: nums.length && !enough.length };
}
function openArrAnalysis() {
  const a = arrAnalysis();
  MODAL_KIND = 'arranalysis';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">アレンジ分析</span><button onclick="closeModal()">閉じる</button></div>
      ${!a ? '<div class="card sub">まだアレンジ練習の記録がありません。</div>' : `
      <div class="card">
        <h3>通算の上がり率（3投以内）</h3>
        <div class="statgrid">
          <div><div class="v">${a.st.n}</div><div class="l">試行</div></div>
          <div><div class="v" style="color:var(--green)">${a.st.rate.toFixed(1)}%</div><div class="l">上がり率</div></div>
          <div><div class="v" style="color:var(--yel)">${a.st.avg != null ? a.st.avg.toFixed(2) : '—'}</div><div class="l">平均投数</div></div>
        </div>
        <div class="sub center" style="margin-top:6px">3投以内の上がりのみ成功として算出${a.st.fin > a.st.ok ? `（4投以上での上がり ${a.st.fin - a.st.ok}回は除外）` : ''}</div>
      </div>
      <div class="card">
        <h3>スコア帯別の上がり率</h3>
        ${a.ranges.map(r => `<div class="tgt-row"><span class="tl">${r.label}<span class="sub">（${r.n}回）</span></span><span class="tc">${r.rate == null ? '—' : r.rate.toFixed(0) + '%'}</span></div>`).join('')}
      </div>
      ${a.best.length ? `<div class="card">
        <h3>🎯 得意な上がり目</h3>
        ${a.best.map(m => `<div class="tgt-row met"><span class="tl">${m.target}<span class="sub">（${m.ok}/${m.n}）</span></span><span class="tc" style="color:var(--green)">${m.rate.toFixed(0)}%</span></div>`).join('')}
        ${a.worst.length ? `<h3 style="margin-top:12px">💧 苦手な上がり目</h3>
        ${a.worst.map(m => `<div class="tgt-row short"><span class="tl">${m.target}<span class="sub">（${m.ok}/${m.n}）</span></span><span class="tc" style="color:#ff9d96">${m.rate.toFixed(0)}%</span></div>`).join('')}` : ''}
        <div class="sub" style="margin-top:8px">3回以上挑戦した数字が対象です。</div>
      </div>` : `<div class="card sub">同じ数字に3回以上挑戦すると、得意・苦手な上がり目を表示します。</div>`}`}
    </div>
  </div>`;
}

let ARR_FLASH = null;
function renderArr(v, ds) {
  const st = arrStats(G.attempts);
  const res = arrangeOuts(G.remain, G.rule);
  const fl = (seg, mult) => (ARR_FLASH && ARR_FLASH.seg === seg && ARR_FLASH.mult === mult) ? ' flash' : '';
  const routeHtml = res.n === 0
    ? `<div class="arrng">アウト不可<span class="sub" style="display:block;font-size:11px;font-weight:400">（3投以内では上がれません）</span></div>`
    : arrRouteList(G.remain, G.rule, res.routes);
  const thrown = G.darts.length
    ? `<div class="arrthrown">${G.darts.map((d, i) => {
        const cls = [d.bust ? 'bust' : (d.seg === 0 ? 'miss' : ''), i === G.darts.length - 1 ? 'last' : ''].filter(Boolean).join(' ');
        return `<span class="${cls}">${i + 1}.${arrDartLabel(d)}${d.bust ? '✗' : ''}</span>`;
      }).join('')}</div>`
    : '<div class="sub center" style="margin-top:6px">投げたダーツを入力してください</div>';
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}アレンジ練習　<span class="sub">R${G.round}/${ARR_ROUNDS}・${Math.floor(G.darts.length / 3) + 1}セット目${G.darts.length % 3 + 1}投目・${ARR_RULE_LABEL[G.rule]}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceInfoHTML()}
      <button class="btn small" onclick="openArrAnalysis()">📊 分析</button>
      <button class="btn small danger" onclick="arrFinish()">終了</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="card center">
        <div class="sub">残りスコア（開始 ${G.start}${G.darts.length ? ` / ${G.darts.length}投目` : ''}${G.darts.length >= 3 ? '・3投以内の上がりは逃しました' : ''}）</div>
        <div class="bigscore" style="font-size:52px;${G.done ? (G.roundOk ? 'color:var(--green)' : 'color:#ff9d96') : ''}">${G.done ? G.msg : G.remain}</div>
        ${!G.done && G.msg ? `<div class="arrbust">${G.msg}<span class="sub">　得点は無効・この1投もカウント</span></div>` : ''}
        ${G.done ? '' : `<div class="sub">${res.n === 0 ? '' : `残り ${res.n}本で上がり・${res.routes.length}通り`}</div>
        <div class="arr-narrow">${routeHtml}</div>`}
        ${thrown}
        <div class="roundbar">${Array.from({ length: ARR_ROUNDS }, (_, r) => {
          const at = G.attempts[r];
          const mk = at ? (at.ok ? (at.darts <= 3 ? '○' : '△') : '✗') + at.darts : '–';
          return `<div class="${r + 1 === G.round ? 'cur' : ''}">R${r + 1}<br>${mk}</div>`;
        }).join('')}</div>
      </div>
      <div class="card padwrap" style="${G.done ? 'opacity:.4;pointer-events:none' : ''}">
        <div class="mrow">
          <button class="${M === 1 ? 'on' : ''}" onclick="setM(1)">SINGLE</button>
          <button class="${M === 2 ? 'on' : ''}" onclick="setM(2)">DOUBLE</button>
          <button class="${M === 3 ? 'on' : ''}" onclick="setM(3)">TRIPLE</button>
        </div>
        <div class="padgrid">${Array.from({ length: 20 }, (_, i) => `<button class="${fl(i + 1, M)}" onclick="arrHit(${i + 1},M)">${i + 1}</button>`).join('')}</div>
        <div class="brow b5">
          <button class="bull" onclick="arrHit(25,1)">BULL</button>
          <button class="bull" onclick="arrHit(25,2)">D-BULL</button>
          ${bncDartBtnHTML()}
          <button onclick="arrHit(0,0)">MISS</button>
          <button class="undo" onclick="arrUndo()">⌫ 戻す</button>
        </div>
        <div class="brow" style="grid-template-columns:1fr 1fr;margin-top:6px">
          <button onclick="arrGiveUp()">✗ 上がらず次へ</button>
          <button onclick="arrSkip()">↻ スキップ</button>
        </div>
      </div>
    </div>
    <div>
      <div class="card">
        <h3>今回の成績</h3>
        <div class="statgrid">
          <div><div class="v">${st.n}/${ARR_ROUNDS}</div><div class="l">ラウンド</div></div>
          <div><div class="v" style="color:var(--green)">${st.ok}</div><div class="l">上がり</div></div>
          <div><div class="v" style="color:var(--yel)">${st.rate.toFixed(0)}%</div><div class="l">上がり率</div></div>
        </div>
        <div class="sub center" style="margin-top:6px">${st.avg != null ? `3投以内の平均 ${st.avg.toFixed(2)}投` : 'まだ3投以内の上がりがありません'}${st.avgFin != null ? `　/　0にするまで平均 ${st.avgFin.toFixed(2)}投（${st.fin}回上がり）` : ''}</div>
      </div>
      ${G.done ? '' : `<div class="card arr-wide">
        <h3>上がり方（残り ${G.remain}）${res.n ? `<span class="sub">　${res.n}本・${res.routes.length}通り</span>` : ''}</h3>
        ${routeHtml}
      </div>`}
      ${st.n ? `<div class="card"><h3>直近の記録</h3>
        ${G.attempts.slice(-8).reverse().map(a => `<div class="rblogrow ${a.ok ? 'me' : ''}"><span class="rr">${a.target}</span><span class="dl">${a.ok ? '上がり' : '失敗'}</span><span class="pt" style="color:${a.ok ? 'var(--green)' : '#ff9d96'}">${a.darts}投</span></div>`).join('')}
      </div>` : ''}
    </div>
  </div>`;
  ARR_FLASH = null;
}
function renderArrResult(v, g) {
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>アレンジ練習（${ARR_RULE_LABEL[g.rule]}${g.mode !== 'random' ? ' / ' + g.mode + '固定' : ''}）</h3>
    <div class="bigscore">${g.rate}<span style="font-size:20px">%</span></div>
    <div class="sub">3投以内の上がり率（${g.total} / ${g.tries}）</div>
    <div class="statgrid" style="margin-top:12px">
      <div><div class="v">${g.tries}</div><div class="l">ラウンド</div></div>
      <div><div class="v" style="color:var(--green)">${g.total}</div><div class="l">3投以内で上がり</div></div>
      <div><div class="v" style="color:var(--yel)">${g.avgDarts != null ? g.avgDarts : '—'}</div><div class="l">3投以内の<br>平均投数</div></div>
    </div>
    ${g.avgFinDarts != null ? `<div class="statgrid" style="margin-top:8px;grid-template-columns:1fr 1fr">
      <div><div class="v">${g.finished}</div><div class="l">0にできた回数</div></div>
      <div><div class="v" style="color:var(--blue)">${g.avgFinDarts}</div><div class="l">0にするまでの<br>平均投数</div></div>
    </div>` : ''}
    ${g.finished > g.total ? `<div class="sub" style="margin-top:8px">4投以上での上がり ${g.finished - g.total}回は上がり率に含みません（投数には反映されます）</div>` : ''}
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startArr()">もう1セット</button>
    <button class="btn big" onclick="openArrAnalysis()">📊 分析を見る</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

/* ================= 菊池山口練習法 =================
   20→19→18→17→16→15→BULL(セパレート) の順に、各10マーク入れるまでの投数を記録する。 */
const KIK_NUMS = [20, 19, 18, 17, 16, 15, 25];
const KIK_GOAL_MARKS = 10;
function kikLabel(n) { return n === 25 ? 'BULL' : String(n); }
function kikMarks(d, n) {          // その1投で入ったマーク数（BULLはセパレート: S=1 / D=2）
  if (d.seg !== n) return 0;
  return d.mult;
}
function kikDartLabel(d, n) {
  if (d.seg !== n || !d.mult) return 'MISS';
  if (n === 25) return d.mult === 2 ? 'D-BULL' : 'BULL';
  return (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') + n;
}
function startKik() {
  G = {
    type: 'kik', steel: STEEL ? 1 : 0, idx: 0,
    marks: KIK_NUMS.map(() => 0), darts: KIK_NUMS.map(() => 0),
    total: 0, hist: [], fin: null,
  };
  PAGE = 'play';
  render();
}
function kikHit(seg, mult) {
  if (!G || G.type !== 'kik' || G.fin || G.idx >= KIK_NUMS.length) return;
  const n = KIK_NUMS[G.idx];
  const d = { seg, mult };
  KIK_FLASH = { seg, mult };
  G.hist.push({ idx: G.idx, d });
  G.darts[G.idx]++; G.total++;
  G.marks[G.idx] = Math.min(KIK_GOAL_MARKS, G.marks[G.idx] + kikMarks(d, n));
  M = 1;
  if (G.marks[G.idx] >= KIK_GOAL_MARKS) {
    G.idx++;
    if (G.idx >= KIK_NUMS.length) { kikFinish(); return; }
  }
  render();
}
function kikUndo() {
  if (!G || G.type !== 'kik' || G.fin || !G.hist.length) return;
  const h = G.hist.pop();
  G.idx = h.idx;
  G.darts[h.idx]--; G.total--;
  // その数字のマークを履歴から数え直す（上限で切り捨てた分も正しく戻る）
  let m = 0;
  G.hist.filter(x => x.idx === h.idx).forEach(x => { m = Math.min(KIK_GOAL_MARKS, m + kikMarks(x.d, KIK_NUMS[h.idx])); });
  G.marks[h.idx] = m;
  render();
}
function kikFinish() {
  const per = {};
  KIK_NUMS.forEach((n, i) => { per[n] = G.darts[i]; });
  const thrown = (G.hist || []).map(h => h.d);   // 投げた順の1投ごとの記録（3投＝1ターン）
  const goal = +DB.settings.goals.kikTarget || 0;
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: 'kik', total: G.total, per, target: goal, reached: goal > 0 && G.total <= goal,
    done: G.idx >= KIK_NUMS.length, awards: detectAwards(thrown, 'kik'), darts: thrown,
    ...(G.steel ? { steel: 1 } : {}),
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}
function kikQuit() {
  if (!G) return;
  if (!G.total || confirm('途中でやめますか？（ここまでの投数で記録します）')) {
    if (G.total) kikFinish(); else { G = null; render(); }
  }
}
/* 集計: その日の投数（完走分）と通算平均 */
function kikStats(ds, base) {
  const all = (base || softGames()).filter(g => g.type === 'kik' && g.done);
  const today = ds ? all.filter(g => g.date === ds) : [];
  const avgOf = a => a.length ? a.reduce((s, g) => s + g.total, 0) / a.length : null;
  // ナンバー別の平均投数（通算 / 今日）
  const perAvg = {}, perAvgToday = {};
  KIK_NUMS.forEach(n => {
    const v = all.map(g => g.per && g.per[n]).filter(x => x != null);
    const t = today.map(g => g.per && g.per[n]).filter(x => x != null);
    perAvg[n] = v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
    perAvgToday[n] = t.length ? t.reduce((s, x) => s + x, 0) / t.length : null;
  });
  const bestG = recordGame(all, (g, b2) => g.total < b2.total);
  return {
    perAvg, perAvgToday,
    todayN: today.length,
    todayBest: today.length ? Math.min(...today.map(g => g.total)) : null,
    todayLast: today.length ? today[today.length - 1].total : null,
    todayAvg: avgOf(today),
    allN: all.length, allAvg: avgOf(all),
    allBest: bestG ? bestG.total : null, allBestDate: bestG ? bestG.date : null,
  };
}
let KIK_FLASH = null;
function renderKik(v, ds) {
  const i = G.idx, n = KIK_NUMS[i];
  const isBull = n === 25;
  const fl = (seg, mult) => (KIK_FLASH && KIK_FLASH.seg === seg && KIK_FLASH.mult === mult) ? ' flash' : '';
  const goal = +DB.settings.goals.kikTarget || 0;
  const rows = KIK_NUMS.map((num, k) => `<div class="kikrow ${k === i ? 'cur' : ''} ${G.marks[k] >= KIK_GOAL_MARKS ? 'done' : ''}">
      <span class="nu">${kikLabel(num)}</span>
      <span class="mk">${G.marks[k]} / ${KIK_GOAL_MARKS}</span>
      <span class="dt">${G.darts[k]}投</span>
    </div>`).join('');
  const pad = isBull
    ? `<div class="padgrid cri" style="grid-template-columns:1fr 1fr">
         <button class="bullbtn${fl(25, 1)}" onclick="kikHit(25,1)">BULL<br>1マーク</button>
         <button class="bullbtn${fl(25, 2)}" onclick="kikHit(25,2)">D-BULL<br>2マーク</button>
       </div>`
    : `<div class="padgrid cri">
         <button class="${fl(n, 1)}" onclick="kikHit(${n},1)">S${n}<br>1</button>
         <button class="${fl(n, 2)}" onclick="kikHit(${n},2)">D${n}<br>2</button>
         <button class="${fl(n, 3)}" onclick="kikHit(${n},3)">T${n}<br>3</button>
       </div>`;
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}菊池山口練習法　<span class="sub">${i + 1}/${KIK_NUMS.length}・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">${bounceInfoHTML()}<button class="btn small danger" onclick="kikQuit()">終了</button></span>
  </div>
  <div class="split">
    <div>
      <div class="card center">
        <div class="sub">狙うナンバー</div>
        <div class="bigscore" style="font-size:46px">${kikLabel(n)}</div>
        <div class="kikcount"><b>${G.marks[i]}</b><span>/ ${KIK_GOAL_MARKS} マーク</span></div>
        <div class="kikpips">${Array.from({ length: KIK_GOAL_MARKS }, (_, k) => `<i class="${k < G.marks[i] ? 'on' : ''}"></i>`).join('')}</div>
        <div class="sub">あと ${KIK_GOAL_MARKS - G.marks[i]} マーク　/　このナンバー ${G.darts[i]}投</div>
        ${(() => {
          const cur = G.hist.filter(h => h.idx === i);
          if (!cur.length) return '<div class="sub center" style="margin-top:8px">投げた結果をタップしてください</div>';
          const last6 = cur.slice(-6);
          return `<div class="dartchips kikchips">${last6.map((h, k) => {
            const lab = kikDartLabel(h.d, n);
            return `<span class="${k === last6.length - 1 ? 'last' : ''} ${lab === 'MISS' ? 'miss' : ''}">${lab}</span>`;
          }).join('')}</div>`;
        })()}
        <div class="statgrid" style="margin-top:8px">
          <div><div class="v">${G.total}</div><div class="l">総投数</div></div>
          <div><div class="v">${KIK_NUMS.length - i}</div><div class="l">残りナンバー</div></div>
          <div><div class="v" style="color:var(--yel)">${goal || '—'}</div><div class="l">目標投数</div></div>
        </div>
      </div>
      <div class="card padwrap">
        ${pad}
        <div class="brow" style="grid-template-columns:1fr 1fr 1fr">
          ${bncBtnHTML()}
          <button class="${fl(0, 0)}" onclick="kikHit(0,0)">MISS</button>
          <button class="undo" onclick="kikUndo()">⌫ 戻す</button>
        </div>
      </div>
    </div>
    <div>
      <div class="card">
        <h3>進行状況</h3>
        ${rows}
      </div>
    </div>
  </div>`;
  KIK_FLASH = null;   // 描画後にクリア（MISSなど後半の要素にも反映させるため）
}
function renderKikResult(v, g) {
  const st = kikStats(g.date, pool(g));
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>菊池山口練習法</h3>
    <div class="bigscore" style="color:${g.target > 0 ? (g.reached ? 'var(--green)' : 'var(--tx)') : 'var(--tx)'}">${g.total}<span style="font-size:20px">投</span></div>
    <div class="sub">${g.done ? '全ナンバー10マーク達成' : '途中終了'}${g.target > 0 ? `　/　目標 ${g.target}投 ${g.reached ? '✓ 達成' : `（+${g.total - g.target}投）`}` : ''}</div>
    ${st.allBest != null ? `<div class="sub" style="margin-top:6px">自己ベスト ${st.allBest}投${g.done && g.total === st.allBest ? ' 🎉更新!' : ''}　/　通算平均 ${st.allAvg.toFixed(1)}投</div>` : ''}
  </div>
  <div class="card">
    <h3>ナンバー別の投数</h3>
    ${KIK_NUMS.map(n => `<div class="tgt-row"><span class="tl">${kikLabel(n)}</span><span class="tc">${g.per[n] != null ? g.per[n] + '投' : '—'}</span></div>`).join('')}
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startKik()">もう1回</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

/* ================= 連続ブルチャレンジ =================
   ブル（アウター/インナーどちらでも）に連続で入った本数を数える。外したら終了。 */
function startBul() {
  G = { type: 'bul', steel: STEEL ? 1 : 0, count: 0, ib: 0, darts: [], fin: null };
  PAGE = 'play';
  render();
}
let BUL_FLASH = null;
function bulHit(mult) {   // 1=BULL, 2=D-BULL, 0=外し（終了）
  if (!G || G.type !== 'bul' || G.fin) return;
  BUL_FLASH = mult;
  if (mult === 0) { G.darts.push({ hit: false }); bulFinish(); return; }
  G.darts.push({ hit: true, ib: mult === 2 });
  G.count++; if (mult === 2) G.ib++;
  render();
}
function bulUndo() {
  if (!G || G.type !== 'bul' || G.fin || !G.darts.length) return;
  const d = G.darts.pop();
  if (d.hit) { G.count--; if (d.ib) G.ib--; }
  render();
}
function bulFinish() {
  // 連続3本ごとにハットトリック（3本ともインブルならBLACKも）としてカウンターに記録
  const hits = G.darts.filter(d => d.hit);
  const awards = {};
  for (let i = 0; i + 3 <= hits.length; i += 3) {
    awards.hat = (awards.hat || 0) + 1;
    if (hits[i].ib && hits[i + 1].ib && hits[i + 2].ib) awards.black = (awards.black || 0) + 1;
  }
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: 'bul', total: G.count, ibull: G.ib, sbull: G.count - G.ib, dartCount: G.darts.length,
    awards, darts: [], ...(G.steel ? { steel: 1 } : {}),
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}
function bulStats(ds, base) {
  const all = (base || softGames()).filter(g => g.type === 'bul');
  const today = ds ? all.filter(g => g.date === ds) : [];
  const avg = a => a.length ? a.reduce((s, g) => s + g.total, 0) / a.length : null;
  const bestG = recordGame(all, (g, b2) => g.total > b2.total);
  return {
    allN: all.length, best: bestG ? bestG.total : null, bestDate: bestG ? bestG.date : null, avg: avg(all),
    todayN: today.length, todayBest: today.length ? Math.max(...today.map(g => g.total)) : null, todayAvg: avg(today),
  };
}
function renderBul(v, ds) {
  const st = bulStats(ds);
  const fl = m => BUL_FLASH === m ? ' flash' : '';
  const recent = G.darts.slice(-14);
  BUL_FLASH = null;
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}連続ブルチャレンジ　<span class="sub">${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">${bounceInfoHTML()}<button class="btn small danger" onclick="bulFinish()">終了</button></span>
  </div>
  <div class="split">
    <div>
      <div class="card center">
        <div class="sub">連続ブル</div>
        <div class="bulcount"><b>${G.count}</b><span>本</span></div>
        ${st.best != null ? `<div class="sub">自己ベスト ${st.best}本${G.count > st.best ? '　🎉更新中!' : ''}</div>` : ''}
        <div class="bulpips">${recent.map(d => `<i class="${d.hit ? (d.ib ? 'ib' : 'on') : 'ng'}"></i>`).join('')}</div>
        <div class="sub">D-BULL ${G.ib}本　/　S-BULL ${G.count - G.ib}本　/　投数 ${G.darts.length}</div>
        <div class="sub" style="margin-top:4px">ハットトリック ${Math.floor(G.count / 3)}${G.count >= 3 ? '（3本連続ごとにカウンターへ記録）' : ''}</div>
      </div>
      <div class="card padwrap">
        <div class="padgrid cri" style="grid-template-columns:1fr 1fr">
          <button class="bullbtn${fl(1)}" onclick="bulHit(1)">S-BULL<br>アウター</button>
          <button class="bullbtn${fl(2)}" onclick="bulHit(2)">D-BULL<br>インナー</button>
        </div>
        <div class="brow" style="grid-template-columns:1fr 2fr 1fr">
          ${bncBtnHTML()}
          <button class="${fl(0)}" onclick="bulHit(0)">✗ 外した（終了）</button>
          <button class="undo" onclick="bulUndo()">⌫ 戻す</button>
        </div>
      </div>
    </div>
    <div>
      <div class="card">
        <h3>記録</h3>
        <div class="statgrid">
          <div><div class="v" style="color:var(--yel)">${st.best != null ? st.best : '—'}</div><div class="l">自己ベスト</div></div>
          <div><div class="v">${st.avg != null ? st.avg.toFixed(1) : '—'}</div><div class="l">通算平均</div></div>
          <div><div class="v">${st.allN}</div><div class="l">回数</div></div>
        </div>
        <div class="sub center" style="margin-top:6px">${st.todayN ? `今日: 最高 ${st.todayBest}本 / 平均 ${st.todayAvg.toFixed(1)}本（${st.todayN}回）` : '今日はまだ記録がありません'}</div>
      </div>
    </div>
  </div>`;
}
function renderBulResult(v, g) {
  const st = bulStats(g.date, pool(g));
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>連続ブルチャレンジ</h3>
    <div class="bigscore">${g.total}<span style="font-size:20px">本</span></div>
    <div class="statgrid" style="margin-top:12px">
      <div><div class="v" style="color:var(--red)">${g.ibull}</div><div class="l">インブル<br>（D-BULL）</div></div>
      <div><div class="v" style="color:var(--green)">${g.sbull != null ? g.sbull : g.total - g.ibull}</div><div class="l">シングルブル<br>（S-BULL）</div></div>
      <div><div class="v">${g.dartCount}</div><div class="l">投数</div></div>
    </div>
    ${(g.awards && (g.awards.hat || g.awards.black)) ? `<div class="sub" style="margin-top:8px">🏆 ハットトリック ${g.awards.hat || 0}${g.awards.black ? ` / BLACK ${g.awards.black}` : ''} をカウンターに記録しました</div>` : ''}
    ${st.best != null ? `<div class="sub" style="margin-top:8px">自己ベスト ${st.best}本${g.total === st.best ? ' 🎉更新!' : ''}　/　通算平均 ${st.avg.toFixed(1)}本</div>` : ''}
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startBul()">もう1回</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

/* ================= ランダムクリケチャレンジ =================
   毎ラウンド、クリケナンバーとブルから3つの狙いをランダム表示（降順・3つ同じは不可、
   ブル始まりは後半2投を同じ数字に寄せる）。8ラウンドでMPRとミス傾向を集計。 */
const RC_ORDER = [25, 20, 19, 18, 17, 16, 15];   // 表示順の優先度（25=BULL）
function rcRank(v) { return RC_ORDER.indexOf(v); }
function rcPick(pool) { return pool[Math.floor(Math.random() * pool.length)]; }
function rcKey(a) { return a.join('-'); }        // 並びの識別子（同一ゲーム内の重複判定用）
function rcCombos(pool) {                        // pool から作れる並びを全列挙（3つとも同じは除く）
  const p = pool.slice().sort((x, y) => rcRank(x) - rcRank(y)), out = [];
  for (let i = 0; i < p.length; i++)
    for (let j = i; j < p.length; j++)
      for (let k = j; k < p.length; k++)
        if (!(i === j && j === k)) out.push([p[i], p[j], p[k]]);
  return out;
}
function rcRound(prev, used) {
  // 直前のラウンドで出た数字は続けて出さない（prev は前ラウンドの3つ）
  const ex = prev || [];
  const seen = used || [];                       // 同じゲームで既に出した並びは再出題しない
  let pool = RC_ORDER.filter(x => !ex.includes(x));
  if (pool.length < 2) pool = RC_ORDER.slice();
  for (let i = 0; i < 300; i++) {
    const a = [rcPick(pool), rcPick(pool), rcPick(pool)].sort((x, y) => rcRank(x) - rcRank(y));
    if (a[0] === a[2]) continue;                                             // 3つとも同じは出さない
    if (a[0] === 25 && a[1] !== a[2] && Math.random() < 0.7) a[2] = a[1];    // ブル始まりは後半を揃える
    if (a[0] === a[2]) continue;
    if (seen.includes(rcKey(a))) continue;                                   // 既出の並びは避ける
    return a;
  }
  // 引き当てられなかったときは未使用の並びから選ぶ（それも尽きたら直前除外を外す）
  const rest = rcCombos(pool).filter(a => !seen.includes(rcKey(a)));
  if (rest.length) return rcPick(rest);
  const all = rcCombos(RC_ORDER).filter(a => !seen.includes(rcKey(a)));
  return all.length ? rcPick(all) : rcCombos(pool)[0];
}
function rcLabel(t) { return t === 25 ? 'BULL' : 'T' + t; }
function startRck() {
  const first = rcRound();
  G = { type: 'rck', steel: STEEL ? 1 : 0, round: 1, targets: first, used: [rcKey(first)], res: [null, null, null], sel: 0, hist: [], marks: 0, fin: null };
  PAGE = 'play';
  render();
}
let RCK_FLASH = null;
function rckSel(i) { if (G && G.type === 'rck' && !G.fin) { G.sel = i; render(); } }
function rckSet(mult) {   // 選択中の投に結果を入れる（0=ミス, 1/2/3=マーク数）
  if (!G || G.type !== 'rck' || G.fin) return;
  RCK_FLASH = mult;
  G.res[G.sel] = mult;
  const next = G.res.findIndex(x => x == null);
  if (next >= 0) G.sel = next;
  render();
}
function rckUndo() {
  if (!G || G.type !== 'rck' || G.fin) return;
  const filled = G.res.map((x, i) => x == null ? -1 : i).filter(i => i >= 0);
  if (filled.length) {                        // 直近に入れた投を取り消す
    const i = filled[filled.length - 1];
    G.res[i] = null; G.sel = i;
  } else if (G.hist.length >= 3) {            // 前のラウンドへ戻る
    const back = G.hist.splice(-3, 3);
    const drop = G.used.lastIndexOf(rcKey(G.targets));   // 破棄するラウンドの並びは既出から外す
    if (drop >= 0) G.used.splice(drop, 1);
    G.marks -= back.reduce((s, h) => s + h.mult, 0);
    G.round = back[0].r;
    G.targets = back[0].tg.slice();
    G.res = back.map(h => h.mult);
    G.sel = 2;
  }
  render();
}
function rckConfirm() {     // 3投分そろってからラウンド確定
  if (!G || G.type !== 'rck' || G.fin || G.res.some(x => x == null)) return;
  G.res.forEach((m, i) => G.hist.push({ r: G.round, t: G.targets[i], mult: m, tg: G.targets.slice() }));
  G.marks += G.res.reduce((s, m) => s + m, 0);
  if (G.round >= 8) { rckFinish(); return; }
  G.round++; G.targets = rcRound(G.targets, G.used); G.used.push(rcKey(G.targets));
  G.res = [null, null, null]; G.sel = 0;
  render();
}
function rckPer(hist) {          // ナンバー別の集計
  const per = {};
  hist.forEach(h => {
    const m = per[h.t] = per[h.t] || { t: h.t, att: 0, miss: 0, marks: 0, tri: 0 };
    m.att++; m.marks += h.mult;
    if (h.mult === 0) m.miss++;
    if (h.t === 25 ? h.mult === 2 : h.mult === 3) m.tri++;
  });
  return Object.values(per).map(m => ({ ...m, missRate: m.att ? m.miss / m.att * 100 : 0, triRate: m.att ? m.tri / m.att * 100 : 0 }));
}
function rckLogRows(hist, limit) {   // ラウンド履歴（新しい順）
  const rounds = {};
  hist.forEach(h => { (rounds[h.r] = rounds[h.r] || []).push(h); });
  const keys = Object.keys(rounds).map(Number).sort((a, b) => b - a).slice(0, limit || 99);
  if (!keys.length) return '<div class="sub center">確定したラウンドがここに表示されます</div>';
  return keys.map(r => {
    const a = rounds[r], mk = a.reduce((s, h) => s + h.mult, 0);
    return `<div class="rckrow">
      <span class="rr">R${r}</span>
      <span class="tg">${a.map(h => `<i class="${h.mult ? 'hit' : 'miss'}">${rcLabel(h.t)}<b>${h.mult}</b></i>`).join('')}</span>
      <span class="mk">${mk}mk</span>
    </div>`;
  }).join('');
}
function rckFinish() {
  const per = {};
  rckPer(G.hist).forEach(m => { per[m.t] = { att: m.att, miss: m.miss, marks: m.marks, tri: m.tri }; });
  const game = {
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    type: 'rck', total: G.marks, mpr: +(G.marks / 8).toFixed(2), rounds: 8, dartCount: G.hist.length,
    per, awards: {}, darts: [], ...(G.steel ? { steel: 1 } : {}),
  };
  pushGame(game);
  saveDB();
  G.fin = game;
  render();
}
function rckStats(ds, base) {
  const all = (base || softGames()).filter(g => g.type === 'rck');
  const today = ds ? all.filter(g => g.date === ds) : [];
  const avg = a => a.length ? a.reduce((s, g) => s + g.mpr, 0) / a.length : null;
  const per = {};
  all.forEach(g => {
    for (const k in (g.per || {})) {
      const m = per[k] = per[k] || { t: +k, att: 0, miss: 0, tri: 0 };
      m.att += g.per[k].att; m.miss += g.per[k].miss; m.tri += g.per[k].tri || 0;
    }
  });
  const list = Object.values(per).map(m => ({ ...m, missRate: m.att ? m.miss / m.att * 100 : 0, triRate: m.att ? m.tri / m.att * 100 : 0 }))
    .sort((a, b) => b.missRate - a.missRate || b.att - a.att);
  const bestG = recordGame(all, (g, b2) => g.mpr > b2.mpr);
  return {
    allN: all.length, best: bestG ? bestG.mpr : null, bestDate: bestG ? bestG.date : null, avg: avg(all),
    todayN: today.length, todayBest: today.length ? Math.max(...today.map(g => g.mpr)) : null, todayAvg: avg(today),
    miss: list,
  };
}
function renderRck(v, ds) {
  const fl = m => RCK_FLASH === m ? ' flash' : '';
  RCK_FLASH = null;
  const t = G.targets[G.sel];
  const isB = t === 25;
  const filled = G.res.filter(x => x != null).length;
  const chips = G.targets.map((x, i) => {
    const m = G.res[i];
    const cls = [i === G.sel ? 'cur' : '', m == null ? '' : (m ? 'hit' : 'miss')].filter(Boolean).join(' ');
    return `<button class="${cls}" onclick="rckSel(${i})">
      <span class="no">${i + 1}投目</span>
      <span class="tg">${rcLabel(x)}</span>
      <span class="mk">${m == null ? '—' : (m ? m + 'mk' : 'ミス')}</span>
    </button>`;
  }).join('');
  const pad = isB
    ? `<div class="padgrid cri" style="grid-template-columns:1fr 1fr">
         <button class="bullbtn${fl(1)}" onclick="rckSet(1)">S-BULL<br>1マーク</button>
         <button class="bullbtn${fl(2)}" onclick="rckSet(2)">D-BULL<br>2マーク</button>
       </div>`
    : `<div class="padgrid cri">
         <button class="${fl(1)}" onclick="rckSet(1)">S${t}<br>1</button>
         <button class="${fl(2)}" onclick="rckSet(2)">D${t}<br>2</button>
         <button class="${fl(3)}" onclick="rckSet(3)">T${t}<br>3</button>
       </div>`;
  const mpr = G.hist.length ? G.marks / (G.hist.length / 3) : 0;
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}ランダムクリケ　<span class="sub">R${G.round}/8・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">${bounceInfoHTML()}<button class="btn small danger" onclick="quitGame()">キャンセル</button></span>
  </div>
  <div class="split">
    <div>
      <div class="card">
        <div class="sub center">このラウンドの狙い（3投投げてから入力）</div>
        <div class="rctargets">${chips}</div>
        <div class="statgrid" style="margin-top:6px">
          <div><div class="v">${G.marks}</div><div class="l">マーク</div></div>
          <div><div class="v" style="color:var(--yel)">${mpr.toFixed(2)}</div><div class="l">MPR</div></div>
          <div><div class="v">${filled}/3</div><div class="l">入力済み</div></div>
        </div>
        <div class="arr-narrow"><div class="rcklog nr">${rckLogRows(G.hist, 3)}</div></div>
      </div>
      <div class="card padwrap">
        <div class="sub center" style="margin-bottom:6px">${G.sel + 1}投目：<b style="color:var(--yel)">${rcLabel(t)}</b> の結果を入力</div>
        ${pad}
        <div class="brow" style="grid-template-columns:1fr 2fr 1fr">
          ${bncBtnHTML()}
          <button class="${fl(0)}" onclick="rckSet(0)">✗ ミス</button>
          <button class="undo" onclick="rckUndo()">⌫ 戻す</button>
        </div>
        <button class="btn ${filled === 3 ? 'primary' : ''} big confirmbtn" style="margin-top:8px" ${filled === 3 ? '' : 'disabled'} onclick="rckConfirm()">${G.round >= 8 ? '✔ 終了して記録' : '✔ ラウンド確定'}</button>
      </div>
    </div>
    <div>
      <div class="card arr-wide">
        <h3>ラウンド履歴</h3>
        <div class="rcklog">${rckLogRows(G.hist)}</div>
      </div>
      <div class="card arr-wide">
        <h3>ナンバー別（今回）</h3>
        ${rckPer(G.hist).sort((a, b) => rcRank(a.t) - rcRank(b.t)).map(m => `<div class="tgt-row">
          <span class="tl">${rcLabel(m.t)}<span class="sub">（${m.att}投）</span></span>
          <span class="tv">${m.marks}mk</span>
          <span class="tc" style="color:${m.miss ? '#ff9d96' : 'var(--green)'}">ミス${m.miss}</span>
        </div>`).join('') || '<div class="sub">まだ投げていません</div>'}
      </div>
    </div>
  </div>`;
}
function renderRckResult(v, g) {
  const st = rckStats(g.date, pool(g));
  const per = Object.keys(g.per || {}).map(k => ({ t: +k, ...g.per[k] }))
    .map(m => ({ ...m, missRate: m.att ? m.miss / m.att * 100 : 0 }))
    .sort((a, b) => b.missRate - a.missRate || b.miss - a.miss);
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>ランダムクリケチャレンジ</h3>
    <div class="bigscore">${g.mpr}<span style="font-size:18px"> MPR</span></div>
    <div class="sub">${g.total}マーク / ${g.dartCount}投（8ラウンド）</div>
    ${st.best != null ? `<div class="sub" style="margin-top:8px">自己ベスト MPR ${st.best}${g.mpr === st.best ? ' 🎉更新!' : ''}　/　通算平均 ${st.avg.toFixed(2)}</div>` : ''}
  </div>
  <div class="card">
    <h3>ミスが多いナンバー</h3>
    ${per.map((m, i) => `<div class="tgt-row">
      <span class="tl">${i === 0 && m.miss ? '💧 ' : ''}${rcLabel(m.t)}<span class="sub">（${m.att}投）</span></span>
      <span class="tv" style="color:${m.miss ? '#ff9d96' : 'var(--green)'}">ミス ${m.miss}</span>
      <span class="tc">${m.missRate.toFixed(0)}%</span>
    </div>`).join('')}
    <div class="sub" style="margin-top:6px">ミス率の高い順。トリプル ${per.reduce((s, m) => s + (m.tri || 0), 0)}本</div>
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startRck()">もう1ゲーム</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

// クリケットCUのラウンド別ターゲット（R1〜R6: 20→15、R7: ブル、R8: 全対象）
const CRI_TGT = [20, 19, 18, 17, 16, 15, 25, 0];
const CRI_TGT_LABEL = ['20', '19', '18', '17', '16', '15', 'BULL', 'ALL'];

function renderPlaySelect(v, ds) {
  const ctr = countersOn(ds);
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  const hide = DB.settings.hide || {};
  const ftAll = ftbOn() ? ftbAllHTML(ds) : '';
  const ftBull = STEEL ? '' : ftBullCardHTML(ds, 'colstart');   // 広い画面では右カラムの先頭（スティール選択中は出さない）
  const simple = scOn();
  const simpleT = scTripleOn();
  const headHTML = `
  <h2 style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
    <span>${fmtDate(ds)} のプレイ${DB.settings.dateOverride ? ' <span class="badge part">手動日付</span>' : ''}</span>
    <span style="display:flex;align-items:center;gap:6px;flex-shrink:1;min-width:0;flex-wrap:wrap;justify-content:flex-end">
      <button class="amsw amsw-head${simple ? ' on' : ''}" onclick="setSimpleCount(${!simple})"><i></i>簡易カウント</button>
      <button class="amsw amsw-head${simpleT ? ' on' : ''}" onclick="setSimpleTriple(${!simpleT})"><i></i>簡易TRIPLE</button>
      ${(simple || simpleT) ? '' : `<button class="amsw amsw-head${ftbOn() ? ' on' : ''}" onclick="setFtBoardTap(${!ftbOn()})"><i></i>ボード入力β</button>
      ${steelView() ? '' : `<button class="amsw amsw-head${hbView() ? ' on' : ''}" onclick="setCtrMode('${hbView() ? 'award' : 'hard'}')"><i></i>ハード盤</button>`}`}
      <button class="btn small" style="margin:0" onclick="openDateChange()">📅 日付変更</button>
    </span>
  </h2>`;
  // 簡易カウントモード: 画面をたたんで大きなボタンだけを出す
  if (simple) { v.innerHTML = headHTML + simpleCountHTML(ds); return; }
  // 簡易TRIPLEカウントモード: TRIPLE / NO TRIPLE の大ボタン（BEDは折り畳み）
  if (simpleT) { v.innerHTML = headHTML + simpleTripleHTML(ds); return; }
  v.innerHTML = headHTML + `
  <div class="card${STEEL ? ' steelcard' : ''}">
    <div class="steelsw">
      <button class="${STEEL ? '' : 'on'}" onclick="setSteel(false)">🟢 ソフト</button>
      <button class="${STEEL ? 'on' : ''}" onclick="setSteel(true)">🔩 スティール</button>
    </div>
    <div class="sub center" style="margin-bottom:12px">${STEEL
      ? 'ここから始めるゲームは<b style="color:var(--steel)">スティールの記録</b>になります。集計はソフトと分けて保存されます。'
      : 'アプリを開き直すと必ずソフトに戻ります。'}</div>
    ${dartSelectHTML()}
    ${(() => {
      const bs = DB.bullSuspend && DB.bullSuspend.date === ds && (DB.bullSuspend.darts || []).length ? '（中断あり）' : '';
      const cs = DB.crkSuspend && DB.crkSuspend.date === ds && (DB.crkSuspend.darts || []).length ? '（中断あり）' : '';
      const defs = {
        up: ['amber', '🔥 アップラウンド', `投げ始めのアップ用。スコアは入れず、残りラウンドを数えるだけ（既定 ${upRounds()}R）。`, "startGame('up')"],
        cu: ['primary', 'カウントアップ', `8ラウンド×3投。ブルは${DB.settings.bullMode === 'fat' ? 'ファットブル（50点）' : 'セパレート（25/50点）'}。`, "startGame('cu')"],
        cri: ['green', 'クリケットカウントアップ', 'R1〜R6は20→15、R7はブル、R8は15〜20とブルすべてが対象。', "startGame('cri')"],
        cnu: ['teal', 'クリケナンバーCU', '選んだナンバーのトリプルを狙い、実点数を8ラウンド累計。ナンバー別の得意/不得意も表示。', "startGame('cnu')"],
        arr: ['amber', 'アレンジ練習', '8ラウンド。1ラウンドは0にするまで（入力は3投1セット）。上がり率は3投以内で上がれた分だけ数えます。', "startGame('arr')"],
        bull: ['blue', 'ブルチャレンジ' + bs, '3投1ラウンド。ダブルブル+2 / シングルブル+1 / その他−1 で目標点。新規/再開を選べます。', "startGame('bull')"],
        crk: ['purple', 'クリケチャレンジ' + cs, '3投1ラウンド。指定ナンバーの T+3/D+2/S+1/その他−2 で目標点。開始時にナンバーと目標点数を選べます。', "startGame('crk')"],
        kik: ['pink', '菊池山口練習法', '20→15→BULLの順に各10マーク。ナンバー別と全体の投数を記録。', "startGame('kik')"],
        bul: ['rose', '連続ブルチャレンジ', 'ブルに連続で入った本数を記録。外したら終了（インナー・アウターどちらもブル）。', "startGame('bul')"],
        rck: ['indigo', 'ランダムクリケチャレンジ', '毎ラウンド3つの狙いをランダム表示して8ラウンド。MPRとミス傾向を集計。', "startGame('rck')"],
        robot: ['robot', '🤖 ROBOT対戦', 'レーティングで強さを設定したCPUと 01 / クリケット / メドレー で対戦。', 'openRobot()'],
      };
      const shown = GAME_LIST.filter(x => !hide[x.k]);
      if (!shown.length) return '<div class="sub center">すべてのゲームが非表示です。設定 › ゲームの表示/非表示 で表示できます。</div>';
      return shown.map((x, i) => {
        const [color, label, desc, act] = defs[x.k];
        const last = i === shown.length - 1;
        return `<button class="btn ${color} big"${last ? ' style="margin-bottom:0"' : ''} onclick="${act}">${label}</button>
          <div class="sub" style="margin-bottom:${last ? '0' : '14px'}">${desc}</div>`;
      }).join('');
    })()}
  </div>
  ${ftBull}
  ${ftbOn() ? ftbCardHTML(ds, ftBull ? '' : 'colstart') : ''}
  ${freeThrowCardHTML(ds, ftbOn() || ftBull ? '' : 'colstart')}
  <div class="card ftctr">
    ${counterHeadHTML(counterNoteText(), true)}
    ${counterListHTML(ds, ctr)}
  </div>
  ${ftAll ? `<div class="card"><h3>今日のボード入力：全ダーツの位置（ベータ）</h3>${ftAll}</div>` : ''}
  <div class="card">
    <h3>今日のメモ</h3>
    <textarea class="memo" placeholder="調子・気づき・練習内容など" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
  </div>
  ${setCardHTML()}${ftbOn() && FTB_FULL ? ftbFullHTML(ds) : ''}`;
}

function renderPlay() {
  const v = $('#view');
  const ds0 = todayStr();
  if (!G) { renderPlaySelect(v, ds0); return; }
  if (G.fin) { renderResult(v); return; }
  if (G.type === 'up') { renderUp(v, ds0); return; }
  if (G.type === 'bull') { renderBull(v, ds0); return; }
  if (G.type === 'crk') { renderCrk(v, ds0); return; }
  if (G.type === 'cnu') { renderCnu(v, ds0); return; }
  if (G.type === 'arr') { renderArr(v, ds0); return; }
  if (G.type === 'kik') { renderKik(v, ds0); return; }
  if (G.type === 'bul') { renderBul(v, ds0); return; }
  if (G.type === 'rck') { renderRck(v, ds0); return; }

  const type = G.type, bullMode = DB.settings.bullMode;
  const total = G.darts.reduce((s, d) => s + dartPoint(d, type, bullMode), 0);
  G.confirmed = G.confirmed || 0;
  const rIdx = Math.floor(G.confirmed / 3);
  const inRound = G.darts.slice(G.confirmed);

  // 確定したラウンドまでのリアルタイムスタッツ（保存後の結果画面と同じ基準で計算する）
  const cDarts = G.darts.slice(0, G.confirmed);
  const cRounds = Math.floor(G.confirmed / 3);
  const cTotal = cDarts.reduce((s, d) => s + dartPoint(d, type, bullMode), 0);
  const cMarks = type === 'cri' ? cDarts.reduce((s, d) => s + criMark(d), 0) : 0;
  const cBulls = cDarts.filter(d => d.seg === 25).length;
  const avgR = cRounds ? cTotal / cRounds : null;
  const avgD = cRounds ? cTotal / (cRounds * 3) : null;        // 1投平均（PPD）
  const cT20 = cDarts.filter(d => d.seg === 20 && d.mult === 3).length;
  const steelCU = type === 'cu' && !!G.steel;                  // スティールのカウントアップは T20 狙い
  const nv = (x, dec, unit) => x == null ? '—' : x.toFixed(dec) + (unit || '');
  const liveStats = type === 'cri'
    ? [['MPR', nv(cRounds ? cMarks / cRounds : null, 2), 'var(--yel)'],
       ['マーク', cRounds ? cMarks : '—', ''],
       ['1R平均点', nv(avgR, 1), '']]
    : steelCU
      ? [['1R平均スタッツ', nv(avgR, 2), 'var(--yel)'],
         ['1投平均', nv(avgD, 2), ''],
         ['20T率', nv(cRounds ? cT20 / (cRounds * 3) * 100 : null, 1, '%'), 'var(--steel)'],
         ['予測（8R換算）', avgR == null ? '—' : Math.round(avgR * 8), 'var(--green)']]
      : [['1R平均スタッツ', nv(avgR, 2), 'var(--yel)'],
         ['ブル率', nv(cRounds ? cBulls / (cRounds * 3) * 100 : null, 1, '%'), ''],
         ['予測（8R換算）', avgR == null ? '—' : Math.round(avgR * 8), 'var(--green)']];
  const liveStatHTML = `
        <div class="statgrid livestat${liveStats.length === 4 ? ' four' : ''}">
          ${liveStats.map(([l, x, c]) => `<div><div class="v"${c ? ` style="color:${c}"` : ''}>${x}</div><div class="l">${l}</div></div>`).join('')}
        </div>
        <div class="sub center livenote">${cRounds ? `R1〜R${cRounds} の確定分` : 'ラウンドを確定すると表示されます'}</div>`;

  const chips = [0, 1, 2].map(i =>
    inRound[i] ? `<span>${type === 'cri' ? criDartLabel(inRound[i]) : dartLabelA(inRound[i])}</span>` : '<span class="empty">・</span>').join('');

  const roundCells = [];
  for (let r = 0; r < 8; r++) {
    const rd = G.darts.slice(r * 3, r * 3 + 3);
    const pts = rd.length ? rd.reduce((s, d) => s + dartPoint(d, type, bullMode), 0) : '–';
    roundCells.push(`<div class="${r === rIdx ? 'cur' : ''}">${type === 'cri' ? CRI_TGT_LABEL[r] : 'R' + (r + 1)}<br>${pts}</div>`);
  }

  // 直前に入力したボタンに flash クラスを付けてふちを光らせる
  const fl = (seg, mult) => (FLASH && FLASH.seg === seg && (mult === undefined || FLASH.mult === mult)) ? ' flash' : '';
  const mrowHTML = `<div class="mrow">
      <button class="${M === 1 ? 'on' : ''}" onclick="setM(1)">SINGLE</button>
      <button class="${M === 2 ? 'on' : ''}" onclick="setM(2)">DOUBLE</button>
      <button class="${M === 3 ? 'on' : ''}" onclick="setM(3)">TRIPLE</button>
    </div>`;
  const BT = (type === 'cu' || type === 'cri') && !!DB.settings.boardTap;   // ボード入力（ベータ）: カウントアップ・クリケットCU
  const AM = type === 'cu' && !!DB.settings.analysisMode && !BT;
  let pad;
  if (type === 'cu') {
    // スティールは T20 狙いが基本なので、20 の3種類を1タップで入れられる行を最上段に置く
    const t20row = G.steel ? `<div class="padgrid t20row">
         <button class="t20${fl(20, 3)}" onclick="hit(20,3)">T20<i>60</i></button>
         <button class="t20${fl(20, 1)}" onclick="hit(20,1)">S20<i>20</i></button>
         <button class="t20${fl(20, 2)}" onclick="hit(20,2)">D20<i>40</i></button>
       </div>` : '';
    if (BT) { pad = btPadHTML(); } else if (AM) {
      if (AP && (AP.g !== G || inRound.length >= 3)) AP = null;
      const pend = AP ? dartLabel({ seg: AP.seg, mult: AP.mult }) : '';
      const bitBtns = Array.from({ length: BIT_N }, (_, i) => `<button ${AP ? '' : 'disabled'} onclick="commitBit(${i + 1})">${i + 1}<i>ビット</i></button>`).join('')
        + `<button class="far" ${AP ? '' : 'disabled'} onclick="commitBit(0)">${BIT_N}超<i>数字のみ</i></button>`;
      pad = `<div class="ampanel num">
         <div class="amhead"><b>①</b> 入った数字を選ぶ</div>
         ${t20row.replace(/hit\((\d+),(\d)\)/g, 'pickNum($1,$2)')}${mrowHTML}
         <div class="padgrid">${Array.from({ length: 20 }, (_, i) => `<button class="${AP && AP.seg === i + 1 ? 'sel' : ''}${fl(i + 1)}" onclick="pickNum(${i + 1})">${i + 1}</button>`).join('')}</div>
       </div>
       <div class="ampanel bit${AP ? ' ready' : ''}">
         <div class="amhead"><b>②</b> ${AP ? `<span class="pend">${pend}</span> はアウターブルの淵から何ビット？<button class="amcancel" onclick="cancelPick()">取消</button>` : '数字を選ぶとビットを入力できます'}</div>
         <div class="bitgrid">${bitBtns}</div>
       </div>
       <div class="ampanel bul">
         <div class="amhead">ブル：図の当たった位置をタップ（中央=インブル）</div>
         <div class="bulrow">
           ${bullDiagramHTML()}
           <div class="bulbtns">
             <button class="bull${fl(25, 2)}" onclick="hitD()">D-BULL${bullMode === 'fat' ? '' : ' 50'}</button>
             ${bncDartBtnHTML()}
             <button class="${fl(0, 0)}" onclick="AP=null;hit(0,0,{am:1})">MISS</button>
             <button class="undo" onclick="undoDart()">⌫ 戻す</button>
           </div>
         </div>
       </div>`;
    } else pad = t20row + mrowHTML + `<div class="padgrid">${Array.from({ length: 20 }, (_, i) => `<button class="${fl(i + 1)}" onclick="hit(${i + 1})">${i + 1}</button>`).join('')}</div>
       <div class="brow b5">
         <button class="bull${fl(25, 1)}" onclick="hit(25,1)">BULL${bullMode === 'fat' ? '' : ' 25'}</button>
         <button class="bull${fl(25, 2)}" onclick="hit(25,2)">D-BULL${bullMode === 'fat' ? '' : ' 50'}</button>
         ${bncDartBtnHTML()}
         <button class="${fl(0, 0)}" onclick="hit(0,0)">MISS</button>
         <button class="undo" onclick="undoDart()">⌫ 戻す</button>
       </div>`;
  } else if (BT) {
    pad = btPadHTML();
  } else {
    const tgt = CRI_TGT[Math.min(rIdx, 7)];
    if (tgt === 25) {
      pad = `<div class="padgrid cri" style="grid-template-columns:1fr 1fr">
         <button class="bullbtn${fl(25, 1)}" onclick="hit(25,1)">BULL 25</button>
         <button class="bullbtn${fl(25, 2)}" onclick="hit(25,2)">D-BULL 50</button>
       </div>
       <div class="brow" style="grid-template-columns:1fr 1fr 1fr">
         ${bncDartBtnHTML()}
         <button class="${fl(0, 0)}" onclick="hit(0,0)">MISS 0</button>
         <button class="undo" onclick="undoDart()">⌫ 戻す</button>
       </div>`;
    } else if (tgt === 0) {
      pad = mrowHTML + `<div class="padgrid cri">${[20, 19, 18, 17, 16, 15].map(n => `<button class="${fl(n)}" onclick="hit(${n})">${n}</button>`).join('')}</div>
       <div class="brow b5">
         <button class="bull${fl(25, 1)}" onclick="hit(25,1)">BULL 25</button>
         <button class="bull${fl(25, 2)}" onclick="hit(25,2)">D-BULL 50</button>
         ${bncDartBtnHTML()}
         <button class="${fl(0, 0)}" onclick="hit(0,0)">MISS 0</button>
         <button class="undo" onclick="undoDart()">⌫ 戻す</button>
       </div>`;
    } else {
      pad = `<div class="padgrid cri">
         <button class="${fl(tgt, 1)}" onclick="hit(${tgt},1)">${tgt}</button>
         <button class="${fl(tgt, 2)}" onclick="hit(${tgt},2)">D${tgt}</button>
         <button class="${fl(tgt, 3)}" onclick="hit(${tgt},3)">T${tgt}</button>
       </div>
       <div class="brow" style="grid-template-columns:1fr 1fr 1fr">
         ${bncDartBtnHTML()}
         <button class="${fl(0, 0)}" onclick="hit(0,0)">MISS 0</button>
         <button class="undo" onclick="undoDart()">⌫ 戻す</button>
       </div>`;
    }
  }
  FLASH = null;

  // 右カラム用: 今日の確定分 + プレイ中ゲームの確定済みラウンドの自動判定分を合算して表示
  const ds = todayStr();
  const liveAwards = detectAwards(G.darts.slice(0, G.confirmed), type);
  const ctr = countersOn(ds);
  const disp = { ...ctr };
  for (const k in liveAwards) disp[k] = (disp[k] || 0) + liveAwards[k];
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';

  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}${TYPE_LABEL[type]}${modeToggleHTML()}　<span class="sub">R${rIdx + 1}/8${type === 'cri' ? '・狙い ' + CRI_TGT_LABEL[Math.min(rIdx, 7)] : ''}・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceInfoHTML()}
      <button class="btn small panelbtn" onclick="openQualNow()">★ 評価</button>
      <button class="btn small panelbtn" onclick="openGamePanel()">📋 メモ</button>
      ${type === 'cu' ? `<button class="amsw amsw-head${AM ? ' on' : ''}" onclick="setAnalysis(${!AM})"><i></i>分析モード</button>` : ''}
      ${type === 'cu' || type === 'cri' ? `<button class="amsw amsw-head${BT ? ' on' : ''}" onclick="setBoardTap(${!BT})"><i></i>ボード入力β</button>` : ''}
      <button class="btn small danger" onclick="quitGame()">キャンセル</button>
    </span>
  </div>
  <div class="split${AM ? ' am' : ''}">
    <div>
      <div class="card">
        <div class="bigscore">${total}</div>
        ${liveStatHTML}
        <div class="dartchips">${chips}</div>
        <div class="roundbar">${roundCells.join('')}</div>
      </div>
      <div class="card padwrap${AM ? ' am' : ''}${BT ? ' bt' : ''}">
        ${pad}
        <div class="confirmrow">
          <button class="btn ${(type === 'cri' || inRound.length === 3) ? 'primary' : ''} big confirmbtn" ${(type === 'cri' || inRound.length === 3) ? '' : 'disabled'} onclick="confirmRound()">${rIdx === 7 ? '✔ ゲーム終了（保存）' : '✔ ラウンド確定'}${type === 'cri' && inRound.length < 3 ? '<span class="sub" style="font-weight:400">（空きはMISS）</span>' : ''}</button>
          ${timerChip()}
        </div>
      </div>
    </div>
    <div>
      ${AM ? `<div class="amside">
        <button class="btn" onclick="openQualNow()">★ スロー品質評価</button>
        <button class="btn" onclick="openGamePanel()">🏅 カウンター・メモ</button>
        <div class="sub">分析モード中は入力を広く使うため、評価・カウンター・メモは折り畳んでいます。</div>
      </div>` : `${qualCard()}
      <div class="card ctr-compact">
        ${counterHeadHTML('自動判定分も含めた表示です（保存時に確定）。+/− は手動分の調整。')}
        ${counterListHTML(ds, disp)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>`}
    </div>
  </div>${BT && BT_FULL ? btFullHTML(rIdx) : ''}`;
}

function bullDartLabel(d) { return d.seg === 25 ? (d.mult === 2 ? 'ダブル' : 'シングル') : 'ミス'; }
function renderBull(v, ds) {
  const tgt = +DB.settings.goals.bullTarget || 0;
  const total = bullChScore(G.darts);
  const st = bullStats(G.darts);
  G.confirmed = G.confirmed || 0;
  const inRound = G.darts.slice(G.confirmed);
  const filled = inRound.length;
  const chips = [0, 1, 2].map(i => inRound[i] ? `<span>${bullDartLabel(inRound[i])}</span>` : '<span class="empty">・</span>').join('');
  const prog = tgt > 0 ? Math.max(0, Math.min(100, total / tgt * 100)) : 0;
  const fl = (seg, mult) => (FLASH && FLASH.seg === seg && FLASH.mult === mult) ? ' flash' : '';
  const pad = `
    <div class="padgrid bullpad" style="grid-template-columns:1fr 1fr 1fr">
      <button class="${fl(0, 0)}" onclick="hit(0,0)">その他<br>−1</button>
      <button class="bullbtn${fl(25, 1)}" onclick="hit(25,1)">シングルブル<br>+1</button>
      <button class="bullbtn${fl(25, 2)}" onclick="hit(25,2)">ダブルブル<br>+2</button>
    </div>
    <div class="brow">
      ${bncBtnHTML()}
      <button class="undo" onclick="undoDart()">⌫ 戻す</button>
      <button onclick="suspendBull()">⏸ 中断</button>
      <button onclick="finishGame()">■ 終了</button>
    </div>
    <button class="btn ${filled === 3 ? 'primary' : ''} big confirmbtn" style="margin-top:8px" ${filled === 3 ? '' : 'disabled'} onclick="confirmRound()">✔ ラウンド確定</button>`;
  FLASH = null;
   // 確定済みラウンドから出たアワードをその場でカウンターに反映して見せる
  const liveAwards = detectAwards(G.darts.slice(0, G.confirmed), 'bull');
  const ctr = countersOn(ds);
  for (const k in liveAwards) ctr[k] = (ctr[k] || 0) + liveAwards[k];
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}ブルチャレンジ　<span class="sub">R${Math.floor(G.confirmed / 3) + 1}・${st.n}投${tgt > 0 ? '・目標 ' + tgt + '点' : ''}・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceInfoHTML()}
      <button class="btn small panelbtn" onclick="openGamePanel()">📋 メモ</button>
      <button class="btn small danger" onclick="quitGame()">キャンセル</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="card">
        <div class="bigscore">${total}${tgt > 0 ? `<span class="sub" style="font-size:16px;font-weight:400"> / ${tgt}</span>` : ''}</div>
        ${tgt > 0 ? `<div class="gbar"><i style="width:${prog.toFixed(0)}%"></i></div>` : ''}
        ${targetRowHTML('bullTarget')}
        <div class="statgrid" style="margin-top:6px">
          <div><div class="v">${st.bulls}</div><div class="l">ブル数<br>率${st.bullRate.toFixed(1)}%</div></div>
          <div><div class="v" style="color:var(--red)">${st.dbulls}</div><div class="l">インブル数<br>率${st.ibRate.toFixed(1)}%</div></div>
          <div><div class="v">${st.n}</div><div class="l">投数<br>${st.rounds}R</div></div>
        </div>
        <div class="dartchips">${chips}</div>
      </div>
      <div class="card padwrap">${pad}</div>
    </div>
    <div>
      <div class="card">
         ${counterHeadHTML('1ラウンドでブル1本はONE BULL、2本はLOW TON、3本はハットトリック（3投ともインブルならBLACKも）を自動でカウントします。')}
        ${counterListHTML(ds, ctr)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
}

function renderBullResult(v, g) {
  const bullRate = g.dartCount ? g.bulls / g.dartCount * 100 : 0;
  const ibRate = g.dartCount ? g.dbulls / g.dartCount * 100 : 0;
  const bests = pool(g).filter(x => x.type === 'bull' && x.reached && x.target === g.target).map(x => x.dartCount);
  const best = bests.length ? Math.min(...bests) : null;
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>ブルチャレンジ</h3>
    <div class="bigscore" style="color:${g.reached ? 'var(--green)' : 'var(--tx)'}">${g.reached ? '達成！' : g.total + '点'}</div>
    <div class="sub">${g.target > 0 ? `目標 ${g.target}点 / 到達 ${g.total}点` : '目標未設定'}</div>
    <div class="statgrid" style="margin-top:12px;grid-template-columns:1fr 1fr">
      <div><div class="v">${g.rounds}</div><div class="l">ラウンド数</div></div>
      <div><div class="v">${g.dartCount}</div><div class="l">投数</div></div>
    </div>
    <div class="statgrid" style="margin-top:8px;grid-template-columns:1fr 1fr">
      <div><div class="v">${g.bulls} <span class="sub" style="font-size:13px">/ ${bullRate.toFixed(1)}%</span></div><div class="l">ブル数 / ブル率</div></div>
      <div><div class="v" style="color:var(--red)">${g.dbulls} <span class="sub" style="font-size:13px">/ ${ibRate.toFixed(1)}%</span></div><div class="l">インブル数 / インブル率</div></div>
    </div>
    ${g.reached && best != null ? `<div class="sub" style="margin-top:8px">自己ベスト（目標${g.target}点）: ${best}投${best === g.dartCount ? ' 🎉更新!' : ''}</div>` : ''}
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startGame('bull')">もう1回</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

function renderCrk(v, ds) {
  const num = G.num;
  const tgt = +DB.settings.goals.crkTarget || 0;
  const total = crkScore(G.darts, num);
  const st = crkStats(G.darts, num);
  G.confirmed = G.confirmed || 0;
  const inRound = G.darts.slice(G.confirmed);
  const filled = inRound.length;
  const chips = [0, 1, 2].map(i => inRound[i] ? `<span>${crkDartLabel(inRound[i], num)}</span>` : '<span class="empty">・</span>').join('');
  const prog = tgt > 0 ? Math.max(0, Math.min(100, total / tgt * 100)) : 0;
  const fl = (mult) => (FLASH && FLASH.seg === num && FLASH.mult === mult) ? ' flash' : '';
  const pad = `
    <div class="padgrid cri">
      <button class="${fl(1)}" onclick="hit(${num},1)">S${num}<br>+1</button>
      <button class="${fl(2)}" onclick="hit(${num},2)">D${num}<br>+2</button>
      <button class="${fl(3)}" onclick="hit(${num},3)">T${num}<br>+3</button>
    </div>
    <div class="brow b5">
      ${bncBtnHTML()}
      <button class="${FLASH && FLASH.seg === 0 ? 'flash' : ''}" onclick="hit(0,0)">その他<br>−2</button>
      <button class="undo" onclick="undoDart()">⌫ 戻す</button>
      <button onclick="suspendCrk()">⏸ 中断</button>
      <button onclick="finishGame()">■ 終了</button>
    </div>
    <button class="btn ${filled === 3 ? 'primary' : ''} big confirmbtn" style="margin-top:8px" ${filled === 3 ? '' : 'disabled'} onclick="confirmRound()">✔ ラウンド確定</button>`;
  FLASH = null;
  // 確定済みラウンドから出たアワード（T◯◯ BEDなど）をその場でカウンターに反映して見せる
  const liveAwards = detectAwards(G.darts.slice(0, G.confirmed), 'crk');
  const ctr = countersOn(ds);
  for (const k in liveAwards) ctr[k] = (ctr[k] || 0) + liveAwards[k];
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}クリケチャレンジ　<span class="sub">ナンバー${num}・R${Math.floor(G.confirmed / 3) + 1}・${st.n}投・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceInfoHTML()}
      <button class="btn small panelbtn" onclick="openGamePanel()">📋 メモ</button>
      <button class="btn small danger" onclick="quitGame()">キャンセル</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="card">
        <div class="bigscore">${total}${tgt > 0 ? `<span class="sub" style="font-size:16px;font-weight:400"> / ${tgt}</span>` : ''}</div>
        ${tgt > 0 ? `<div class="gbar"><i style="width:${prog.toFixed(0)}%"></i></div>` : ''}
        ${targetRowHTML('crkTarget')}
        <div class="statgrid" style="margin-top:6px">
          <div><div class="v">${st.n}</div><div class="l">投数</div></div>
          <div><div class="v" style="color:var(--yel)">${st.tripleRate.toFixed(1)}%</div><div class="l">トリプル率</div></div>
          <div><div class="v">${st.rounds}</div><div class="l">ラウンド数</div></div>
        </div>
        <div class="sub center" style="margin-top:6px">T${num} ${st.triples} / D${num} ${st.doubles} / S${num} ${st.singles}</div>
        <div class="dartchips">${chips}</div>
      </div>
      <div class="card padwrap">${pad}</div>
    </div>
    <div>
      <div class="card">
        ${counterHeadHTML()}
        ${counterListHTML(ds, ctr)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
}
function renderCrkResult(v, g) {
  const tripleRate = g.dartCount ? g.triples / g.dartCount * 100 : 0;
  const bests = pool(g).filter(x => x.type === 'crk' && x.reached && x.num === g.num && x.target === g.target).map(x => x.dartCount);
  const best = bests.length ? Math.min(...bests) : null;
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>クリケチャレンジ（ナンバー${g.num}）</h3>
    <div class="bigscore" style="color:${g.reached ? 'var(--green)' : 'var(--tx)'}">${g.reached ? '達成！' : g.total + '点'}</div>
    <div class="sub">${g.target > 0 ? `目標 ${g.target}点 / 到達 ${g.total}点` : '目標未設定'}</div>
    <div class="statgrid" style="margin-top:12px">
      <div><div class="v">${g.rounds}</div><div class="l">ラウンド数</div></div>
      <div><div class="v">${g.dartCount}</div><div class="l">投数</div></div>
      <div><div class="v" style="color:var(--yel)">${tripleRate.toFixed(1)}%</div><div class="l">トリプル率</div></div>
    </div>
    <div class="sub" style="margin-top:8px">T${g.num} ${g.triples} / D${g.num} ${g.doubles} / S${g.num} ${g.singles}</div>
    ${g.reached && best != null ? `<div class="sub" style="margin-top:8px">自己ベスト（${g.num}・目標${g.target}点）: ${best}投${best === g.dartCount ? ' 🎉更新!' : ''}</div>` : ''}
  </div>
  <div class="card">
    <button class="btn primary big" onclick="startGame('crk')">もう1回</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

function renderCnu(v, ds) {
  const num = G.num;
  const target = cnuTarget(num);
  G.confirmed = G.confirmed || 0;
  const rIdx = Math.floor(G.confirmed / 3);
  const inRound = G.darts.slice(G.confirmed);
  const total = cnuScore(G.darts, num);
  const st = cnuStats(G.darts, num);
  const chips = [0, 1, 2].map(i => inRound[i] ? `<span>${crkDartLabel(inRound[i], num)}</span>` : '<span class="empty">・</span>').join('');
  const roundCells = [];
  for (let r = 0; r < 8; r++) {
    const rd = G.darts.slice(r * 3, r * 3 + 3);
    const pts = rd.length ? cnuScore(rd, num) : '–';
    roundCells.push(`<div class="${r === rIdx ? 'cur' : ''}">R${r + 1}<br>${pts}</div>`);
  }
  const prog = target > 0 ? Math.max(0, Math.min(100, total / target * 100)) : 0;
  const fl = (mult) => (FLASH && FLASH.seg === num && FLASH.mult === mult) ? ' flash' : '';
  const pad = `
    <div class="padgrid cri">
      <button class="${fl(1)}" onclick="hit(${num},1)">S${num}<br>+${num}</button>
      <button class="${fl(2)}" onclick="hit(${num},2)">D${num}<br>+${num * 2}</button>
      <button class="${fl(3)}" onclick="hit(${num},3)">T${num}<br>+${num * 3}</button>
    </div>
    <div class="brow" style="grid-template-columns:1fr 1fr 1fr">
      ${bncDartBtnHTML()}
      <button class="${FLASH && FLASH.seg === 0 ? 'flash' : ''}" onclick="hit(0,0)">その他<br>0</button>
      <button class="undo" onclick="undoDart()">⌫ 戻す</button>
    </div>`;
  FLASH = null;
  const ctr = countersOn(ds);
  const liveAwards = detectAwards(G.darts.slice(0, G.confirmed), 'cnu');
  for (const k in liveAwards) ctr[k] = (ctr[k] || 0) + liveAwards[k];
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  const mpr = G.darts.length ? st.marks / (G.darts.length / 3) : 0;
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${steelBadge(G.steel)}クリケナンバーCU　<span class="sub">ナンバー${num}・R${rIdx + 1}/8${target > 0 ? '・目標 ' + target : ''}・${fmtDate(ds)}</span></span>
    <span style="display:flex;gap:6px">
      ${bounceInfoHTML()}
      <button class="btn small panelbtn" onclick="openGamePanel()">📋 メモ</button>
      <button class="btn small danger" onclick="quitGame()">キャンセル</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="card">
        <div class="bigscore">${total}${target > 0 ? `<span class="sub" style="font-size:16px;font-weight:400"> / ${target}</span>` : ''}</div>
        ${target > 0 ? `<div class="gbar"><i style="width:${prog.toFixed(0)}%"></i></div>` : ''}
        <div class="statgrid" style="margin-top:6px">
          <div><div class="v">${st.marks}</div><div class="l">マーク</div></div>
          <div><div class="v" style="color:var(--yel)">${mpr.toFixed(2)}</div><div class="l">MPR</div></div>
          <div><div class="v" style="color:var(--yel)">${st.tripleRate.toFixed(1)}%</div><div class="l">トリプル率</div></div>
        </div>
        <div class="dartchips">${chips}</div>
        <div class="roundbar">${roundCells.join('')}</div>
      </div>
      <div class="card padwrap">
        ${pad}
        <button class="btn primary big confirmbtn" onclick="confirmRound()">${rIdx === 7 ? '✔ ゲーム終了（保存）' : '✔ ラウンド確定'}${inRound.length < 3 ? '<span class="sub" style="font-weight:400">（空きはミス）</span>' : ''}</button>
      </div>
    </div>
    <div>
      <div class="card">
        ${counterHeadHTML()}
        ${counterListHTML(ds, ctr)}
      </div>
      <div class="card">
        <h3>今日のメモ</h3>
        <textarea class="memo" placeholder="調子・気づきなど" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
}
function renderCnuResult(v, g) {
  const tripleRate = g.dartCount ? g.triples / g.dartCount * 100 : 0;
  const sameToday = (g.steel ? steelOn(g.date, 'cnu') : gamesOn(g.date, 'cnu')).filter(x => x.num === g.num);
  const s = scoreStats(sameToday);
  const bestSame = pool(g).filter(x => x.type === 'cnu' && x.num === g.num).map(x => x.total);
  const best = bestSame.length ? Math.max(...bestSame) : g.total;
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>クリケナンバーCU（ナンバー${g.num}）</h3>
    <div class="bigscore">${g.total}${g.target > 0 ? `<span class="sub" style="font-size:16px;font-weight:400"> / ${g.target}</span>` : ''}</div>
    <div class="statgrid" style="margin-top:12px">
      <div><div class="v" style="color:var(--yel)">${(g.marks / 8).toFixed(2)}</div><div class="l">MPR</div></div>
      <div><div class="v" style="color:var(--yel)">${tripleRate.toFixed(1)}%</div><div class="l">トリプル率</div></div>
      <div><div class="v">${g.marks}</div><div class="l">マーク</div></div>
    </div>
    <div class="sub" style="margin-top:8px">今日のNo.${g.num}: ${s.n}ゲーム目 / 最高 ${s.best} / 最低 ${s.min} / 平均 ${s.avg.toFixed(1)}</div>
    <div class="sub" style="margin-top:4px">ナンバー${g.num}の自己ベスト: ${best}点${best === g.total && bestSame.length > 1 ? ' 🎉更新!' : ''}</div>
  </div>
  ${breakdownCard(g)}
  ${cnuRankingCard()}
  <div class="card">
    <button class="btn primary big" onclick="startGame('cnu')">もう1回（ナンバー選択）</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

/* ================= ラウンド別・1投ごとの内訳 ================= */
// 保存時のブル設定を得点から逆算（設定を後から変えても内訳が合うように）
function inferBullMode(g) {
  if (g.type !== 'cu' || !g.darts || !g.darts.length) return DB.settings.bullMode;
  const sum = m => g.darts.reduce((s, d) => s + cuPoint(d, m), 0);
  if (sum('fat') === g.total) return 'fat';
  if (sum('separate') === g.total) return 'separate';
  return DB.settings.bullMode;
}
function segLabel(d) {
  if (!d || d.seg === 0) return 'MISS';
  if (d.seg === 25) return d.mult === 2 ? 'D-BULL' : 'BULL';
  return (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') + d.seg;
}
/* ラウンド表: R番号（クリケは狙い）・3投それぞれの結果と得点・ラウンド計・累計 */
function roundBreakdown(g) {
  const darts = g.darts || [];
  if (darts.length < 3) return '';
  const bm = inferBullMode(g);
  const pts = d => g.type === 'cu' ? cuPoint(d, bm) : g.type === 'cri' ? criPoint(d) : cnuPoint(d, g.num);
  const mk = d => g.type === 'cri' ? criMark(d) : g.type === 'cnu' ? cnuMark(d, g.num) : 0;
  const showMarks = g.type === 'cri' || g.type === 'cnu';
  let cum = 0;
  const rows = [];
  for (let i = 0; i + 3 <= darts.length; i += 3) {
    const r = darts.slice(i, i + 3);
    const rp = r.reduce((s, d) => s + pts(d), 0);
    const rm = r.reduce((s, d) => s + mk(d), 0);
    cum += rp;
    const ri = i / 3;
    const tgt = g.type === 'cri' ? CRI_TGT_LABEL[ri] : g.type === 'cnu' ? String(g.num) : '';
    rows.push(`<div class="brdrow">
      <span class="rd">R${ri + 1}${tgt ? `<span class="tg">${tgt}</span>` : ''}</span>
      <span class="dts">${r.map(d => {
        const p = pts(d), zero = p === 0 && mk(d) === 0;
        return `<span class="dt${zero ? ' miss' : ''}">${segLabel(d)}<b>${p}</b></span>`;
      }).join('')}</span>
      <span class="rt">${rp}${showMarks ? `<span class="sub"> ${rm}mk</span>` : ''}</span>
      <span class="cum">${cum}</span>
    </div>`);
  }
  return `<div class="brdtable">
    <div class="brdhead"><span class="rd">R</span><span class="dts">1投目 / 2投目 / 3投目</span><span class="rt">R計</span><span class="cum">累計</span></div>
    ${rows.join('')}
  </div>`;
}
/* カウントアップ用: どのナンバーを何回・何点取ったか */
function numberBreakdown(g) {
  const darts = g.darts || [];
  if (!darts.length) return '';
  const bm = inferBullMode(g);
  const map = {};
  darts.forEach(d => {
    const k = d.seg === 0 ? 'MISS' : d.seg === 25 ? 'BULL' : String(d.seg);
    map[k] = map[k] || { k, n: 0, p: 0, s: 0, dd: 0, t: 0 };
    map[k].n++; map[k].p += cuPoint(d, bm);
    if (d.seg !== 0) { if (d.mult === 3) map[k].t++; else if (d.mult === 2) map[k].dd++; else map[k].s++; }
  });
  const list = Object.values(map).sort((a, b) => b.p - a.p || b.n - a.n);
  return `<div class="brdtable">
    ${list.map(m => `<div class="brdrow">
      <span class="rd">${m.k}</span>
      <span class="dts"><span class="sub">${m.n}投${m.k === 'MISS' ? '' : m.k === 'BULL'
        ? `（${[m.dd ? 'D-BULL ' + m.dd : '', m.s ? 'BULL ' + m.s : ''].filter(Boolean).join(' / ')}）`
        : `（${[m.t ? 'T' + m.t : '', m.dd ? 'D' + m.dd : '', m.s ? 'S' + m.s : ''].filter(Boolean).join(' ')}）`}</span></span>
      <span class="cum">${m.p}点</span>
    </div>`).join('')}
  </div>`;
}
/* ラウンド別内訳は「3投＝1ラウンド」が成り立つゲームだけ。
   菊池山口はナンバーが途中で切り替わり、アレンジ練習はラウンドの投数が可変なので出さない。 */
function hasBreakdown(g) {
  return !!(g && g.darts && g.darts.length >= 3 && g.type !== 'kik' && g.type !== 'arr');
}
/* ダーツボードのヒートマップ: 刺さった場所を色の濃さ（青→赤）で表示する */
function boardHeatSVG(darts) {
  const cnt = {};                       // キー: 'S20' 'D20' 'T20' 'OB' 'IB'
  let miss = 0, total = 0;
  darts.forEach(d => {
    total++;
    if (d.seg === 0) { miss++; return; }
    const k = d.seg === 25 ? (d.mult === 2 ? 'IB' : 'OB') : (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') + d.seg;
    cnt[k] = (cnt[k] || 0) + 1;
  });
  const max = Math.max(1, ...Object.values(cnt));
  const col = k => {
    const c = cnt[k] || 0;
    if (!c) return '#232f47';
    return `hsl(${Math.round(210 * (1 - c / max))},80%,${c === max ? 50 : 46}%)`;
  };
  const C = 160, R = 150, r = v => v / 170 * R;      // 実寸(mm)→描画
  const P = (rad, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return [(C + rad * Math.cos(a)).toFixed(1), (C + rad * Math.sin(a)).toFixed(1)];
  };
  const ring = (r1, r2, a1, a2, fill) => {
    const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(r1, a2), [x4, y4] = P(r1, a1);
    return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${fill}" stroke="#0f1522" stroke-width="1"/>`;
  };
  let s = `<svg viewBox="0 0 320 320" class="boardheat"><circle cx="${C}" cy="${C}" r="${R + 8}" fill="#0f1522"/>`;
  BOARD_ORDER.forEach((n, i) => {
    const a1 = i * 18 - 9, a2 = i * 18 + 9;
    s += ring(r(162), r(170), a1, a2, col('D' + n));
    s += ring(r(107), r(162), a1, a2, col('S' + n));
    s += ring(r(99), r(107), a1, a2, col('T' + n));
    s += ring(r(15.9), r(99), a1, a2, col('S' + n));
    const [tx, ty] = P(R + 8, i * 18);
    s += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="#9fb0cf">${n}</text>`;
  });
  s += `<circle cx="${C}" cy="${C}" r="${r(15.9)}" fill="${col('OB')}" stroke="#0f1522"/>`;
  s += `<circle cx="${C}" cy="${C}" r="${r(6.35)}" fill="${col('IB')}" stroke="#0f1522"/>`;
  s += '</svg>';
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([k, c]) => `${k === 'IB' ? 'D-BULL' : k === 'OB' ? 'BULL' : k.replace(/^S/, '')}×${c}`).join('　');
  return `<div class="center">${s}</div>
    <div class="sub" style="text-align:center;margin-top:6px">
      <span class="heatbar"></span> 少ない → 多い（同じナンバーのシングルは内外まとめて集計）</div>
    <div class="sub" style="text-align:center;margin-top:6px">ボード外（MISS） <b>${miss}</b>本 / ${total}本（${total ? (miss / total * 100).toFixed(1) : '0.0'}%）</div>
    ${top ? `<div class="sub" style="text-align:center;margin-top:4px">よく刺さった場所: ${top}</div>` : ''}`;
}
/* 分析モードのヒートマップ: ナンバー×淵からのビット帯、アウターブル4分割、インブルで色分け */
function analysisHeatSVG(darts) {
  const A = darts.filter(d => d.am);
  const band = {}, far = {}, sect = Array(8).fill(0), bullDots = [];
  let ib = 0, miss = 0, near = 0, farN = 0, bitSum = 0;
  A.forEach(d => {
    if (d.seg === 0) { miss++; return; }
    if (d.seg === 25) {
      if (d.mult === 2) { ib++; return; }
      const ang = d.ang != null ? d.ang : d.q ? { UR: 45, LR: 135, LL: 225, UL: 315 }[d.q] : null;
      if (ang != null) { sect[dir8(ang)]++; if (d.ang != null) bullDots.push(d.ang); }
      return;
    }
    if (d.bit) { band[d.seg + '_' + d.bit] = (band[d.seg + '_' + d.bit] || 0) + 1; near++; bitSum += d.bit; }
    else { far[d.seg] = (far[d.seg] || 0) + 1; farN++; }
  });
  const max = Math.max(1, ib, ...Object.values(band), ...Object.values(far), ...sect);
  const col = c => c ? `hsl(${Math.round(210 * (1 - c / max))},80%,${c === max ? 50 : 46}%)` : '#232f47';
  const OB = 15.9, EDGE = 107, edge10 = OB + BIT_MM * BIT_N;       // ヒートマップはトリプルリングの外側まで
  const C = 160, R = 150, r = v => v / EDGE * R;
  const P = (rad, deg) => { const a = (deg - 90) * Math.PI / 180; return [(C + rad * Math.cos(a)).toFixed(1), (C + rad * Math.sin(a)).toFixed(1)]; };
  const ring = (r1, r2, a1, a2, fill, tip) => {
    const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(r1, a2), [x4, y4] = P(r1, a1);
    return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${fill}" stroke="#0f1522" stroke-width=".6"><title>${tip}</title></path>`;
  };
  let sv = `<svg viewBox="0 0 320 320" class="boardheat"><circle cx="${C}" cy="${C}" r="${R + 8}" fill="#0f1522"/>`;
  BOARD_ORDER.forEach((n, i) => {
    const a1 = i * 18 - 9, a2 = i * 18 + 9;
    sv += ring(r(edge10), r(EDGE), a1, a2, col(far[n] || 0), `${n} ${BIT_N}超 ${far[n] || 0}本`);
    for (let b = 1; b <= BIT_N; b++) {
      const c = band[n + '_' + b] || 0;
      sv += ring(r(OB + BIT_MM * (b - 1)), r(OB + BIT_MM * b), a1, a2, col(c), `${n} ${b}ビット ${c}本`);
    }
    const [tx, ty] = P(R + 8, i * 18);
    sv += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="#9fb0cf">${n}</text>`;
  });
  for (let k = 0; k < 8; k++) sv += ring(r(6.35), r(OB), k * 45 - 22.5, k * 45 + 22.5, col(sect[k]), `アウターブル${DIR8[k]} ${sect[k]}本`);
  sv += `<circle cx="${C}" cy="${C}" r="${r(6.35)}" fill="${col(ib)}" stroke="#0f1522"><title>インブル ${ib}本</title></circle>`;
  [99].forEach(v => { sv += `<circle cx="${C}" cy="${C}" r="${r(v)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".7" stroke-dasharray="2 2" pointer-events="none"/>`; });
  sv += '</svg>';

  // ブル拡大図: 8方向の色分け＋タップした位置の点
  let bs = `<svg viewBox="-112 -112 224 224" class="bullheat"><circle r="92" fill="#0f1522"/>`;
  const BP = (rad, deg) => { const a = deg * Math.PI / 180; return [(rad * Math.sin(a)).toFixed(1), (-rad * Math.cos(a)).toFixed(1)]; };
  for (let k = 0; k < 8; k++) {
    const a1 = k * 45 - 22.5, a2 = k * 45 + 22.5;
    const [x1, y1] = BP(92, a1), [x2, y2] = BP(92, a2), [x3, y3] = BP(37, a2), [x4, y4] = BP(37, a1);
    bs += `<path d="M${x1} ${y1}A92 92 0 0 1 ${x2} ${y2}L${x3} ${y3}A37 37 0 0 0 ${x4} ${y4}Z" fill="${col(sect[k])}" stroke="#0f1522" stroke-width="1.5"><title>アウターブル${DIR8[k]} ${sect[k]}本</title></path>`;
    if (k % 2 === 0) { const [tx, ty] = BP(104, k * 45); bs += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="#9fb0cf">${DIR8[k]}</text>`; }
  }
  bs += `<circle r="37" fill="${col(ib)}" stroke="#0f1522" stroke-width="1.5"><title>インブル ${ib}本</title></circle>`;
  bullDots.forEach(a => { const [dx, dy] = BP(64, a); bs += `<circle cx="${dx}" cy="${dy}" r="4" fill="#fff" fill-opacity=".85" stroke="#0f1522" stroke-width="1"/>`; });
  bs += '</svg>';
  const bullN = sect.reduce((x, y) => x + y, 0);
  const dirs = sect.map((n, k) => n ? `${DIR8[k]}${n}` : '').filter(Boolean).join(' ') || 'なし';
  return `<div class="center">${sv}</div>
    <div class="sub" style="text-align:center;margin-top:6px"><span class="heatbar"></span> 少ない → 多い（トリプルリングまで表示。点線はトリプルの内側）</div>
    <div class="sub" style="text-align:center;margin-top:6px">分析モード入力 ${A.length}本：淵から${BIT_N}ビット以内 <b>${near}</b>本${near ? `（平均 ${(bitSum / near).toFixed(1)}ビット）` : ''} / ${BIT_N}超 <b>${farN}</b>本</div>
    <h3 style="margin-top:14px">ブル拡大（アウターブル ${bullN}本 / インブル ${ib}本）</h3>
    <div class="center">${bs}</div>
    <div class="sub" style="text-align:center;margin-top:4px">アウターブルの方向: ${dirs}（白い点がタップした位置）</div>
    <div class="sub" style="text-align:center;margin-top:4px">MISS ${miss}</div>`;
}
function breakdownCard(g) {
  if (!hasBreakdown(g)) return '';
  return `${g.type === 'cu' ? `<div class="card"><h3>ヒートマップ（刺さった場所）</h3>${boardHeatSVG(g.darts)}</div>` : ''}${g.type === 'cu' && g.darts.some(d => d.am) ? `<div class="card"><h3>分析ヒートマップ（分析モード入力分）</h3>${analysisHeatSVG(g.darts)}</div>` : ''}${(g.type === 'cu' || g.type === 'cri') && g.darts.some(d => d && d.pt) ? `<div class="card"><h3>ボード入力：全ダーツの位置（ベータ）</h3>${btAllDartsHTML(g.darts, g.steel)}</div><div class="card"><h3>ボード入力の分析（ベータ）</h3>${btStatsHTML(g.darts, g.steel, btRanges(g.darts))}</div>` : ''}<div class="card">
    <h3>ラウンド別の内訳</h3>
    ${roundBreakdown(g)}
    ${g.type === 'cu' ? `<h3 style="margin-top:14px">ナンバー別の内訳</h3>${numberBreakdown(g)}` : ''}
  </div>`;
}
/* 履歴のゲーム一覧から内訳を見る */
function openBreakdown(id) {
  const g = DB.games.find(x => x.id === id);
  if (!hasBreakdown(g)) { alert('このゲームはラウンド別の内訳を表示できません'); return; }
  MODAL_KIND = 'breakdown';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">${TYPE_LABEL[g.type]}${g.num ? ' No.' + g.num : ''}　${g.total}点</span><button onclick="closeModal()">閉じる</button></div>
      ${dsetCardHTML(g.dset)}
      ${qualResultCard(g)}
      ${breakdownCard(g)}
    </div>
  </div>`;
}

/* 結果画面の目標判定（このゲーム単体 と その日の到達状況） */
function resultGoalCard(g) {
  if (g.type !== 'cu' && g.type !== 'cri') return '';
  const gl = DB.settings.goals;
  const goal = +(g.type === 'cu' ? gl.cuBest : gl.criBest) || 0;
  const low = +(g.type === 'cu' ? gl.cuMin : gl.criMin) || 0;
  if (!goal && !low) return '';
  const s = dayStats(g.date, g.type);
  const rows = [];
  if (goal) {
    const hit = g.total >= goal;                       // このゲーム単体
    const dayHit = !!s && s.best >= goal;              // その日の達成状況
    rows.push(`<div class="goal-row ${hit ? 'met' : 'unmet'}"><span class="mk">${hit ? '✓' : '○'}</span>
      目標 ${goal}点：${hit ? 'このゲームで達成！' : `あと ${goal - g.total}点`}</div>`);
    if (!hit) rows.push(`<div class="goal-row ${dayHit ? 'met' : 'unmet'}"><span class="mk">${dayHit ? '✓' : '○'}</span>
      今日の目標：${dayHit ? `達成済み（ベスト ${s.best}）` : `未達（ベスト ${s ? s.best : 0}）`}</div>`);
  }
  if (low) {
    if (g.total < low) rows.push(`<div class="warn-row"><span class="mk">⚠</span>下限 ${low}点を下回りました（このゲーム ${g.total}点）</div>`);
    else if (s && s.min < low) rows.push(`<div class="warn-row"><span class="mk">⚠</span>今日は下限 ${low}点を下回ったゲームがあります（最低 ${s.min}点）</div>`);
    else rows.push(`<div class="goal-row met"><span class="mk">✓</span>下限 ${low}点をクリア</div>`);
  }
  return `<div class="card"><h3>目標の達成状況</h3>${rows.join('')}</div>`;
}

/* スティールで記録したゲームのまとめ（種目ごとにゲーム数・最高・平均）。無い日は null */
function steelSummary(ds) {
  const gs = steelOn(ds);
  if (!gs.length) return null;
  const by = {};
  gs.forEach(g => {
    const m = by[g.type] = by[g.type] || { type: g.type, n: 0, scores: [] };
    m.n++;
    const v = g.type === 'cri' || g.type === 'cu' || g.type === 'cnu' ? g.total
      : g.type === 'rck' ? g.mpr : g.type === 'bul' ? g.total : g.type === 'kik' ? g.total : g.total;
    if (v != null) m.scores.push(v);
  });
  return Object.values(by).map(m => ({
    type: m.type, n: m.n,
    best: m.scores.length ? (m.type === 'kik' ? Math.min(...m.scores) : Math.max(...m.scores)) : null,
    avg: m.scores.length ? m.scores.reduce((a, b2) => a + b2, 0) / m.scores.length : null,
    dec: m.type === 'rck' ? 2 : 1,
    bestLabel: m.type === 'kik' ? '最少' : '最高',
  }));
}
function steelCardHTML(ds, title) {
  const rows = steelSummary(ds);
  if (!rows) return '';
  return `<div class="card steelcard">
    <h3>🔩 ${title}<span class="sub">（ソフトの集計とは分けています）</span></h3>
    ${rows.map(r => `<div class="prow">
      <span><span class="tybadge ${r.type}">${TYPE_LABEL[r.type]}</span>　${r.n}G</span>
      <b>${r.bestLabel} ${r.best != null ? (r.dec === 2 ? r.best.toFixed(2) : r.best) : '—'}　/　平均 ${r.avg != null ? r.avg.toFixed(r.dec) : '—'}</b>
    </div>`).join('')}
  </div>`;
}

/* 結果画面: 各ラウンドの1投目だけを見たスタッツ（このゲーム / 今日 / 通算） */
function firstDartCard(g, ds) {
  if (g.type !== 'cu' && g.type !== 'cri') return '';
  const cri = g.type === 'cri';
  const name = cri ? '1投目トリプル率' : '1投目ブル率';
  const cur = firstOf(g);
  const note = cri
    ? 'ブル狙いのラウンドはトリプルが無いため母数から除いています。'
    : 'アウトブル・インブルの両方をブルとして数えています。';
  if (!cur) {
    return `<div class="card">
      <h3>${name}（各ラウンドの1投目）</h3>
      <div class="sub">このゲームは投順の記録がないため集計していません。</div>
    </div>`;
  }
  const row = (label, a, sub) => a
    ? `<div class="tgt-row">
         <span class="tl">${label}${sub ? `<span class="sub">（${sub}）</span>` : ''}</span>
         <span class="tv" style="color:var(--yel)">${a.rate.toFixed(1)}%</span>
         <span class="tc">${a.hit}/${a.n}本${cri ? '' : `（イン${a.ib}）`}</span>
       </div>`
    : `<div class="tgt-row"><span class="tl">${label}</span><span class="tv">—</span><span class="tc">記録なし</span></div>`;
  const today = firstAgg(g.steel ? steelOn(ds, g.type) : gamesOn(ds, g.type));
  const all = firstAgg(pool(g).filter(x => x.type === g.type));
  return `<div class="card">
    <h3>${name}（各ラウンドの1投目）</h3>
    ${row('このゲーム', cur)}
    ${row('今日のトータル', today, today ? today.gn + 'G' : '')}
    ${row('通算トータル', all, all ? all.gn + 'G' : '')}
    <div class="sub" style="margin-top:8px">${note}投順を正確に記録し始めたゲームだけを集計しています。</div>
  </div>`;
}

function renderResult(v) {
  renderResultBody(v);
  const g = G.fin;
  if (g && g.dset) v.insertAdjacentHTML('beforeend', dsetCardHTML(g.dset));
}
function renderResultBody(v) {
  const g = G.fin;
  const ds = g.date;
  if (g.type === 'bull') { renderBullResult(v, g); return; }
  if (g.type === 'crk') { renderCrkResult(v, g); return; }
  if (g.type === 'cnu') { renderCnuResult(v, g); return; }
  if (g.type === 'arr') { renderArrResult(v, g); return; }
  if (g.type === 'kik') { renderKikResult(v, g); return; }
  if (g.type === 'bul') { renderBulResult(v, g); return; }
  if (g.type === 'rck') { renderRckResult(v, g); return; }
  if (g.type === 'up') { renderUpResult(v, g); return; }
  const todays = g.steel ? steelOn(ds, g.type) : gamesOn(ds, g.type);
  const s = scoreStats(todays);
  const awards = Object.entries(g.awards || {});
  const firstCard = firstDartCard(g, ds);
  v.innerHTML = `
  <h2>結果 ${steelBadge(g.steel)}</h2>
  <div class="card center">
    <h3>${TYPE_LABEL[g.type]}</h3>
    <div class="bigscore">${g.total}</div>
    ${g.type === 'cri' ? `<div class="sub">${g.marks}マーク / MPR ${(g.marks / 8).toFixed(2)}</div>` : ''}
    ${g.type === 'cu' ? `<div class="statgrid" style="margin-top:12px">
      <div><div class="v">${(g.total / 8).toFixed(1)}</div><div class="l">1R平均スタッツ</div></div>
      <div><div class="v" style="color:var(--yel)">${g.lowTon || 0}</div><div class="l">LOW TON</div></div>
      <div><div class="v" style="color:var(--red)">${(g.awards && g.awards.hat) || 0}</div><div class="l">ハットトリック</div></div>
      <div><div class="v" style="color:var(--yel)">${g.highTon || 0}</div><div class="l">HIGH TON</div></div>
    </div>
    <div class="statgrid" style="margin-top:8px">
      <div><div class="v">${g.bulls || 0}</div><div class="l">ブル数</div></div>
      <div><div class="v">${g.dbulls || 0}</div><div class="l">インブル数</div></div>
      <div><div class="v" style="color:var(--yel)">${((g.bulls || 0) / 24 * 100).toFixed(1)}%</div><div class="l">ブル率</div></div>
    </div>` : ''}
    <div class="sub" style="margin-top:8px">今日${s.n}ゲーム目 / ベスト ${s.best} / 平均 ${s.avg.toFixed(1)}</div>
  </div>
  ${firstCard}
  ${resultGoalCard(g)}
  ${qualResultCard(g)}
  ${qualNoteCard(g)}
  ${breakdownCard(g)}
  ${awards.length ? `<div class="card">
    <h3>🏆 このゲームのアワード</h3>
    ${awards.map(([k, n]) => `<div class="goal-row met"><span class="mk">✓</span>${escHtml(COUNTER_LABEL[k] || k)} × ${n}</div>`).join('')}
  </div>` : ''}
  <div class="card">
    <button class="btn primary big" onclick="startGame('${g.type}')">もう1ゲーム</button>
    <button class="btn big" style="margin-bottom:0" onclick="G=null;nav('home')">ホームへ</button>
  </div>`;
}

/* ================= スロー品質評価 & ラウンドタイマー =================
   結果（どこに刺さったか）とは切り離して、スローそのものを10点法で自己評価する。
   評価は2点刻み（10/8/6/4/2）で、スライダーを動かしたラウンドだけ記録する。 */
const QUAL_ITEMS = [
  { k: 'rel', label: 'リリース品質', sub: '手離れ', short: 'リリース',
    help: '10 指から自然に抜けた（押した感じゼロ・引っかかりゼロ）／8 少し違和感／6 押した／4 引っかかった／2 全然違う　※手離れだけを評価' },
  { k: 'form', label: 'フォーム再現性', sub: '3投の一致', short: '再現性',
    help: '10 3投とも同じ／8 ほぼ同じ／6 1投だけ違う／4 毎回違う／2 完全にバラバラ　※入ったかどうかは関係なし' },
  { k: 'rlx', label: '脱力', sub: '力み', short: '脱力',
    help: '10 かなり脱力／8 少し力が入った／6 普通／4 力んだ／2 がちがち　※肩・前腕・手首すべてを含めた力み' },
  { k: 'fol', label: 'フォロースルー', sub: '理想のフィニッシュ', short: 'フォロー',
    help: '10 自然に最後まで腕が伸びた／8 少し短い／6 普通／4 途中で止まった／2 全然出なかった' },
  { k: 'cnf', label: '自信', sub: '迷いのなさ', short: '自信',
    help: '10 これは入る（ほぼ確信）／8 入るかもなぁ／6 普通／4 怪しい／2 入る気配なし' },
];
const QUAL_OPT = { k: 'foc', label: 'フォーカス', sub: '集中・任意', short: '集中',
  help: '10 完全に集中できていた／8 ほぼ集中／6 普通／4 気が散った／2 全く集中できず　※任意項目。5項目の平均とは分けて集計します' };
const QUAL_ALL = QUAL_ITEMS.concat([QUAL_OPT]);
const QUAL_TIP = '評価するときは絶対に刺さった場所を見ないこと。投げ終わった瞬間に、自分なりに評価すること。';
const QUAL_MAP = Object.fromEntries(QUAL_ALL.map(i => [i.k, i]));

let QHELP = {};   // ？をタップして開いている項目
function qDefault() { return { rel: 6, form: 6, rlx: 6, fol: 6, cnf: 6, foc: 6 }; }
function qVals() { if (G && !G.q) G.q = qDefault(); return (G && G.q) || qDefault(); }
function qHelp(k) {                  // 開くのは常にひとつだけ（同じ？をもう一度押すと閉じる）
  const was = QHELP[k];
  QHELP = {};
  if (!was) QHELP[k] = true;
  qRefresh();
}
function qRefresh() {
  if (MODAL_KIND === 'qual') { openQualSheet(); return; }
  if (MODAL_KIND === 'panel') { openGamePanel(); return; }
  render();
}
/* スライダー操作。再描画するとドラッグが切れるので数値だけ直接書き換える */
/* 記録方式: item = 動かした項目だけ記録（既定） / round = 旧仕様（5項目まとめて記録） */
function qItemMode() { return DB.settings.qualMode !== 'round'; }
function qKeys() { if (G && !G.qKeys) G.qKeys = {}; return (G && G.qKeys) || {}; }
function qSet(k, v) {
  if (!G || G.fin) return;
  const q = qVals();
  q[k] = +v;
  qKeys()[k] = true;                                  // この項目はこのラウンドで評価した
  G.qTouched = true;
  if (k === 'foc') G.qFoc = true;
  document.querySelectorAll('.qv-' + k).forEach(el => { el.textContent = v; el.classList.remove('off'); });
  if (G.qEditRound != null) qCommitTo(G.qEditRound);   // 確定後シートからの編集は即反映
  document.querySelectorAll('.qstate').forEach(el => { el.textContent = qStateText(); });
}
function qStateText() {
  const n = (G && G.qual ? G.qual.length : 0);
  const tk = qKeys();
  const cnt = QUAL_ALL.filter(i => tk[i.k]).length;
  const cur = cnt ? `このラウンドは ${cnt}項目を評価` : 'このラウンドは未評価（動かした項目だけが記録されます）';
  return cur + '　/　' + n + 'R記録済み';
}
function qCommitTo(rIdx) {          // rIdx は0始まりのラウンド番号
  if (!G) return;
  const q = qVals(), tk = qKeys(), item = qItemMode();
  const prev = (G.qual || []).find(x => x.r === rIdx + 1) || {};
  const rec = Object.assign({}, prev, { r: rIdx + 1 });   // 既にあるラウンドには上書きせず足す
  QUAL_ITEMS.forEach(i => { if (!item || tk[i.k]) rec[i.k] = q[i.k]; });
  if (item ? tk.foc : G.qFoc) rec.foc = q.foc;
  if (!QUAL_ALL.some(i => rec[i.k] != null)) return;     // 1項目も無ければ記録しない
  G.qual = (G.qual || []).filter(x => x.r !== rec.r);
  G.qual.push(rec);
  G.qual.sort((a, b) => a.r - b.r);
}
function qCommit(rIdx) {            // ラウンド確定時。触っていない項目は記録しない
  if (!G) return;
  if (G.qTouched) qCommitTo(rIdx);
  qReset();
}
function qReset() {                 // 次のラウンドは毎回まっさらな既定位置から評価する
  if (!G) return;
  G.q = qDefault();
  G.qKeys = {};
  G.qTouched = false;
  G.qFoc = false;
}
function qRestore(rIdx) {           // 戻すで前ラウンドを開き直したときは評価も戻す
  if (!G || !G.qual) return;
  const i = G.qual.findIndex(x => x.r === rIdx + 1);
  if (i < 0) return;
  const rec = G.qual.splice(i, 1)[0];
  const q = qVals();
  G.qKeys = {};
  QUAL_ALL.forEach(it => { if (rec[it.k] != null) { q[it.k] = rec[it.k]; G.qKeys[it.k] = true; } });
  G.qTouched = QUAL_ALL.some(it => G.qKeys[it.k]);
  if (rec.foc != null) G.qFoc = true;
}
function qRow(k) {
  const it = QUAL_MAP[k], val = qVals()[k];
  const off = qItemMode() && !qKeys()[k] ? ' off' : '';
  return `<div class="qrow${k === 'foc' ? ' opt' : ''}">
    <div class="qhead">
      <span class="ql">${escHtml(it.label)}<span class="qs">（${escHtml(it.sub)}）</span></span>
      <button class="qhelp" onclick="qHelp('${k}')">?</button>
      <span class="qv qv-${k}${off}">${val}</span>
    </div>
    <input type="range" class="qsl" min="2" max="10" step="2" value="${val}" oninput="qSet('${k}',this.value)">
    <div class="qticks"><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span></div>
    ${QHELP[k] ? `<div class="qtip">${escHtml(it.help)}</div>` : ''}
  </div>`;
}
let QUAL_OPEN = false;   // プレイ画面のスロー品質評価の折り畳み状態（デフォルトは折り畳み）
function toggleQualOpen() { QUAL_OPEN = !QUAL_OPEN; render(); }
function qualCard(inSheet) {
  const r = G.qEditRound != null ? G.qEditRound : Math.floor((G.confirmed || 0) / 3);
  const open = inSheet || QUAL_OPEN;
  return `<div class="card qualcard">
    <h3 class="${inSheet ? '' : 'qualfold'}" ${inSheet ? '' : `onclick="toggleQualOpen()"`}>スロー品質評価<span class="sub" style="font-weight:400">　R${r + 1}</span>${inSheet ? `<button class="qhelp tip" onclick="qHelp('_tip')">?</button>` : `<button class="qfoldbtn">${open ? '▲' : '▼'}</button>`}</h3>
    ${open ? `
    ${QHELP._tip ? `<div class="qtip">${escHtml(QUAL_TIP)}</div>` : ''}
    <div class="sub qstate">${qStateText()}</div>
    ${QUAL_ITEMS.map(i => qRow(i.k)).join('')}
    ${qRow('foc')}
    ${inSheet ? '<button class="btn primary big" style="margin:10px 0 0" onclick="closeModal()">✔ 評価を閉じる</button>' : ''}
    ` : ''}
  </div>`;
}
/* 折りたたみ時は右カラムが出ないので、確定のたびに評価シートを開く */
function isNarrow() { return window.matchMedia('(max-width:639px)').matches; }
function openQualSheet(rIdx) {
  if (!G || G.fin) return;
  if (rIdx != null) {
    G.qEditRound = rIdx;
    const rec = (G.qual || []).find(x => x.r === rIdx + 1);   // すでに評価済みの項目を復元して表示
    const q = qVals();
    G.qKeys = {};
    if (rec) QUAL_ALL.forEach(it => { if (rec[it.k] != null) { q[it.k] = rec[it.k]; G.qKeys[it.k] = true; } });
  }
  MODAL_KIND = 'qual';
  const r = G.qEditRound != null ? G.qEditRound : Math.floor((G.confirmed || 0) / 3);
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head">
        <span class="ttl">スロー品質評価　<span class="sub">R${r + 1}のスロー</span></span>
        <span style="display:flex;gap:8px;align-items:center">${timerChip()}<button onclick="closeModal()">閉じる</button></span>
      </div>
      <div class="sub" style="margin-bottom:8px">${escHtml(QUAL_TIP)}</div>
      ${qualCard(true)}
    </div>
  </div>`;
}
function openQualNow() {          // ★評価ボタン: 進行中ラウンドの評価を開く
  if (!G || G.fin) return;
  G.qEditRound = null;
  openQualSheet();
}
/* ---- 集計 ---- */
function qualAvg(list) {
  if (!list || !list.length) return null;
  const out = { n: list.length, cnt: {} };
  QUAL_ALL.forEach(i => {
    const v = list.filter(r => r[i.k] != null).map(r => r[i.k]);
    out.cnt[i.k] = v.length;
    out[i.k] = v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;   // 評価したラウンドだけの平均
  });
  const mains = QUAL_ITEMS.filter(i => out[i.k] != null);
  out.itemsRated = mains.length;
  out.total = mains.length ? mains.reduce((s, i) => s + out[i.k], 0) / mains.length : null;
  out.focN = out.cnt.foc;
  return out;
}
function pentagonSVG(a) {
  const W = 300, H = 246, cx = 150, cy = 116, R = 80, n = 5;
  const pt = (i, r) => { const g = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(g), cy + r * Math.sin(g)]; };
  const ring = r => Array.from({ length: n }, (_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  const grid = [2, 4, 6, 8, 10].map(v => `<polygon points="${ring(R * v / 10)}" fill="none" stroke="var(--line)" stroke-width="1"/>`).join('');
  const axes = Array.from({ length: n }, (_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/>`; }).join('');
  // 評価のある項目だけを結ぶ（未評価の軸は中心に落とさず、線を通さない）
  const rated = QUAL_ITEMS.map((it, i) => ({ it, i })).filter(o => a[o.it.k] != null);
  const pts = rated.map(o => pt(o.i, R * a[o.it.k] / 10));
  const str = ps => ps.map(v => v.map(x => x.toFixed(1)).join(',')).join(' ');
  const shape = pts.length >= 3
    ? `<polygon points="${str(pts)}" fill="rgba(244,182,63,.22)" stroke="var(--yel)" stroke-width="2"/>`
    : pts.length === 2 ? `<polyline points="${str(pts)}" fill="none" stroke="var(--yel)" stroke-width="2"/>` : '';
  const dots = pts.map(pp => `<circle cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" r="3.2" fill="var(--yel)"/>`).join('');
  const labels = QUAL_ITEMS.map((it, i) => {
    const [x, y] = pt(i, R + 22);
    const an = Math.abs(x - cx) < 6 ? 'middle' : (x > cx ? 'start' : 'end');
    const has = a[it.k] != null;
    return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="${an}" font-size="11" fill="var(--sub)">${it.short}</text>
      <text x="${x.toFixed(1)}" y="${(y + 16).toFixed(1)}" text-anchor="${an}" font-size="12" font-weight="700" fill="${has ? 'var(--yel)' : 'var(--sub)'}">${has ? a[it.k].toFixed(1) : '—'}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="pentagon">${grid}${axes}${shape}${dots}${labels}</svg>`;
}
function qualRoundTable(list, rounds) {
  if (!list || !list.length) return '';
  const byR = {};
  list.forEach(r => byR[r.r] = r);
  const max = rounds || Math.max.apply(null, list.map(r => r.r));
  const hasFoc = list.some(r => r.foc != null);
  const cols = QUAL_ITEMS.length + (hasFoc ? 1 : 0) + 1;
  return `<div class="qtable">
    <div class="qtr head"><span class="r">R</span>${QUAL_ITEMS.map(i => `<span>${i.short}</span>`).join('')}${hasFoc ? '<span>集中</span>' : ''}<span class="av">平均</span></div>
    ${Array.from({ length: max }, (_, i) => {
      const r = byR[i + 1];
      if (!r) return `<div class="qtr none"><span class="r">R${i + 1}</span><span class="na" style="flex:${cols};text-align:center">未評価</span></div>`;
      const vs = QUAL_ITEMS.filter(it => r[it.k] != null).map(it => r[it.k]);
      const av = vs.length ? vs.reduce((s, v) => s + v, 0) / vs.length : null;
      return `<div class="qtr"><span class="r">R${r.r}</span>${QUAL_ITEMS.map(it => `<span${r[it.k] == null ? ' class="na"' : ''}>${r[it.k] != null ? r[it.k] : '—'}</span>`).join('')}${hasFoc ? `<span${r.foc == null ? ' class="na"' : ''}>${r.foc != null ? r.foc : '—'}</span>` : ''}<span class="av">${av != null ? av.toFixed(1) : '—'}</span></div>`;
    }).join('')}
  </div>`;
}
function qualResultCard(g) {
  const a = qualAvg(g.qual);
  if (!a) return '';
  const row = (label, sub, v, n) => `<div class="tgt-row">
    <span class="tl">${escHtml(label)}<span class="sub">（${escHtml(sub)}${n != null ? '・' + n + 'R' : ''}）</span></span>
    <span class="tv"${v == null ? ' style="color:var(--sub)"' : ''}>${v == null ? '—' : v.toFixed(1)}</span>
    <span class="tc"><span class="qbar"><i style="width:${v == null ? 0 : (v * 10).toFixed(0)}%"></i></span></span></div>`;
  const rounds = g.darts && g.darts.length ? Math.ceil(g.darts.length / 3) : null;
  return `<div class="card">
    <h3>スロー品質評価<span class="sub" style="font-weight:400">　${rounds ? `${rounds}R中 ${a.n}Rを評価` : `${a.n}ラウンド分`}</span></h3>
    <div class="center"><div class="bigscore" style="font-size:40px;color:var(--yel)">${a.total != null ? a.total.toFixed(1) : '—'}<span class="sub" style="font-size:15px"> / 10</span></div>
    <div class="sub">評価した${a.itemsRated}項目の平均</div></div>
    <div class="center">${pentagonSVG(a)}</div>
    ${QUAL_ITEMS.map(i => row(i.label, i.sub, a[i.k], a.cnt[i.k] || null)).join('')}
    ${a.foc != null ? row(QUAL_OPT.label, QUAL_OPT.sub, a.foc, a.focN) : ''}
    ${qualRoundTable(g.qual, rounds)}
    <div class="sub" style="margin-top:8px">各項目の平均は「その項目を評価したラウンド」だけで計算しています（項目名の横がその回数）。動かさなかった項目は記録されません。結果（どこに刺さったか）とは無関係の、スローそのものの自己評価です。</div>
  </div>`;
}
function qualNoteCard(g) {          // 1ラウンドも評価しなかった場合の表示
  if (g.type !== 'cu' && g.type !== 'cri') return '';
  if (g.qual && g.qual.length) return '';
  return `<div class="card"><div class="sub">スロー品質評価：このゲームは記録なし（全ラウンド未評価）。各ラウンドでスライダーを動かすと、そのラウンドだけが記録されます。</div></div>`;
}
function qualBadge(g) {
  const a = qualAvg(g.qual);
  return a && a.total != null ? `<span class="qbadge">品質 ${a.total.toFixed(1)}</span>` : '';
}

/* ---- ラウンドタイマー: ラウンド確定でスタート、0秒で「投げる！」 ---- */
let TMR = { id: null, end: 0, done: false, on: false, ac: null };
function timerSec() { const s = DB.settings.timerSec; return s == null ? 12 : Math.max(0, +s || 0); }
function timerStop() { if (TMR.id) clearInterval(TMR.id); TMR.id = null; TMR.on = false; TMR.done = false; }
function timerStart() {
  const s = timerSec();
  if (!s) return;
  if (TMR.id) clearInterval(TMR.id);
  TMR.on = true; TMR.done = false; TMR.end = Date.now() + s * 1000;
  TMR.id = setInterval(timerTick, 100);
  timerPaint();
}
function timerTick() {
  if (Date.now() >= TMR.end) { clearInterval(TMR.id); TMR.id = null; TMR.done = true; timerBeep(); }
  timerPaint();
}
function timerLeft() { return TMR.on ? Math.max(0, Math.ceil((TMR.end - Date.now()) / 1000)) : timerSec(); }
function timerClass() { return 'tmrchip' + (TMR.on && TMR.done ? ' go' : TMR.on ? ' run' : ''); }
function timerInner() { return TMR.on && TMR.done ? '<b>投げる！</b>' : `<b>${timerLeft()}</b><i>秒</i>`; }
function timerPaint() {
  document.querySelectorAll('.tmrchip').forEach(el => { el.className = timerClass(); el.innerHTML = timerInner(); });
}
function timerChip() {
  if (!timerSec()) return '';
  return `<button class="${timerClass()}" onclick="timerStart()">${timerInner()}</button>`;
}
function timerBeep() {
  if (DB.settings.timerSound === false) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    TMR.ac = TMR.ac || new AC();
    const ac = TMR.ac;
    if (ac.state === 'suspended') ac.resume();
    [[0, 880], [0.2, 1320]].forEach(pair => {
      const t = pair[0], f = pair[1];
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + t;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.3, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + 0.18);
    });
  } catch (e) { /* 音が出せない環境では表示のみ */ }
}
/* ===== ダーツセッティングのプリセット =====
   DB.settings.dartPresets[i] = {name, barrel, tip, shaft, flight, acc1, acc2, acc3} / DB.settings.dartParts[候補キー] = 入力済みの候補（次回から選択できる）
   DB.settings.dartCurrent = 選択中のプリセット番号(0始まり)。ゲーム保存時に内容を g.dset = {i, name, ...部品} として控える */
let DART_OPEN = {};             // 開いているプリセット(index → true)
let DART_NEW = {};              // テキスト入力に切り替えている欄('index:部品' → true)
function dartParts() {
  const p = DB.settings.dartParts = DB.settings.dartParts || {};
  DART_OPTS.forEach(x => { p[x.k] = p[x.k] || []; });
  return p;
}
function dartPreset(i) {
  const a = DB.settings.dartPresets = DB.settings.dartPresets || [];
  while (a.length <= i) a.push({});
  a[i] = a[i] || {};
  return a[i];
}
function dartTitle(i, name) { return name ? name : 'セッティング' + (i + 1); }
function dartPresetText(i) {
  const p = dartPreset(i);
  return DART_PARTS.map(x => p[x.k]).filter(Boolean).join(' / ') || '未設定';
}
function hasDartParts(p) { return DART_PARTS.some(x => p && p[x.k]); }
function setDartName(i, v) {
  dartPreset(i).name = String(v || '').trim().slice(0, 30);
  saveDB(); render();
}
function commitDartPart(i, k, v) {
  v = String(v || '').trim().slice(0, 60);
  const p = dartPreset(i);
  delete DART_NEW[i + ':' + k];
  if (!v) { p[k] = ''; }
  else {
    const opts = dartParts()[optKeyOf(k)];
    if (!opts.includes(v)) opts.push(v);
    p[k] = v;
  }
  saveDB(); render();
}
function pickDartPart(i, k, v) {
  if (v === '__new__') { DART_NEW[i + ':' + k] = true; render(); return; }
  dartPreset(i)[k] = v;
  saveDB(); render();
}
function clearDartPreset(i) {
  if (!confirm(dartTitle(i, dartPreset(i).name) + 'の内容を空にしますか？（入力済みの候補は残ります）')) return;
  DB.settings.dartPresets[i] = {};
  if (DB.settings.dartCurrent === i) DB.settings.dartCurrent = null;
  saveDB(); render();
}
/* 入力済みの候補の編集: 名前を直すと、それを使っているセッティングと過去のゲーム記録の表記も一緒に直す */
function renameDartOpt(ok, idx) {
  const opts = dartParts()[ok], old = opts[idx];
  if (old == null) return;
  let v = prompt('「' + old + '」の新しい名前', old);
  if (v == null) return;
  v = v.trim().slice(0, 60);
  if (!v || v === old) return;
  const dup = opts.indexOf(v);
  if (dup >= 0 && dup !== idx && !confirm('「' + v + '」はすでに候補にあります。同じものとしてまとめますか？')) return;
  if (dup >= 0 && dup !== idx) opts.splice(idx, 1); else opts[idx] = v;
  const mine = DART_PARTS.filter(x => optKeyOf(x.k) === ok).map(x => x.k);
  (DB.settings.dartPresets || []).forEach(p => { if (p) mine.forEach(k => { if (p[k] === old) p[k] = v; }); });
  DB.games.forEach(g => { if (g.dset) mine.forEach(k => { if (g.dset[k] === old) g.dset[k] = v; }); });
  saveDB(); render();
}
function delDartOpt(ok, idx) {
  const opts = dartParts()[ok], v = opts[idx];
  if (v == null) return;
  if (!confirm('「' + v + '」を候補から削除します。これを使っているセッティングの欄も空になります。（過去のゲーム記録はそのまま残ります）')) return;
  opts.splice(idx, 1);
  const mine = DART_PARTS.filter(x => optKeyOf(x.k) === ok).map(x => x.k);
  (DB.settings.dartPresets || []).forEach(p => { if (p) mine.forEach(k => { if (p[k] === v) p[k] = ''; }); });
  saveDB(); render();
}
function dartPartField(i, x) {
  const p = dartPreset(i), cur = p[x.k] || '', opts = dartParts()[optKeyOf(x.k)];
  const typing = !opts.length || DART_NEW[i + ':' + x.k];
  const ctl = typing
    ? `<input type="text" class="dartin" maxlength="60" placeholder="${x.label}を入力" value="" onchange="commitDartPart(${i},'${x.k}',this.value)" onblur="commitDartPart(${i},'${x.k}',this.value)">`
    : `<select onchange="pickDartPart(${i},'${x.k}',this.value)">
         <option value=""${cur ? '' : ' selected'}>（未設定）</option>
         ${opts.map(o => `<option value="${escHtml(o)}"${o === cur ? ' selected' : ''}>${escHtml(o)}</option>`).join('')}
         <option value="__new__">＋ 新しく入力…</option>
       </select>`;
  return `<div class="set-row dartrow"><label>${x.label}</label>${ctl}</div>`;
}
function dartPresetCardHTML() {
  const parts = dartParts();
  const slots = Array.from({ length: MAX_DART_PRESETS }, (_, i) => {
    const p = dartPreset(i), used = hasDartParts(p) || p.name;
    return `<details class="dartslot"${DART_OPEN[i] ? ' open' : ''} ontoggle="DART_OPEN[${i}]=this.open">
      <summary><b>${escHtml(dartTitle(i, p.name))}</b><span class="sub${used ? ' on' : ''}">${escHtml(dartPresetText(i))}</span></summary>
      <div class="set-row dartrow"><label>名前</label>
        <input type="text" class="dartin" maxlength="30" placeholder="例: 本番用 / 練習用" value="${escHtml(p.name || '')}" onchange="setDartName(${i},this.value)"></div>
      ${DART_PARTS.map(x => dartPartField(i, x)).join('')}
      <button class="btn small" style="margin:8px 0 0" onclick="clearDartPreset(${i})">このセッティングを空にする</button>
    </details>`;
  }).join('');
  const hasOpts = DART_OPTS.some(x => parts[x.k].length);
  const manage = hasOpts ? `<details class="setfold" style="margin-top:8px">
      <summary>入力済みの候補を編集・整理<span class="sub">（✎で名前を直す / ×で削除）</span></summary>
      ${DART_OPTS.map(x => parts[x.k].length ? `<div class="dartopts"><span class="sub">${x.label}</span>${parts[x.k].map((o, n) => `<span class="chip">${escHtml(o)}<button class="ed" onclick="renameDartOpt('${x.k}',${n})">✎</button><button onclick="delDartOpt('${x.k}',${n})">×</button></span>`).join('')}</div>` : '').join('')}
    </details>` : '';
  return `<div class="card">
    <h3>ダーツセッティング（プリセット）</h3>
    <div class="sub" style="margin-bottom:8px">バレル・チップ・シャフト・フライト・アクセサリ（最大${MAX_DART_ACC}個）を最大${MAX_DART_PRESETS}セットまで保存できます。名前も付けられます。最初は文字で入力し、入力した内容は自動で保存されて、次からは選択できます。</div>
    ${slots}
    ${manage}
    ${dartStatsHTML()}
  </div>`;
}

/* ===== 使用セッティング（ゲーム記録への紐づけ） =====
   ゲーム保存時の内容を控えるので、あとでプリセットを書き換えても過去の記録は投げたときのセッティングのまま
   （候補の名前を直したときだけ、表記ゆれを揃えるため過去の記録も一緒に直す） */
function dartSnap() {
  const i = DB.settings.dartCurrent;
  if (i == null || i < 0 || i >= MAX_DART_PRESETS) return null;
  const p = (DB.settings.dartPresets || [])[i] || {};
  if (!hasDartParts(p)) return null;
  const sn = { i: i + 1 };
  if (p.name) sn.name = p.name;
  const ov = dartOverride();
  DART_PARTS.forEach(x => {
    const v = x.k in ov ? ov[x.k] : p[x.k];
    if (v) sn[x.k] = v;
    if (x.k in ov && (ov[x.k] || '') !== (p[x.k] || '')) sn.mod = 1;
  });
  return sn;
}
/* プレイ画面での一時的な部品の変更（プリセットは書き換えない）。プリセットを選び直すとリセット */
function dartOverride() { return DB.settings.dartOverride || {}; }
function setDartOverride(k, v) {
  const p = dartPreset(DB.settings.dartCurrent), ov = DB.settings.dartOverride = dartOverride();
  if ((v || '') === (p[k] || '')) delete ov[k]; else ov[k] = v;
  saveDB(); render();
}
function resetDartOverride() { DB.settings.dartOverride = {}; saveDB(); render(); }
function dsetTitle(d) { return dartTitle(d.i - 1, d.name) + (d.mod ? '（一部変更）' : ''); }
function dsetText(d) { return DART_PARTS.map(x => d[x.k]).filter(Boolean).join(' / '); }
function setDartCurrent(v) {
  DB.settings.dartCurrent = v === '' ? null : parseInt(v, 10);
  DB.settings.dartOverride = {};
  saveDB(); render();
}
let DSEL_OPEN = false;           // プレイ画面の使用セッティング欄（デフォルトは折り畳み）
function dartSelectHTML() {
  const opts = Array.from({ length: MAX_DART_PRESETS }, (_, i) => i).filter(i => hasDartParts(dartPreset(i)));
  if (!opts.length) return `<div class="sub center" style="margin-bottom:12px">🎯 設定画面でダーツセッティングを登録すると、ゲームごとに使ったセッティングを記録できます。</div>`;
  const sn = dartSnap(), cur = sn ? DB.settings.dartCurrent : null;
  const title = sn ? dsetTitle(sn) : '記録しない';
  const st = sn ? dartGroupStats()[dsetText(sn) + (STEEL ? '|S' : '')] : null;
  return `<details class="dartsel"${DSEL_OPEN ? ' open' : ''} ontoggle="DSEL_OPEN=this.open">
    <summary>🎯 使用セッティング：<b>${escHtml(title)}</b></summary>
    <select onchange="setDartCurrent(this.value)">
      <option value=""${cur == null ? ' selected' : ''}>（記録しない）</option>
      ${opts.map(i => `<option value="${i}"${cur === i ? ' selected' : ''}>${escHtml(dartTitle(i, dartPreset(i).name))}</option>`).join('')}
    </select>
    ${sn ? `<div class="dselparts">${DART_PARTS.map(x => {
        const pv = dartPreset(cur)[x.k] || '', v = sn[x.k] || '', ch = v !== pv;
        const list = dartParts()[optKeyOf(x.k)].slice();
        if (pv && !list.includes(pv)) list.push(pv);
        return `<label class="${ch ? 'ch' : ''}"><i>${x.label}${ch ? ' ●' : ''}</i>
          <select onchange="setDartOverride('${x.k}',this.value)">
            <option value=""${v ? '' : ' selected'}>（なし）</option>
            ${list.map(o => `<option value="${escHtml(o)}"${o === v ? ' selected' : ''}>${escHtml(o)}</option>`).join('')}
          </select></label>`;
      }).join('')}</div>
      ${sn.mod ? `<div class="dselmod"><span class="sub">● はプリセットから変えた部品（プリセット自体は変わりません）</span><button class="btn small" onclick="resetDartOverride()">プリセットに戻す</button></div>` : ''}
      <div class="sub dselstat">${st ? dartStatLine(st) : 'このセッティングの記録はまだありません'}</div>` : ''}
    <div class="sub" style="margin-top:4px">これから投げるゲームに、選んだセッティングを記録します。</div>
  </details>`;
}
function dsetCardHTML(d) {
  if (!d) return '';
  return `<div class="card dsetcard"><h3>🎯 使用セッティング${d.i ? `（${escHtml(dsetTitle(d))}）` : ''}</h3>
    ${DART_PARTS.map(x => d[x.k] ? `<div class="set-row"><label>${x.label}</label><span>${escHtml(d[x.k])}</span></div>` : '').join('')}</div>`;
}
function dsetBadge(g) {
  return g.dset ? `<span class="tybadge dset" title="${escHtml(dsetTitle(g.dset) + '：' + dsetText(g.dset))}" onclick="alert(this.title)">🎯${g.dset.i || ''}</span>` : '';
}
/* セッティング別の成績。同じ組み合わせ（＋ソフト/スティール）ごとにまとめる
   スコア: カウントアップ平均・クリケットCUのMPR / ブル率: カウントアップのブル本数÷投数 / 弾かれ率: ゲーム中に数えた弾かれ÷投数 */
function gameDartN(g) { return (g.darts && g.darts.length) || g.dartCount || 0; }
function dartGroupStats(games, days) {
  const groups = {};
  const grp = (key, dset, steel) => {
    const o = groups[key] = groups[key] || { text: dsetText(dset), name: dset.name, steel: !!steel, n: 0, cu: [], cri: [], bull: 0, ib: 0, t20: 0, bullN: 0, bounce: 0, bounceN: 0, ftR: 0, ftB: 0, aw: {} };
    if (dset.name) o.name = dset.name;
    if (dset.mod) o.mod = true;
    return o;
  };
  (games || DB.games).forEach(g => {
    if (!g.dset || g.src === 'dl') return;
    const o = grp(dsetText(g.dset) + (g.steel ? '|S' : ''), g.dset, g.steel);
    o.n++;
    if (g.type === 'cu') {
      o.cu.push(g.total);
      if (g.darts && g.darts.length) {
        o.bull += g.darts.filter(d => d.seg === 25).length; o.bullN += g.darts.length;
        o.ib += g.darts.filter(d => d.seg === 25 && d.mult === 2).length;
        o.t20 += g.darts.filter(d => d.seg === 20 && d.mult === 3).length;
      }
    } else if (g.type === 'cri' && g.mpr != null) o.cri.push(g.mpr);
    if (g.bounce != null && gameDartN(g)) { o.bounce += g.bounce; o.bounceN += gameDartN(g); }
    for (const k in (g.awards || {})) o.aw[k] = (o.aw[k] || 0) + g.awards[k];
  });
  // 手動で数えたアワード（ゲーム外・ゲーム中の＋/−）
  (days || Object.keys(DB.days)).forEach(ds => {
    const as = DB.days[ds] && DB.days[ds].aset;
    for (const key in (as || {})) {
      const e = as[key];
      if (!e || !e.dset) continue;
      const o = grp(key, e.dset, 0);
      for (const k in (e.aw || {})) o.aw[k] = (o.aw[k] || 0) + e.aw[k];
    }
  });
  // フリースロー: 投げたR×3本を分母、弾かれ本数を分子に加える
  (days || Object.keys(DB.days)).forEach(ds => {
    const ft = DB.days[ds] && DB.days[ds].ft;
    for (const key in (ft || {})) {
      const e = ft[key];
      if (!e || !e.dset) continue;
      const o = grp(key, e.dset, e.steel);
      o.ftR += e.free || 0; o.ftB += e.bounce || 0;
      o.bounce += e.bounce || 0; o.bounceN += (e.free || 0) * 3;
    }
  });
  return groups;
}
function dartAwardText(o) {
  return COUNTERS.filter(c => o.aw && o.aw[c.k] > 0).map(c => `${c.label.replace(/（.*$/, '')}×${o.aw[c.k]}`).join('　');
}
function dartStatLine(o) {
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const parts = [];
  if (o.cu.length) parts.push(`カウントアップ ${o.cu.length}G 平均 <b>${avg(o.cu).toFixed(0)}</b>点`);
  if (o.cri.length) parts.push(`クリケットCU ${o.cri.length}G MPR <b>${avg(o.cri).toFixed(2)}</b>`);
  if (o.bullN) parts.push(`ブル率 <b>${(o.bull / o.bullN * 100).toFixed(1)}</b>%`);
  if (o.ftR || o.ftB) parts.push(`フリースロー ${o.ftR}R・弾かれ ${o.ftB}本`);
  if (o.bounceN) parts.push(`弾かれ率 <b>${(o.bounce / o.bounceN * 100).toFixed(2)}</b>%（${o.bounce}/${o.bounceN}本）`);
  const aw = dartAwardText(o);
  if (aw) parts.push(`アワード ${aw}`);
  return parts.join('　') || `${o.n}ゲーム`;
}
function dartStatsHTML() {
  const rows = Object.values(dartGroupStats()).sort((a, b) => b.n - a.n);
  if (!rows.length) return '';
  return `<div class="dartstats"><h3 style="margin:12px 0 6px">セッティング別の成績</h3>
    ${rows.map(o => `<div class="dsrow"><div class="nm">${o.steel ? '🔩 ' : ''}${o.name ? escHtml(o.name) + (o.mod ? '（一部変更）' : '') + '　' : ''}<span class="sub">${escHtml(o.text)}</span></div>
      <div class="sub">${dartStatLine(o)}</div></div>`).join('')}
    <div class="sub" style="margin-top:6px">使用セッティングを選んで保存したゲームと、選んだ状態で数えたフリースロー・アワードカウンターが対象です。ブル率はカウントアップ、弾かれ率は「ゲーム中の弾かれ＋フリースローの弾かれ」÷「ゲームの投数＋フリースローR×3本」で計算します。</div></div>`;
}

function setSetting(k, v) {
  DB.settings[k] = Math.max(0, Math.min(120, parseInt(v, 10) || 0));
  saveDB();
  render();
}
function toggleSetting(k) { DB.settings[k] = DB.settings[k] === false ? true : false; saveDB(); render(); }
function setQualMode(m) { DB.settings.qualMode = m; saveDB(); render(); }

/* ================= ボード入力（ベータ） =================
   カウントアップでボードの図をタップし、刺さった位置(mm)をそのまま記録する。数字・ダブル/トリプルは位置から自動判定。
   ダーツには pt:{x,y}（ボード中心が0、右と下が＋、単位mm）と aim（狙い）を付ける。オン/オフは DB.settings.boardTap（既定オフ）。
   外すときは、このブロックと「BT」「btPadHTML / btStatsHTML / setBoardTap」の参照
   （カウントアップの入力画面・結果の内訳・分析のミスの傾向・setAnalysis）を消せばよい */
const BT_R_SOFT = { ib: 6.5, ob: 16.3, t1: 92.4, t2: 106.4, d1: 155.9, d2: 170 };   // ソフトボード（実物の写真とボード画像から。トリプル・ダブルの帯が広い）
const BT_R_HARD = { ib: 6.35, ob: 15.9, t1: 99, t2: 107, d1: 162, d2: 170 };         // ハードボード（公式寸法）
let BT_FORCE_STEEL = null;           // 結果画面・分析など、プレイ中でない描画でソフト/ハードを指定するとき
function btSteelCtx() { return BT_FORCE_STEEL != null ? BT_FORCE_STEEL : !!(G ? G.steel : STEEL); }
const BT_R = {};
['ib', 'ob', 't1', 't2', 'd1', 'd2'].forEach(k => Object.defineProperty(BT_R, k, { get: () => (btSteelCtx() ? BT_R_HARD : BT_R_SOFT)[k] }));
const BT_AIMS = ['T20', 'T19', 'T18', 'T17', 'T16', 'T15', 'BULL'];
let BT_FULL = false;          // ボード入力を全画面で開いているか（ラウンド確定で閉じる）
function setBoardTap(on) { DB.settings.boardTap = !!on; BT_FULL = !!on; btResetView(); if (on) DB.settings.analysisMode = false; AP = null; saveDB(); render(); }
function btOpen() { BT_FULL = true; btResetView(); render(); }
function btClose() { BT_FULL = false; render(); }
function btConfirm() {
  if (!G || G.fin || (G.type !== 'cri' && G.darts.length - (G.confirmed || 0) !== 3)) return;
  const cri = G.type === 'cri';
  if (cri) btResetView();                             // 次のラウンドは狙いが変わるので既定の表示に戻す（描き直しの前に戻しておく）。全画面のまま次のラウンドを入力できる
  confirmRound();      // クリケットCUは3本に満たなくても確定でき、空きはMISS
  if (!G || G.fin) { BT_FULL = false; return; }      // ゲーム終了（結果画面）やキャンセルでは全画面を閉じる
}
function setBoardAim(v) { DB.settings.boardAim = v; saveDB(); render(); }
/* 全画面ボードの表示範囲（中心 cx,cy と片側の幅 h、単位mm）。開くたびに既定の表示（少しだけ拡大）へ戻す。
   2本指のピンチで拡大・縮小、拡大中は1本指のドラッグで移動、指を動かさずに離したらその位置を入力（PCはホイールで拡大縮小） */
const BT_WHOLE = 190;        // 数字リング（外周の番号）がちょうど収まる、縮小しきった全体表示のサイズ
const BT_DEFAULT_H = 165;    // アプリ既定の表示サイズ（ユーザーが既定を設定していないときに使う）。番号が欠けない範囲ではっきり拡大
/* 既定の表示はユーザーが設定できる（DB.settings.btDefaultView={cx,cy,h}）。
   開くたび・次のラウンドに進むたびにこの既定表示へ戻る */
function btUserDefault() { return DB.settings.btDefaultView; }
let BT_VIEW = { cx: 0, cy: 0, h: BT_DEFAULT_H };
const BT_GES = { pts: new Map(), moved: false, pinched: false, start: null, pinch: null };
function btResetView() { const d = btUserDefault(); BT_VIEW = d ? { cx: d.cx, cy: d.cy, h: d.h } : { cx: 0, cy: 0, h: BT_DEFAULT_H }; }
function btWholeView() { BT_VIEW = { cx: 0, cy: 0, h: BT_WHOLE }; }   // 「全体」ボタン: 数字リングぎりぎりまでの全体表示
/* 今の表示（ピンチ/ドラッグで拡大・移動した状態）を既定表示として保存する */
function btSaveDefaultView() {
  DB.settings.btDefaultView = { cx: BT_VIEW.cx, cy: BT_VIEW.cy, h: BT_VIEW.h };
  saveDB();
  render();
  alert('今の表示を既定にしました。次にボード入力を開いたときも、この拡大率・位置で表示します。');
}
function btClearDefaultView() {
  delete DB.settings.btDefaultView;
  saveDB();
  btResetView();
  render();
  alert('既定の表示をアプリの初期設定に戻しました。');
}
function btVB() { const v = BT_VIEW, f = x => x.toFixed(2); return `${f(v.cx - v.h)} ${f(v.cy - v.h)} ${f(v.h * 2)} ${f(v.h * 2)}`; }
function btClampView() {
  const v = BT_VIEW;
  v.h = Math.max(20, Math.min(BT_WHOLE, v.h));
  const lim = BT_WHOLE - v.h;
  v.cx = Math.max(-lim, Math.min(lim, v.cx)); v.cy = Math.max(-lim, Math.min(lim, v.cy));
}
function btBox(svg) { const r = svg.getBoundingClientRect(); return { m: Math.min(r.width, r.height), x0: r.left + r.width / 2, y0: r.top + r.height / 2 }; }
function btApplyView(svg) { btClampView(); svg.setAttribute('viewBox', btVB()); }
function btPD(ev) {
  const svg = ev.currentTarget;
  try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* 取れない環境では無視 */ }
  BT_GES.pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (BT_GES.pts.size === 1) {
    Object.assign(BT_GES, { moved: false, pinched: false, start: { x: ev.clientX, y: ev.clientY, cx: BT_VIEW.cx, cy: BT_VIEW.cy } });
  } else if (BT_GES.pts.size === 2) {
    const [a, b] = [...BT_GES.pts.values()], b0 = btBox(svg), s = BT_VIEW.h * 2 / b0.m;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    BT_GES.pinched = true;
    BT_GES.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, h0: BT_VIEW.h, bx: BT_VIEW.cx + (mx - b0.x0) * s, by: BT_VIEW.cy + (my - b0.y0) * s };
  }
}
function btPM(ev) {
  if (!BT_GES.pts.has(ev.pointerId)) return;
  BT_GES.pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  const svg = ev.currentTarget, b0 = btBox(svg);
  if (BT_GES.pts.size >= 2 && BT_GES.pinch) {
    const [a, b] = [...BT_GES.pts.values()], p = BT_GES.pinch;
    BT_VIEW.h = p.h0 * p.d0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1);
    btClampView();
    const s = BT_VIEW.h * 2 / b0.m;      // 指の間の点がボード上の同じ位置に留まるように中心を動かす
    BT_VIEW.cx = p.bx - ((a.x + b.x) / 2 - b0.x0) * s;
    BT_VIEW.cy = p.by - ((a.y + b.y) / 2 - b0.y0) * s;
    btApplyView(svg);
    return;
  }
  const st = BT_GES.start;
  if (!st || BT_GES.pinched) return;
  const dx = ev.clientX - st.x, dy = ev.clientY - st.y;
  if (!BT_GES.moved && Math.hypot(dx, dy) > 8) BT_GES.moved = true;
  if (BT_GES.moved && BT_VIEW.h < BT_WHOLE) {
    const s = BT_VIEW.h * 2 / b0.m;
    BT_VIEW.cx = st.cx - dx * s; BT_VIEW.cy = st.cy - dy * s;
    btApplyView(svg);
  }
}
function btPU(ev, cancel) {
  if (!BT_GES.pts.has(ev.pointerId)) return;
  BT_GES.pts.delete(ev.pointerId);
  if (BT_GES.pts.size) return;
  const tap = !cancel && !BT_GES.moved && !BT_GES.pinched;
  BT_GES.start = null; BT_GES.pinch = null;
  if (tap) btTapAt(ev.currentTarget, ev.clientX, ev.clientY);
  else if (BT_GES.pinched || BT_GES.moved) render();       // 点や印の大きさを今の拡大率に合わせて描き直す
}
function btWheel(ev) {
  ev.preventDefault();
  const svg = ev.currentTarget, b0 = btBox(svg), s0 = BT_VIEW.h * 2 / b0.m;
  const bx = BT_VIEW.cx + (ev.clientX - b0.x0) * s0, by = BT_VIEW.cy + (ev.clientY - b0.y0) * s0;
  BT_VIEW.h *= Math.exp(ev.deltaY * 0.0015);
  btClampView();
  const s = BT_VIEW.h * 2 / b0.m;
  BT_VIEW.cx = bx - (ev.clientX - b0.x0) * s; BT_VIEW.cy = by - (ev.clientY - b0.y0) * s;
  btApplyView(svg);
}
/* クリケットCUはラウンドごとの狙い（R1=20 … R6=15、R7=BULL）に自動設定。R8（全対象）だけは選んだ狙い */
function btCriTgt() { return G && G.type === 'cri' && !G.fin ? CRI_TGT[Math.min(Math.floor((G.confirmed || 0) / 3), 7)] : null; }
function btAim() {
  const t = btCriTgt();
  if (t === 25) return 'BULL';
  if (t) return 'T' + t;
  return BT_AIMS.includes(DB.settings.boardAim) ? DB.settings.boardAim : ((G ? G.steel : STEEL) ? 'T20' : 'BULL');
}
function btAimXY(aim) {
  if (aim === 'BULL') return [0, 0];
  const a = BOARD_ORDER.indexOf(+aim.slice(1)) * 18 * Math.PI / 180, r = (BT_R.t1 + BT_R.t2) / 2;
  return [r * Math.sin(a), -r * Math.cos(a)];
}
function btClassify(x, y) {
  const r = Math.hypot(x, y);
  if (r <= BT_R.ib) return { seg: 25, mult: 2 };
  if (r <= BT_R.ob) return { seg: 25, mult: 1 };
  if (r > BT_R.d2) return { seg: 0, mult: 0 };
  const deg = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
  const seg = BOARD_ORDER[Math.floor(((deg + 9) % 360) / 18)];
  return { seg, mult: r >= BT_R.t1 && r <= BT_R.t2 ? 3 : r >= BT_R.d1 ? 2 : 1 };
}
function btHitOn(d, aim) { const r = d.real || d; return aim === 'BULL' ? r.seg === 25 : r.seg === +aim.slice(1) && r.mult === 3; }
function btTapAt(svg, cx, cy) {
  const ft = ftbActive();      // フリースローのボード入力
  if (ft ? FTB_CUR.length >= 3 : (!G || G.fin || (G.type !== 'cu' && G.type !== 'cri') || G.darts.length - (G.confirmed || 0) >= 3)) return;
  const p = svg.createSVGPoint();
  p.x = cx; p.y = cy;
  const q = p.matrixTransform(svg.getScreenCTM().inverse());
  let x = q.x, y = q.y, c, hole = null;
  if (btBitMode()) {                       // β2: 一番近いビットに吸着し、そのビットの数字で入力
    hole = btNearestHole(x, y);
    if (hole) { x = hole.x; y = hole.y; c = { seg: hole.seg, mult: hole.mult }; } else c = { seg: 0, mult: 0 };
  } else c = btClassify(x, y);
  const extra = { pt: { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }, aim: btAim(), ...(hole ? { bit: hole.i } : {}) };
  if (ft) { ftbTap(c, extra); return; }
  const t = btCriTgt();
  if (t != null) {      // クリケットCU: そのラウンドの狙い以外はMISS扱い（実際に刺さった場所は real に残す）
    const ok = t === 25 ? c.seg === 25 : t === 0 ? (c.seg === 25 || (c.seg >= 15 && c.seg <= 20)) : c.seg === t;
    if (!ok) { hit(0, 0, Object.assign(extra, { real: { seg: c.seg, mult: c.mult } })); return; }
  }
  hit(c.seg, c.mult, extra);
}
/* ===== ボード入力β2（ビット入力） =====
   ソフトボードの穴（ビット）を実物の写真から検出して数え、位置をそのまま再現する（約1.2万個）。タップした場所に一番近いビットへ吸着して入力する。
   数え方: 写真を画像処理して穴を検出し、輪ごとに実測した座標を BT_PAT に持つ（ブルは写真の中心から(x右,y下)mm、
   セグメントは 中心からの距離 r と 帯の中心線からのずれ s(mm・時計回りが＋) で、20セグメントすべてに同じ並びを回転して置く）。
   インブル 22（中心1+7+14） / アウターブル 122 / 1セグメントあたり: 内側シングル158・トリプル59・外側シングル290・ダブル100（計607） / 合計 12,284
   スティール（ハードボード）にはビットがないので従来どおり自由な位置で入力。設定 DB.settings.boardBits（ソフトの既定はオン） */
const BT_PAT = {
  is: [[86.8,-10.8],[84.4,-10.6],[81.9,-10],[79.4,-9.6],[76.9,-9.2],[74.4,-8.8],[87.1,-8.4],[71.9,-8.4],[85,-8.2],[69.5,-8.1],[82.5,-7.6],[67,-7.7],[79.9,-7.3],[64.6,-7.3],[77.4,-7],[62.1,-7],[74.9,-6.4],[87.4,-6],[59.6,-6.5],[72.4,-6.1],[85.3,-5.8],[57.3,-6.2],[70,-5.8],[54.8,-5.8],[82.8,-5.1],[67.5,-5.3],[52.4,-5.4],[80.3,-4.9],[65,-5],[77.8,-4.7],[50,-5],[62.6,-4.7],[47.6,-4.6],[75.3,-4],[87.7,-3.6],[60.1,-4],[72.8,-3.8],[45.2,-4.3],[85.6,-3.5],[57.6,-3.8],[70.3,-3.6],[42.7,-3.9],[55.1,-3.6],[40.3,-3.5],[83.2,-2.5],[67.8,-2.7],[80.5,-2.4],[37.9,-3.2],[78,-2.4],[52.7,-2.8],[65.3,-2.5],[50.3,-2.6],[62.8,-2.4],[35.6,-2.8],[47.8,-2.5],[33.1,-2.4],[87.8,-1.1],[73,-1.3],[75.6,-1.3],[85.7,-1.1],[30.8,-2.1],[45.7,-1.7],[60.3,-1.4],[70.5,-1.2],[55.3,-1.3],[57.9,-1.3],[28.4,-1.7],[43.4,-1.4],[41.1,-1.3],[38.8,-1.2],[26.1,-1.3],[78.1,0],[80.7,0],[83.2,0],[65.4,-0.1],[68,-0.1],[62.9,-0.1],[50.4,-0.1],[52.9,-0.1],[47.9,-0.1],[34.3,-0.1],[36.7,-0.1],[32,-0.1],[29.6,0],[23.8,0],[87.9,1.3],[18.4,-0.1],[21,0],[85.8,1.2],[70.5,1.1],[73.1,1.2],[75.6,1.3],[55.4,1.1],[57.9,1.2],[60.4,1.3],[38.8,1.1],[41.1,1.1],[43.4,1.2],[45.7,1.5],[26.1,1.3],[78.1,2.4],[80.7,2.5],[83.3,2.5],[62.9,2.3],[28.5,1.7],[65.4,2.4],[68,2.6],[47.9,2.3],[30.8,2.1],[50.4,2.5],[52.9,2.7],[33.2,2.4],[85.8,3.6],[35.6,2.8],[87.9,3.8],[70.5,3.5],[73,3.7],[75.5,3.9],[38,3.2],[55.3,3.5],[57.8,3.7],[40.4,3.5],[60.3,4],[42.8,3.9],[78.1,4.7],[62.8,4.7],[80.7,4.9],[45.2,4.3],[83.2,5.1],[65.3,4.9],[47.7,4.7],[67.8,5.2],[50.2,5.1],[85.8,5.9],[52.6,5.5],[70.3,5.9],[87.9,6.2],[72.8,6.2],[55,5.9],[75.4,6.5],[57.5,6.3],[59.9,6.7],[77.9,7.1],[62.4,7.1],[80.5,7.4],[64.9,7.4],[83.1,7.7],[67.4,7.8],[85.6,8.3],[69.9,8.2],[87.8,8.7],[72.4,8.6],[75,9],[77.5,9.5],[80.1,9.9],[82.6,10.3],[85.2,10.7],[87.5,11.1]],
  tr: [[103.1,-13.9],[100.8,-13.5],[98.4,-13.2],[96,-12.8],[94,-12.4],[103.5,-11.4],[101.2,-11],[98.9,-10.7],[96.5,-10.4],[94.2,-10.1],[103.9,-9.2],[101.6,-8.6],[99.2,-8.4],[96.8,-7.9],[94.3,-7.6],[104.2,-6.9],[101.9,-6.2],[99.5,-6],[97.2,-5.3],[94.5,-5.1],[104.4,-4.6],[102.1,-3.8],[99.7,-3.7],[97.4,-2.7],[94.7,-2.6],[104.6,-2.4],[99.9,-1.3],[102.2,-1.3],[104.7,-0.1],[97.5,-0.1],[94.8,-0.1],[100,1.1],[102.4,1.1],[104.9,2.2],[94.9,2.5],[97.6,2.5],[100,3.5],[102.4,3.6],[104.9,4.5],[94.9,5],[97.6,5.1],[100,5.9],[102.4,6],[104.9,6.8],[94.8,7.5],[97.6,7.7],[100,8.3],[102.4,8.5],[104.8,9.1],[94.7,10.1],[97.5,10.3],[99.8,10.7],[102.3,10.9],[104.6,11.5],[94.6,12.5],[97.1,12.9],[99.7,13.3],[102.1,13.6],[104.5,13.8]],
  os: [[149.4,-19.8],[146.9,-19.5],[144.5,-19.1],[142.4,-18.7],[140,-18.4],[137.8,-18.1],[149.7,-17.5],[147.4,-17.4],[135.4,-17.6],[133,-17.2],[144.9,-16.8],[130.7,-16.8],[142.8,-16.5],[128.5,-16.5],[140.4,-16.3],[126.1,-16.3],[138.2,-15.8],[150,-15.4],[123.9,-15.8],[135.8,-15.4],[147.7,-15.2],[121.5,-15.6],[145.3,-14.6],[133.4,-15.1],[119.4,-15.2],[116.9,-14.8],[143.1,-14.3],[131.1,-14.5],[140.7,-14.1],[114.5,-14.6],[128.9,-14.3],[112.3,-14.3],[126.4,-14],[138.5,-13.6],[110,-13.9],[150.3,-13.1],[147.9,-13],[124.3,-13.5],[136.1,-13.2],[121.8,-13.3],[133.7,-12.9],[119.6,-12.9],[145.6,-12.3],[143.4,-12.2],[117.2,-12.6],[131.3,-12.3],[140.9,-11.9],[129.1,-12.1],[114.8,-12.3],[126.7,-11.9],[138.8,-11.3],[150.6,-10.9],[112.6,-11.9],[110.4,-11.7],[124.5,-11.4],[148.2,-10.8],[136.4,-11],[122.1,-11.1],[134,-10.9],[145.8,-10.1],[143.6,-10],[119.9,-10.5],[131.6,-10],[117.4,-10.3],[141.2,-9.7],[115.1,-10.1],[129.4,-9.9],[126.9,-9.8],[139,-9.1],[110.6,-9.6],[150.8,-8.6],[112.9,-9.6],[124.7,-9.1],[136.6,-8.8],[148.4,-8.6],[122.3,-8.9],[134.2,-8.7],[143.9,-7.7],[146.1,-7.8],[141.4,-7.6],[117.7,-8],[120.1,-8.1],[131.8,-7.8],[115.2,-7.9],[129.5,-7.7],[127.1,-7.6],[110.8,-7.4],[139.2,-6.8],[151,-6.5],[148.6,-6.4],[113.1,-7.2],[124.9,-6.9],[136.8,-6.6],[134.3,-6.5],[122.5,-6.7],[144,-5.5],[146.2,-5.5],[129.7,-5.6],[131.9,-5.6],[141.5,-5.4],[120.3,-5.8],[117.8,-5.7],[115.4,-5.6],[127.3,-5.4],[139.4,-4.5],[151.2,-4.2],[111,-5.3],[148.7,-4.2],[125.1,-4.6],[134.5,-4.4],[136.9,-4.4],[113.2,-4.8],[122.6,-4.5],[144.2,-3.3],[146.4,-3.3],[141.7,-3.2],[120.4,-3.5],[132.1,-3.3],[129.8,-3.3],[115.5,-3.3],[118,-3.4],[127.4,-3.2],[111,-3.2],[151.3,-2],[139.5,-2.2],[148.9,-2],[137,-2.1],[125.2,-2.3],[134.6,-2.1],[122.8,-2.2],[113.4,-2.4],[144.3,-1],[146.5,-1],[141.8,-0.9],[130,-1],[132.2,-1],[120.5,-1.1],[127.5,-1],[115.6,-1.1],[118.1,-1.1],[111.1,-1],[139.6,0.1],[149,0.2],[151.4,0.2],[134.7,0.1],[137.1,0.1],[122.8,0],[125.2,0],[113.3,0],[141.9,1.2],[144.4,1.2],[146.6,1.3],[130,1.2],[132.2,1.2],[127.5,1.2],[120.5,1.2],[115.6,1.2],[118.1,1.2],[111.1,1.2],[149,2.4],[151.4,2.5],[134.7,2.3],[137.2,2.4],[139.7,2.4],[122.8,2.3],[125.3,2.3],[113.4,2.5],[141.9,3.5],[144.4,3.5],[146.6,3.6],[127.5,3.4],[130,3.4],[132.3,3.5],[115.6,3.5],[118,3.5],[111.1,3.3],[120.5,3.6],[149,4.7],[151.5,4.8],[134.7,4.5],[137.2,4.6],[139.6,4.7],[122.8,4.6],[125.2,4.7],[113.3,4.9],[141.9,5.6],[144.4,5.8],[146.6,5.9],[127.5,5.6],[130,5.7],[132.2,5.8],[111,5.5],[115.5,5.7],[118,5.9],[120.5,6],[149,6.9],[151.4,7],[134.7,6.7],[137.2,6.9],[139.6,7.1],[122.7,6.9],[125.2,7],[141.9,7.9],[144.4,8.1],[113.1,7.3],[127.4,7.8],[146.6,8.2],[129.9,8],[132.2,8.1],[111,7.7],[115.4,8],[117.9,8.2],[120.4,8.4],[149,9.1],[151.5,9.3],[134.6,9],[137.1,9.2],[139.6,9.4],[122.6,9.1],[125.1,9.3],[141.8,10.2],[144.3,10.4],[127.3,10.1],[146.5,10.5],[113,9.8],[129.8,10.3],[110.8,9.9],[132,10.5],[115.3,10.3],[117.7,10.6],[149,11.3],[120.2,10.8],[134.5,11.2],[151.3,11.5],[137,11.4],[139.5,11.8],[122.5,11.5],[124.9,11.7],[141.7,12.4],[144.2,12.6],[127.2,12.3],[146.4,12.8],[110.6,12.1],[129.6,12.5],[112.9,12.2],[131.9,12.8],[115.1,12.6],[148.9,13.6],[117.5,12.9],[134.4,13.5],[151.2,13.8],[120,13.2],[136.9,13.7],[122.3,13.7],[139.3,14.1],[124.8,14],[141.6,14.7],[127,14.5],[144,14.9],[110.3,14.2],[146.3,15.1],[129.5,14.8],[131.7,15.1],[112.7,14.7],[114.9,15],[148.7,15.9],[117.4,15.3],[134.2,15.7],[151.1,16.1],[136.7,16],[119.8,15.6],[139.1,16.4],[122.1,16],[124.5,16.3],[141.4,16.9],[126.8,16.8],[143.9,17.2],[146,17.5],[129.3,17.1],[131.5,17.4],[148.6,18.1],[134,17.9],[150.9,18.4],[136.4,18.3],[138.9,18.8],[141.1,19.2],[143.6,19.5],[145.8,19.8],[148.3,20.4],[150.8,20.5]],
  db: [[166,-23.3],[163.3,-22.9],[161,-22.7],[158.6,-22.3],[166.4,-20.9],[163.8,-20.6],[161.5,-20.3],[159.1,-20],[166.7,-18.4],[164.2,-18.1],[161.8,-17.9],[159.4,-17.6],[167.1,-16],[164.5,-15.8],[162.1,-15.6],[159.8,-15.3],[157.4,-15],[167.4,-13.5],[164.8,-13.3],[162.4,-13.2],[160,-13],[157.6,-12.7],[167.7,-11],[165.1,-10.9],[162.7,-10.8],[160.3,-10.6],[157.7,-10.4],[168,-8.6],[165.3,-8.4],[162.9,-8.3],[160.5,-8.2],[157.8,-8],[168.2,-6.1],[165.6,-6],[163.1,-5.9],[160.7,-5.8],[158,-5.7],[168.3,-3.6],[165.7,-3.5],[160.9,-3.5],[163.3,-3.5],[158.1,-3.3],[168.5,-1.1],[163.5,-1.1],[165.9,-1.1],[161.1,-1],[158.2,-1],[163.6,1.4],[166,1.4],[168.6,1.4],[158.3,1.4],[161.1,1.4],[158.4,3.7],[161.2,3.8],[163.6,3.8],[166.1,3.9],[168.7,3.9],[158.4,6.1],[161.2,6.2],[163.7,6.3],[166.1,6.3],[168.8,6.5],[158.4,8.4],[161.2,8.6],[163.7,8.7],[166.1,8.8],[168.8,9],[158.4,10.8],[161.2,11],[163.7,11.2],[166.1,11.3],[168.7,11.5],[158.3,13.2],[161.1,13.4],[163.6,13.6],[166,13.8],[168.7,14],[158.2,15.6],[161,15.9],[163.5,16.1],[165.9,16.3],[168.6,16.6],[158,17.9],[160.9,18.3],[163.4,18.6],[165.8,18.8],[168.5,19.1],[157.9,20.4],[160.7,20.7],[163.2,21.1],[165.6,21.4],[168.3,21.7],[157.7,22.8],[160.4,23.2],[162.9,23.5],[165.3,23.8],[168,24],[155.9,-22],[156.3,-19.7],[156.6,-17.4]],
  ob: [[-1,-14.2],[1.3,-14.2],[-3.4,-13.9],[3.6,-13.8],[-5.6,-13.1],[5.8,-13.1],[-1.1,-12.3],[1.2,-12.3],[-7.6,-12],[-3.3,-12],[7.9,-12],[3.4,-11.9],[-5.4,-11.1],[5.5,-11.1],[-9.5,-10.6],[0.1,-10.5],[9.7,-10.5],[-2.3,-10.3],[2.4,-10.3],[-7.3,-10],[7.5,-9.9],[-4.4,-9.5],[4.6,-9.5],[-11.1,-8.9],[11.3,-8.8],[-1.2,-8.6],[1.3,-8.6],[-9,-8.5],[-6.4,-8.3],[9.1,-8.4],[6.5,-8.3],[-3.5,-7.9],[3.6,-7.9],[-12.4,-7],[12.6,-6.8],[-10.4,-6.7],[-8.1,-6.7],[-5.5,-6.7],[5.6,-6.6],[8.2,-6.6],[10.5,-6.6],[-13.4,-4.9],[-7.1,-4.8],[-9.4,-4.7],[7.2,-4.8],[13.5,-4.7],[-11.5,-4.7],[9.4,-4.7],[11.5,-4.6],[-8.2,-2.7],[-14,-2.6],[-12.1,-2.5],[-10.2,-2.6],[8.2,-2.5],[10.2,-2.5],[14.1,-2.4],[12.2,-2.4],[-14.3,-0.2],[-12.3,-0.2],[-10.5,-0.2],[-8.6,-0.3],[8.5,-0.2],[10.4,-0.1],[12.4,-0.1],[14.3,-0.1],[-12.2,2],[-10.2,2.1],[-8.3,2.1],[-14.1,2.1],[10.2,2.2],[12.1,2.2],[8.1,2.3],[14.1,2.3],[-11.6,4.2],[-9.5,4.3],[-7.3,4.4],[-13.6,4.4],[9.4,4.4],[11.5,4.4],[7.2,4.5],[13.5,4.6],[-5.7,6.2],[-10.6,6.3],[-8.3,6.3],[5.5,6.3],[8.2,6.4],[10.5,6.4],[-12.7,6.6],[12.6,6.7],[-3.6,7.6],[3.5,7.6],[-6.7,8],[6.5,8.1],[-9.3,8.2],[-1.3,8.3],[1.1,8.3],[9.1,8.3],[-11.4,8.6],[11.3,8.7],[-4.7,9.3],[4.5,9.3],[-7.6,9.7],[7.4,9.8],[-2.4,10.1],[2.2,10.1],[-9.8,10.4],[-0.1,10.4],[9.7,10.5],[-5.7,10.9],[5.5,11],[-8,11.8],[-3.5,11.8],[3.3,11.9],[7.8,12],[-1.2,12.3],[1.1,12.3],[-5.9,13],[5.7,13.1],[-3.7,13.8],[3.4,13.8],[-1.3,14.2],[1.1,14.2]]
};
let BT_HOLES = null;
function btHoles() {
  if (BT_HOLES) return BT_HOLES;
  const H = [];
  const add = (x, y, seg, mult) => H.push({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, seg, mult });
  const polar = (r, deg) => [r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)];
  add(0, 0, 25, 2);                                                     // インブル: 中心1 + 7 + 14
  for (let k = 0; k < 7; k++) { const [x, y] = polar(2.3, k * 360 / 7); add(x, y, 25, 2); }
  for (let k = 0; k < 14; k++) { const [x, y] = polar(4.6, k * 360 / 14); add(x, y, 25, 2); }
  BT_PAT.ob.forEach(([x, y]) => add(x, y, 25, 1));                      // アウターブル
  const seg = (list, mult) => BOARD_ORDER.forEach((n, i) => list.forEach(([r, s]) => {
    const [x, y] = polar(Math.hypot(r, s), i * 18 + Math.atan2(s, r) * 180 / Math.PI);
    add(x, y, n, mult);
  }));
  seg(BT_PAT.is, 1); seg(BT_PAT.tr, 3); seg(BT_PAT.os, 1); seg(BT_PAT.db, 2);
  H.forEach((h, i) => { h.i = i; });
  return BT_HOLES = H;
}
function btBitMode() { return !(G ? G.steel : STEEL) && DB.settings.boardBits !== false; }
function toggleBoardBits() { DB.settings.boardBits = DB.settings.boardBits === false; saveDB(); render(); }
function btNearestHole(x, y) {
  if (Math.hypot(x, y) > BT_R.d2 + 1.5) return null;          // ボードの外はMISS
  let best = null, bd = Infinity;
  for (const h of btHoles()) { const d = (h.x - x) ** 2 + (h.y - y) ** 2; if (d < bd) { bd = d; best = h; } }
  return best;
}
/* ビットの図は大きい（約1.2万個）ので、ページに1度だけ定義して <use> で使い回す（タップのたびに作り直さない） */
function btHolesUse() {
  if (!document.getElementById('btdefs')) {
    const d = btHoles().map(h => `M${h.x.toFixed(1)} ${h.y.toFixed(1)}h0`).join('');
    document.body.insertAdjacentHTML('beforeend', `<svg id="btdefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="btholes" d="${d}" fill="none" stroke-linecap="round"/></defs></svg>`);
  }
  return `<g pointer-events="none"><use href="#btholes" stroke="#fff" stroke-opacity=".22" stroke-width="2.3"/><use href="#btholes" stroke="#000" stroke-opacity=".75" stroke-width="2"/></g>`;   // 明るいふち＋黒い穴（黒い部分でも見える）
}

/* ボードの図（1単位=1mm、中心が原点）。線の太さは拡大しても変わらない */
const BT_COLORS = {
  soft: { bg: '#141414', lt: '#e4e4e4', dk: '#1b1b1b', ringLt: '#2f5fd0', ringDk: '#d0312d', ob: '#d0312d', ib: '#151515', num: '#f2f2f2', line: '#3a3a3a' },
  hard: { bg: '#0b101b', lt: '#d8cfb4', dk: '#1e2433', ringLt: '#2d7a4a', ringDk: '#b23a33', ob: '#2d7a4a', ib: '#b23a33', num: '#c9d3e6', line: '#0f1522' },
};
function btBoardShapes(numbers, steel) {
  const C = BT_COLORS[steel ? 'hard' : 'soft'];
  const P = (r, deg) => { const a = deg * Math.PI / 180; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)]; };
  const ring = (r1, r2, a1, a2, fill) => {
    const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(r1, a2), [x4, y4] = P(r1, a1);
    return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${fill}" stroke="${C.line}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  };
  let s = `<circle r="${BT_R.d2 + 18}" fill="${C.bg}"/>`;
  BOARD_ORDER.forEach((n, i) => {
    const a1 = i * 18 - 9, a2 = i * 18 + 9, odd = i % 2;
    const single = odd ? C.lt : C.dk, band = odd ? C.ringLt : C.ringDk;
    s += ring(BT_R.t2, BT_R.d1, a1, a2, single) + ring(BT_R.ob, BT_R.t1, a1, a2, single);
    s += ring(BT_R.t1, BT_R.t2, a1, a2, band) + ring(BT_R.d1, BT_R.d2, a1, a2, band);
    if (numbers) { const [tx, ty] = P(BT_R.d2 + 10, i * 18); s += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" fill="${C.num}" pointer-events="none">${n}</text>`; }
  });
  s += `<circle r="${BT_R.ob}" fill="${C.ob}" stroke="${C.line}" stroke-width="1" vector-effect="non-scaling-stroke"/><circle r="${BT_R.ib}" fill="${C.ib}" stroke="${C.line}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  return s;
}
function btAimMark(aim, r) {
  const [x, y] = btAimXY(aim), f = v => v.toFixed(1);
  return `<g pointer-events="none"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="#4f8cff" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <path d="M${f(x - r * 1.7)} ${f(y)}h${f(r * 3.4)}M${f(x)} ${f(y - r * 1.7)}v${f(r * 3.4)}" stroke="#4f8cff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g>`;
}
/* 狙いの選択・拡大の切り替え・このゲーム（フリースローは今日）の距離 */
function btAimRowHTML(full, statDarts = G.darts, statLabel = 'このゲーム') {
  const aim = btAim(), t = btCriTgt();
  const st = btStats(statDarts).find(o => o.aim === aim);
  const aimCtl = t ? `<b class="btauto">${aim}</b><span class="sub">（R${Math.floor((G.confirmed || 0) / 3) + 1}の狙い・自動${t === 0 ? '。全対象のラウンドなので狙いは選べます' : ''}）</span>${t === 0 ? `<select onchange="setBoardAim(this.value)">${BT_AIMS.map(a => `<option${a === aim ? ' selected' : ''}>${a}</option>`).join('')}</select>` : ''}`
    : `<select onchange="setBoardAim(this.value)">${BT_AIMS.map(a => `<option${a === aim ? ' selected' : ''}>${a}</option>`).join('')}</select>`;
  return `<div class="btaim"><span>狙い</span>${aimCtl}
      ${full ? `<button class="btn small btzoom" onclick="btWholeView();render()">⤢ 全体</button>` : ''}
      ${full ? `<button class="btn small btzoom" onclick="btSaveDefaultView()">📌 今の表示を既定に</button>` : ''}
      ${full && btUserDefault() ? `<button class="btn small btzoom" onclick="btClearDefaultView()">✕ 既定を解除</button>` : ''}
      ${full && !(G ? G.steel : STEEL) ? `<button class="btn small btzoom${btBitMode() ? ' on' : ''}" onclick="toggleBoardBits()">● ビット${btBitMode() ? 'ON' : 'OFF'}（β2）</button>` : ''}
      <span class="sub">${full ? '2本指で拡大・縮小／拡大中は1本指で移動。' + (btBitMode() ? 'タップした場所に一番近いビットに入ります。' : '') : ''}${st ? `${statLabel}: 平均距離 <b>${st.dist.toFixed(1)}</b>mm・ばらつき <b>${st.spread.toFixed(1)}</b>mm` : '刺さった位置をタップ（ボードの外はMISS）'}</span></div>`;
}
/* ボードの図。input=true ならタップで入力、false なら見るだけ（タップで全画面を開く）。
   darts / cur（今のラウンド番号）/ open（全画面を開く処理）はフリースローのボード入力で差し替える */
function btBoardSVG(input, darts = G.darts, cur = Math.floor((G.confirmed || 0) / 3), open = 'btOpen()') {
  const aim = btAim();
  const k = input ? BT_VIEW.h / BT_WHOLE : 1, f = v => v.toFixed(2);    // 拡大しても点や印の見た目の大きさをそろえる
  const dots = darts.map((d, i) => !d.pt ? '' : Math.floor(i / 3) === cur
    ? `<circle cx="${d.pt.x}" cy="${d.pt.y}" r="${f(4.5 * k)}" fill="#f4b63f" stroke="#111" stroke-width="1.2" vector-effect="non-scaling-stroke"/><text x="${d.pt.x}" y="${f(d.pt.y - 8 * k)}" text-anchor="middle" font-size="${f(10 * k)}" font-weight="800" fill="#f4b63f" stroke="#111" stroke-width=".4" vector-effect="non-scaling-stroke">${i % 3 + 1}</text>`
    : `<circle cx="${d.pt.x}" cy="${d.pt.y}" r="${f(2.8 * k)}" fill="#fff" fill-opacity=".6" stroke="#111" stroke-width=".6" vector-effect="non-scaling-stroke"/>`).join('');
  const steel = btSteelCtx();
  const holes = btBitMode() ? btHolesUse() : '';
  if (!input) return `<svg class="btboard" viewBox="${-BT_WHOLE} ${-BT_WHOLE} ${BT_WHOLE * 2} ${BT_WHOLE * 2}" onclick="${open}">${btBoardShapes(true, steel)}${holes}${btAimMark(aim, 7)}<g pointer-events="none">${dots}</g></svg>`;
  return `<svg class="btboard btinput" viewBox="${btVB()}" onpointerdown="btPD(event)" onpointermove="btPM(event)" onpointerup="btPU(event)" onpointercancel="btPU(event,true)" onwheel="btWheel(event)">${btBoardShapes(true, steel)}${holes}${btAimMark(aim, 7 * k)}<g pointer-events="none">${dots}</g></svg>`;
}
/* 通常画面の入力欄: 小さいボード（タップで全画面）と 弾かれ/戻す */
function btPadHTML() {
  return `<div class="btpad">
    ${btAimRowHTML(false)}
    <div class="btwrap btprev">${btBoardSVG(false)}<button class="btopen" onclick="btOpen()">🎯 タップして全画面で入力</button></div>
    <div class="brow" style="grid-template-columns:1fr 1fr">${bncDartBtnHTML()}<button class="undo" onclick="undoDart()">⌫ 戻す</button></div>
  </div>`;
}
/* 全画面の入力: 3投を入れて「ラウンド確定」すると閉じて通常画面に戻る */
function btFullHTML(rIdx) {
  const inRound = G.darts.slice(G.confirmed || 0), n = inRound.length;
  const cri = G.type === 'cri';
  const pts = inRound.reduce((s, d) => s + (cri ? criMark(d) : cuPoint(d, DB.settings.bullMode)), 0);
  const chips = [0, 1, 2].map(i => inRound[i] ? `<span>${cri ? criDartLabel(inRound[i]) : dartLabel(inRound[i])}</span>` : '<span class="empty">・</span>').join('');
  const ready = cri || n === 3;
  return `<div class="btfull">
    <div class="btfhead"><b>R${rIdx + 1}/8</b><span class="dartchips">${chips}</span><span class="btfpts">${n ? pts + (cri ? 'マーク' : '点') : ''}</span><button class="btn small" onclick="btClose()">✕ 閉じる</button></div>
    ${btAimRowHTML(true)}
    <div class="btwrap">${btBoardSVG(true)}</div>
    <div class="brow btfrow">${bncDartBtnHTML()}<button class="undo" onclick="undoDart()">⌫ 戻す</button>
      <button class="btconfirm${ready ? ' ready' : ''}" ${ready ? '' : 'disabled'} onclick="btConfirm()">${rIdx === 7 ? '✔ ゲーム終了（保存）' : '✔ ラウンド確定'}</button></div>
  </div>`;
}
/* 集計: 狙いごとに 平均距離・グルーピング（着弾の中心からのばらつき半径）・中心のずれ・狙いに入った率 */
function btStats(darts) {
  const by = {};
  darts.forEach(d => { if (d && d.pt && d.aim) (by[d.aim] = by[d.aim] || []).push(d); });
  return Object.entries(by).map(([aim, ds]) => {
    const [ax, ay] = btAimXY(aim), n = ds.length;
    const cx = ds.reduce((s, d) => s + d.pt.x, 0) / n, cy = ds.reduce((s, d) => s + d.pt.y, 0) / n;
    const dist = ds.reduce((s, d) => s + Math.hypot(d.pt.x - ax, d.pt.y - ay), 0) / n;
    const spread = Math.sqrt(ds.reduce((s, d) => s + (d.pt.x - cx) ** 2 + (d.pt.y - cy) ** 2, 0) / n);
    return { aim, ds, n, ax, ay, cx, cy, dist, spread, hit: ds.filter(d => btHitOn(d, aim)).length };
  }).sort((a, b) => b.n - a.n);
}
function btBiasText(dx, dy) {
  const h = Math.abs(dx) < 1 ? '' : `${dx > 0 ? '右' : '左'} ${Math.abs(dx).toFixed(1)}mm`;
  const v = Math.abs(dy) < 1 ? '' : `${dy > 0 ? '下' : '上'} ${Math.abs(dy).toFixed(1)}mm`;
  return [h, v].filter(Boolean).join('・') || 'ほぼ中心';
}
/* 1ラウンド(3本)の「レンジ」= その中で最も離れた2本の距離(mm)。ボード入力の矢が2本以上あるラウンドだけ */
function btRanges(darts) {
  const out = [];
  for (let i = 0; i + 3 <= (darts || []).length; i += 3) {
    const p = darts.slice(i, i + 3).filter(d => d && d.pt).map(d => d.pt);
    if (p.length < 2) continue;
    let m = 0;
    for (let a = 0; a < p.length; a++) for (let b = a + 1; b < p.length; b++) m = Math.max(m, Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y));
    out.push(m);
  }
  return out;
}
function btRangeHTML(ranges) {
  if (!ranges || !ranges.length) return '';
  const avg = ranges.reduce((a, b) => a + b, 0) / ranges.length;
  return `<div class="btrange">
      <div><div class="v">${avg.toFixed(1)}<small>mm</small></div><div class="l">平均レンジ（${ranges.length}R）</div></div>
      <div><div class="v" style="color:var(--green)">${Math.min(...ranges).toFixed(1)}<small>mm</small></div><div class="l">最小レンジ</div></div>
      <div><div class="v" style="color:var(--red)">${Math.max(...ranges).toFixed(1)}<small>mm</small></div><div class="l">最大レンジ</div></div>
    </div>
    <div class="sub" style="margin-bottom:10px">レンジ＝1ラウンドの3本のうち、いちばん離れた2本の距離。小さいほど3本がまとまっています。</div>`;
}
/* ブル周りの円形ヒートマップ: 中心からの距離の帯（インブル・アウターブル・ブルの外…）× 8方向で、刺さった本数を色分け */
let BT_CLIP = 0;              // clipPath の id を重複させないための番号
function btBullRings() { return [[0, BT_R.ib, 'インブル'], [BT_R.ib, BT_R.ob, 'アウターブル'], [BT_R.ob, 30, 'ブルのすぐ外'], [30, 60, '30〜60mm'], [60, 100, '60〜100mm'], [100, 200, '100mm〜']]; }
function btBullHeatHTML(ds, steel) {
  const RINGS = btBullRings();
  const cnt = RINGS.map(() => Array(8).fill(0));
  ds.forEach(d => {
    const r = Math.hypot(d.pt.x, d.pt.y), ang = (Math.atan2(d.pt.x, -d.pt.y) * 180 / Math.PI + 360) % 360;
    let ri = RINGS.findIndex(([a, b]) => r >= a && r < b);
    if (ri < 0) ri = RINGS.length - 1;
    cnt[ri][ri === 0 ? 0 : dir8(ang)]++;
  });
  let last = 1;
  cnt.forEach((row, i) => { if (row.some(c => c)) last = Math.max(last, i); });
  const R = Math.min(190, RINGS[last][1] === 200 ? 175 : RINGS[last][1]) * 1.06;
  const max = Math.max(1, ...cnt.flat());
  const col = c => `hsl(${Math.round(210 * (1 - c / max))},85%,${c === max ? 52 : 47}%)`;
  const P = (r, deg) => { const a = deg * Math.PI / 180; return [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)]; };
  const fs = (R / 13).toFixed(1);
  let cells = '', labels = '';
  RINGS.forEach(([a, b], ri) => {
    if (ri > last) return;
    const r2 = Math.min(b, R / 1.06);
    if (ri === 0) {
      if (cnt[0][0]) cells += `<circle r="${b}" fill="${col(cnt[0][0])}" fill-opacity=".85"/>`;
      if (cnt[0][0]) labels += `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="#fff" stroke="#000" stroke-width=".3">${cnt[0][0]}</text>`;
      return;
    }
    for (let k = 0; k < 8; k++) {
      const c = cnt[ri][k];
      if (!c) continue;
      const a1 = k * 45 - 22.5, a2 = k * 45 + 22.5;
      const [x1, y1] = P(r2, a1), [x2, y2] = P(r2, a2), [x3, y3] = P(a, a2), [x4, y4] = P(a, a1);
      cells += `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${a} ${a} 0 0 0 ${x4} ${y4}Z" fill="${col(c)}" fill-opacity=".85"/>`;
      const [tx, ty] = P((a + r2) / 2, k * 45);
      labels += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="#fff" stroke="#000" stroke-width=".3">${c}</text>`;
    }
  });
  let grid = '';
  RINGS.forEach(([, b], ri) => { if (ri <= last && b < R) grid += `<circle r="${b}" fill="none" stroke="rgba(255,255,255,${ri < 2 ? .9 : .35})" stroke-width="${ri < 2 ? 2 : 1}" vector-effect="non-scaling-stroke"/>`; });
  for (let k = 0; k < 8; k++) { const [x1, y1] = P(BT_R.ob, k * 45 + 22.5), [x2, y2] = P(R / 1.06, k * 45 + 22.5); grid += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,.25)" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
  for (let k = 0; k < 8; k += 2) { const [tx, ty] = P(R * 0.97, k * 45); labels += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" fill="#c9d3e6">${DIR8[k]}</text>`; }
  const sum = a => a.reduce((x, y) => x + y, 0);
  const inN = cnt[0][0], obN = sum(cnt[1]), outRows = cnt.slice(2), n = ds.length;
  const outDir = Array(8).fill(0).map((_, k) => sum(outRows.map(r => r[k])));
  const top = arr => { const m = Math.max(...arr); return m ? DIR8[arr.indexOf(m)] + `（${m}本）` : '—'; };
  return `<div class="btbull">
    <h3 style="margin:4px 0 6px">ブル周りのヒートマップ（BULL狙い ${n}本）</h3>
    <svg class="btbullsvg" viewBox="${(-R).toFixed(1)} ${(-R).toFixed(1)} ${(R * 2).toFixed(1)} ${(R * 2).toFixed(1)}">
      <defs><clipPath id="btbc${++BT_CLIP}"><circle r="${(R / 1.06).toFixed(1)}"/></clipPath></defs>
      <g opacity=".3" clip-path="url(#btbc${BT_CLIP})">${btBoardShapes(false, steel)}</g>${cells}${grid}${labels}</svg>
    <div class="btnums">
      <div>ブル率 <b>${n ? ((inN + obN) / n * 100).toFixed(0) : 0}</b>%（インブル ${inN}本・アウターブル ${obN}本）</div>
      <div>アウターブルで一番多い方向 <b>${top(cnt[1])}</b></div>
      <div>ブルを外したときに一番多い方向 <b>${top(outDir)}</b></div>
      <div>外したときの距離 <b>${['ブルのすぐ外', '30〜60mm', '60〜100mm', '100mm〜'].map((l, i) => `${l} ${sum(outRows[i])}`).join(' / ')}</b></div>
    </div>
    <div class="sub">色が赤いほど多く刺さった場所、数字はその場所の本数。太い円がインブルとアウターブルの境目です。</div>
  </div>`;
}
/* 結果画面: ボード入力で入れた全ダーツの刺さった位置を、ボード1枚にラウンド別の色で描く。
   byOrder=true（フリースローの1日分などラウンドが多いとき）は、何投目か（1〜3投目）で色分けする */
const BT_ROUND_COLORS = ['#f4b63f', '#ff6b6b', '#4fd1c5', '#b184ff', '#6bd66b', '#4f8cff', '#ff9ed2', '#ffffff'];
/* filterR（0〜2）を指定すると、byOrderのとき「その投目だけ」に絞って表示する */
function btAllDartsHTML(darts, steel, byOrder, filterR) {
  BT_FORCE_STEEL = !!steel;
  try {
    let pts = darts.map((d, i) => d && d.pt ? { x: Number(d.pt.x), y: Number(d.pt.y), r: byOrder ? i % 3 : Math.floor(i / 3) } : null)
      .filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y));   // インポートされたデータが壊れていても、数値以外はSVGに入れない
    if (byOrder && filterR != null) pts = pts.filter(p => p.r === filterR);
    const dots = pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="${BT_ROUND_COLORS[p.r % 8]}" stroke="#111" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join('');
    const out = pts.filter(p => Math.hypot(p.x, p.y) > BT_R.d2).length;
    const rounds = [...new Set(pts.map(p => p.r))].sort((a, b) => a - b);
    const legend = (byOrder && filterR != null) ? '' : rounds.map(r => `<span class="btleg"><i style="background:${BT_ROUND_COLORS[r % 8]}"></i>${byOrder ? `${r + 1}投目` : `R${r + 1}`}</span>`).join('');
    const colorNote = (byOrder && filterR != null) ? `${filterR + 1}投目だけを表示中です` : `点の色は${byOrder ? '何投目か' : 'ラウンドごと'}です`;
    return `<div class="center"><svg class="btboard btall" viewBox="${-BT_WHOLE} ${-BT_WHOLE} ${BT_WHOLE * 2} ${BT_WHOLE * 2}">${btBoardShapes(true, steel)}<g pointer-events="none">${dots}</g></svg></div>
      <div class="btlegend">${legend}</div>
      <div class="sub" style="text-align:center;margin-top:4px">ボード入力 <b>${pts.length}</b>本${out ? `（ボードの外 ${out}本）` : ''}。${colorNote}。</div>`;
  } finally { BT_FORCE_STEEL = null; }
}
function btStatsHTML(darts, steel, ranges) {
  BT_FORCE_STEEL = !!steel;
  try { return btStatsInner(darts, steel, ranges); } finally { BT_FORCE_STEEL = null; }
}
function btStatsInner(darts, steel, ranges) {
  const f = v => v.toFixed(1);
  const cards = btStats(darts).map(o => {
    const far = Math.max(...o.ds.map(d => Math.hypot(d.pt.x - o.ax, d.pt.y - o.ay)));
    const half = Math.max(30, Math.min(190, far * 1.25 + 8)), k = half / 60;
    const dots = o.ds.map(d => `<circle cx="${d.pt.x}" cy="${d.pt.y}" r="${(2.6 * k).toFixed(2)}" fill="#f4b63f" fill-opacity=".9" stroke="#111" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('');
    return `<div class="btstat">
      <svg class="btscatter" viewBox="${f(o.ax - half)} ${f(o.ay - half)} ${f(half * 2)} ${f(half * 2)}">${btBoardShapes(false, steel)}${btAimMark(o.aim, 4 * k)}
        <circle cx="${f(o.cx)}" cy="${f(o.cy)}" r="${f(Math.max(o.spread, 0.5))}" fill="none" stroke="#3dba6f" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
        ${dots}
        <path d="M${f(o.cx - 4 * k)} ${f(o.cy)}h${f(8 * k)}M${f(o.cx)} ${f(o.cy - 4 * k)}v${f(8 * k)}" stroke="#3dba6f" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
      <div class="btnums">
        <div><b>${o.aim}</b> 狙い ${o.n}本</div>
        <div>狙いまでの平均距離 <b>${f(o.dist)}</b>mm</div>
        <div>グルーピング（ばらつき半径） <b>${f(o.spread)}</b>mm</div>
        <div>着弾の中心のずれ <b>${btBiasText(o.cx - o.ax, o.cy - o.ay)}</b></div>
        <div>${o.aim}に入った率 <b>${(o.hit / o.n * 100).toFixed(0)}</b>%</div>
      </div></div>${o.aim === 'BULL' ? btBullHeatHTML(o.ds, steel) : ''}`;
  });
  const body = cards.length > 2 ? cards.slice(0, 2).join('') + `<details class="setfold"><summary>他の狙いも見る<span class="sub">（${cards.length - 2}）</span></summary>${cards.slice(2).join('')}</details>` : cards.join('');
  return btRangeHTML(ranges) + body + `<div class="sub" style="margin-top:6px">青い十字＝狙い、黄色の点＝刺さった位置、緑の十字と点線の円＝着弾の中心とばらつき（円の中に約6割の矢が入る目安）。ボード入力で入れたダーツだけが対象です。</div>`;
}

/* ===== フリースローのボード入力（ベータ） =====
   ゲームを始めていないプレイ画面（フリースロー）で、1Rずつボードの図をタップして刺さった位置を記録する。
   ラウンドを確定すると、アワード（カウントアップと同じ判定。スティールは数えない）・NO BULL（ブルが0本のラウンド）・投げたラウンドを自動で数える。
   記録: days[ds].ftb = [{ darts:[3本], steel, ts, aw:{そのRで数えたアワード}, hard（ハード盤のカウンターに入れた）, nb（NO BULLを数えた） }]。
   ここで入れたダーツはフリースローの表示だけに使い、ブル率などほかの集計には含めない。
   オン/オフは DB.settings.ftBoardTap（既定オフ。ゲームのボード入力 boardTap とは別）。入力中のラウンドは FTB_CUR（保存しない） */
let FTB_CUR = [];
let FTB_FULL = false;
function ftbOn() { return !!DB.settings.ftBoardTap; }
function ftbActive() { return PAGE === 'play' && !G && ftbOn(); }
function ftbRounds(ds) { return (DB.days[ds] && DB.days[ds].ftb) || []; }
function ftbDarts(ds, steel) { return ftbRounds(ds).filter(r => !!r.steel === !!steel).flatMap(r => r.darts || []); }
function setFtBoardTap(on) { DB.settings.ftBoardTap = !!on; FTB_FULL = !!on; btResetView(); saveDB(); render(); }
function ftbOpen() { FTB_FULL = true; btResetView(); render(); }
function ftbClose() { FTB_FULL = false; render(); }
function ftbTap(c, extra) {
  if (FTB_CUR.length >= 3) return;
  FTB_CUR.push({ seg: c.seg, mult: c.mult, ...extra });
  render();
}
/* 弾かれは1投（0点）として入れ、弾かれカウンターも＋1。「戻す」で一緒に戻す */
function ftbBounce() {
  if (FTB_CUR.length >= 3) return;
  FTB_CUR.push({ seg: 0, mult: 0, bo: 1, aim: btAim() });
  adjDayNum(todayStr(), 'bounce', 1);
}
function ftbUndo() {
  const d = FTB_CUR.pop();
  if (!d) return;
  if (d.bo) { adjDayNum(todayStr(), 'bounce', -1); return; }
  render();
}
function ftbConfirm() {
  if (!ftbActive() || FTB_CUR.length !== 3) return;
  const ds = todayStr(), darts = FTB_CUR;
  const steel = !!STEEL, hard = !steel && DB.settings.ctrMode === 'hard';
  const aw = steel ? {} : detectAwards(darts, 'cu');      // BLACK のときは detectAwards がハットも数えている
  for (const k in aw) awardApply(ds, k, aw[k], hard);
  const nb = !darts.some(d => d.seg === 25);
  if (nb) dayNumApply(ds, 'nobull', 1);
  dayNumApply(ds, 'free', 1);
  const d = day(ds);
  d.ftb = d.ftb || [];
  d.ftb.push({ darts, steel: steel ? 1 : 0, ts: Date.now(), aw, hard: hard ? 1 : 0, nb: nb ? 1 : 0 });
  FTB_CUR = [];
  btResetView();          // 次のラウンドは既定の表示から。全画面のまま続けて入力できる
  saveDB();
  render();
}
/* 直前に確定したラウンドを取り消す（そのRで数えたアワード・NO BULL・投げたラウンドも戻す） */
function ftbUndoRound() {
  const ds = todayStr(), list = ftbRounds(ds), r = list[list.length - 1];
  if (!r || !confirm(`直前に確定したラウンド（${(r.darts || []).map(dartLabel).join(' / ')}）を取り消しますか？\nそのラウンドで数えたアワード・NO BULL・投げたラウンドも戻します。`)) return;
  for (const k in (r.aw || {})) {
    const cur = (r.hard ? hardAwardsOn(ds) : countersOn(ds))[k] || 0;
    if (cur > 0) awardApply(ds, k, -Math.min(cur, r.aw[k]), !!r.hard);
  }
  if (r.nb) dayNumApply(ds, 'nobull', -1);
  dayNumApply(ds, 'free', -1);
  list.pop();
  saveDB();
  render();
}
/* 直前に確定したラウンドの結果（全画面の上部に出して、自動で数えた内容を確認できるようにする） */
function ftbLastText(ds) {
  const list = ftbRounds(ds), r = list[list.length - 1];
  if (!r) return '';
  const parts = Object.keys(r.aw || {}).filter(k => COUNTER_LABEL[k]).map(k => COUNTER_LABEL[k] + (r.aw[k] > 1 ? '×' + r.aw[k] : ''));
  if (r.nb) parts.push('NO BULL');
  return `前のR: ${escHtml((r.darts || []).map(dartLabel).join(' / '))}${parts.length ? ` → <b>${escHtml(parts.join('・'))}</b>` : ''}`;
}
function ftbChipsHTML() {
  return [0, 1, 2].map(i => FTB_CUR[i] ? `<span>${dartLabel(FTB_CUR[i])}</span>` : '<span class="empty">・</span>').join('');
}
function ftbBncBtnHTML(ds) { return `<button class="bnc" onclick="ftbBounce()">弾かれ<b>${dayNum(ds, 'bounce')}</b></button>`; }
/* プレイ画面（フリースロー）のボード入力カード */
function ftbCardHTML(ds, cls) {
  const nR = ftbRounds(ds).length, n = FTB_CUR.length;
  return `<div class="card${cls ? ' ' + cls : ''}">
    <h3>ボード入力β（フリースロー）${tipBtn()}</h3>
    ${tipNote('1ラウンドずつ、刺さった位置をボードの図でタップして入れます。ラウンドを確定すると、アワード（ONE BULL・LOW TONなど）・NO BULL・投げたラウンドを自動で数えます。ここで入れたダーツはブル率などほかの集計には含めません。')}
    <div class="sub" style="margin-bottom:6px">ボード入力 <b>${nR}</b>R ／ 投げたラウンド ${dayNum(ds, 'free')}R</div>
    <div class="btpad">
      ${btAimRowHTML(false, ftbDarts(ds, STEEL), '今日')}
      <div class="btwrap btprev">${btBoardSVG(false, FTB_CUR, 0, 'ftbOpen()')}<button class="btopen" onclick="ftbOpen()">🎯 タップして全画面で入力</button></div>
      <div class="dartchips" style="margin:4px 0">${ftbChipsHTML()}</div>
      <div class="brow" style="grid-template-columns:1fr 1fr 2fr">${ftbBncBtnHTML(ds)}<button class="undo" onclick="ftbUndo()">⌫ 戻す</button>
        <button class="btconfirm${n === 3 ? ' ready' : ''}" ${n === 3 ? '' : 'disabled'} onclick="ftbConfirm()">✔ ラウンド確定</button></div>
    </div>
    ${nR ? `<div class="sub" style="margin-top:8px">${ftbLastText(ds)}</div>
      <button class="btn small" style="margin:8px 0 0" onclick="ftbUndoRound()">↶ 直前のラウンドを取り消す</button>` : ''}
  </div>`;
}
/* 全画面の入力。ラウンドを確定しても閉じずに、そのまま次のラウンドを入れられる */
function ftbFullHTML(ds) {
  const n = FTB_CUR.length, nR = ftbRounds(ds).length;
  const pts = FTB_CUR.reduce((s, d) => s + cuPoint(d, DB.settings.bullMode), 0);
  return `<div class="btfull">
    <div class="btfhead"><b>${nR + 1}R目</b><span class="dartchips">${ftbChipsHTML()}</span><span class="btfpts">${n ? pts + '点' : ''}</span><button class="btn small" onclick="ftbClose()">✕ 閉じる</button></div>
    ${nR ? `<div class="sub btflast">${ftbLastText(ds)}</div>` : ''}
    ${btAimRowHTML(true, ftbDarts(ds, STEEL), '今日')}
    <div class="btwrap">${btBoardSVG(true, FTB_CUR, 0)}</div>
    <div class="brow btfrow">${ftbBncBtnHTML(ds)}<button class="undo" onclick="ftbUndo()">⌫ 戻す</button>
      <button class="btconfirm${n === 3 ? ' ready' : ''}" ${n === 3 ? '' : 'disabled'} onclick="ftbConfirm()">✔ ラウンド確定</button></div>
  </div>`;
}
/* 「今日のボード入力：全ダーツの位置」の、1投目/2投目/3投目だけに絞る表示（nullは全投）。
   プレイ画面・履歴の日別詳細のどちらで変えても、その場で開いている画面を描き直す */
let FTB_THROW_FILTER = null;
function setFtbThrowFilter(v, ds) {
  FTB_THROW_FILTER = v;
  if ($('#modal-root').innerHTML && MODAL_KIND !== 'panel') {
    const m = document.querySelector('#modal-root .modal'), top = m ? m.scrollTop : 0;
    openDay(ds);
    const m2 = document.querySelector('#modal-root .modal');
    if (m2 && top) m2.scrollTop = top;
  } else render();
}
function ftbThrowFilterHTML(ds) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) return '';   // onclick属性にそのまま埋め込むため、日付の形式でなければ描かない
  return `<div class="btordersel">${['すべて', '1投目', '2投目', '3投目'].map((l, i) => {
    const v = i === 0 ? null : i - 1;
    return `<button class="${FTB_THROW_FILTER === v ? 'on' : ''}" onclick="setFtbThrowFilter(${v === null ? 'null' : v},'${ds}')">${l}</button>`;
  }).join('')}</div>`;
}
/* その日にボード入力した全ダーツ（ソフト/スティールは別のボード）。プレイ画面と履歴の日別詳細で使う */
function ftbAllHTML(ds) {
  const list = ftbRounds(ds);
  const both = list.some(r => r.steel) && list.some(r => !r.steel);
  return ftbThrowFilterHTML(ds) + [false, true].map(steel => {
    const darts = ftbDarts(ds, steel);
    if (!darts.some(d => d && d.pt)) return '';
    return `${both ? `<div class="sub" style="margin:6px 0 4px">${steel ? '🔩 スティール' : '🟢 ソフト'}</div>` : ''}${btAllDartsHTML(darts, steel, true, FTB_THROW_FILTER)}
      <details class="setfold"><summary>ボード入力の分析を見る</summary>${btStatsHTML(darts, steel, btRanges(darts))}</details>`;
  }).join('');
}

/* ================= 分析 =================
   これまでの記録から「現状と目標の差」「問題点」「調子がいい理由」を数値で見える化する。
   対象はアプリで記録したゲームのみ（ダーツライブ取り込み分 src:'dl' は除く）。期間とソフト/スティールで絞り込む */
let ANA = { tab: 'goal', period: 30, steel: false };
const ANA_TABS = [['goal', '現状と目標'], ['set', 'セッティング比較'], ['miss', 'ミスの傾向'], ['wave', '調子の波'], ['qual', 'スロー品質とスコア'], ['vol', '練習量と本番']];
const ANA_MIN_N = 5;          // これ未満のゲーム数の比較は「参考値」とする
function anaSet(k, v) { ANA[k] = v; render(); }
function anaInPeriod(ds) {
  if (!ANA.period) return true;
  return parseYmd(ds).getTime() >= parseYmd(todayStr()).getTime() - (ANA.period - 1) * 864e5;
}
function anaGames(type) {
  return DB.games.filter(g => g.src !== 'dl' && !!g.steel === ANA.steel && g.date && anaInPeriod(g.date) && (!type || g.type === type));
}
function anaDays() { return Object.keys(DB.days).filter(anaInPeriod).sort(); }
const anaAvg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const anaPct = (n, d, dig) => d ? (n / d * 100).toFixed(dig == null ? 1 : dig) + '%' : '—';
const anaFix = (v, d) => v == null || isNaN(v) ? '—' : (+v).toFixed(d == null ? 1 : d);
function anaDarts(gs) { return gs.flatMap(g => g.darts || []).filter(d => d && typeof d.seg === 'number'); }
function anaBars(rows) {          // rows: [ラベル, 値, 表示文字, 強調クラス]
  const max = Math.max(1e-9, ...rows.map(r => Math.abs(r[1] || 0)));
  return `<div class="anabars">${rows.map(([l, v, t, c]) => `<div class="ab"><span class="l">${l}</span><span class="b"><i class="${c || ''}" style="width:${v == null ? 0 : Math.max(2, Math.abs(v) / max * 100)}%"></i></span><span class="v">${t}</span></div>`).join('')}</div>`;
}
const anaEmpty = msg => `<div class="card"><div class="sub center" style="padding:16px 0">${msg || 'この期間のデータがありません'}</div></div>`;
const anaSign = (v, d, unit) => v == null || isNaN(v) ? '' : `<span class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : ''}${(+v).toFixed(d == null ? 1 : d)}${unit || ''}</span>`;

function renderAna() {
  const head = `<div class="card anahead">
    <div class="anatop">
      <h2>分析${tipBtn()}</h2>
      <select class="anaper" onchange="anaSet('period',+this.value)">${[[7, '7日'], [30, '30日'], [90, '90日'], [0, '全期間']].map(([v, l]) => `<option value="${v}"${ANA.period === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
      <span class="anasw2"><button class="${ANA.steel ? '' : 'on'}" onclick="anaSet('steel',false)">🟢 ソフト</button><button class="${ANA.steel ? 'on' : ''}" onclick="anaSet('steel',true)">🔩 スティール</button></span>
    </div>
    ${tipNote('アプリで記録したゲームが対象です（ダーツライブ取り込み分は含みません）。期間とソフト/スティールは右上で切り替えます。')}
    <div class="anatabs">${ANA_TABS.map(([k, l]) => `<button class="${ANA.tab === k ? 'on' : ''}" onclick="anaSet('tab','${k}')">${l}</button>`).join('')}</div>
  </div>`;
  const body = ({ goal: anaGoal, set: anaSetting, miss: anaMiss, wave: anaWave, qual: anaQual, vol: anaVol })[ANA.tab]();
  $('#view').innerHTML = head + body;
  const tb = document.querySelector('.anatabs'), on = tb && tb.querySelector('button.on');
  if (on) tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2;     // 選択中のタブを中央付近に
}

/* --- 1. 現状と目標 --- */
function anaGoal() {
  const cu = anaGames('cu'), cri = anaGames('cri');
  const cd = anaDarts(cu);
  const cuAvg = anaAvg(cu.map(g => g.total));
  const mpr = anaAvg(cri.filter(g => g.mpr != null).map(g => g.mpr));
  const bullR = cd.length ? cd.filter(d => d.seg === 25).length / cd.length * 100 : null;
  const t20R = cd.length ? cd.filter(d => d.seg === 20 && d.mult === 3).length / cd.length * 100 : null;
  if (!cu.length && !cri.length) return anaEmpty('この期間のカウントアップ／クリケットCUの記録がありません');
  let out = '';
  if (!ANA.steel) {
    const pr = practiceRatingOf(pcCu(), pcCri());
    const rt = pr ? pr.practiceRating : null;
    const setRt = +DB.settings.goals.targetRt || 0;
    const tgt = setRt > 0 ? setRt : (rt != null ? Math.floor(rt) + 1 : null);
    const rows = tgt == null ? [] : [
      ['カウントアップ平均', cuAvg, tgtCountup(tgt), 0, '点'],
      ['ブル率', bullR, tgtBull(tgt), 1, '%'],
      ['クリケットCU MPR', mpr, tgtMPR(tgt), 2, ''],
    ];
    out += `<div class="card">
      <h3>レーティングと目標</h3>
      <div class="anagoal">
        <div><div class="v">${rt != null ? rtFix(rt, 2) : '—'}</div><div class="l">現在の Practice Rating${rt != null ? `（${flightOf(Math.floor(rt))}）` : ''}</div></div>
        <div><div class="v" style="color:var(--green)">${tgt != null ? (+tgt).toFixed(1) : '—'}</div><div class="l">${setRt > 0 ? '設定した目標' : '次のレーティング'}</div></div>
        <div><div class="v" style="color:var(--yel)">${rt != null && tgt != null ? (tgt - rt > 0 ? '+' + (tgt - rt).toFixed(2) : '達成') : '—'}</div><div class="l">目標まで</div></div>
      </div>
      ${setRt > 0 ? '' : '<div class="sub" style="margin-top:6px">設定画面で目標レーティングを入れると、その目標との差で表示します。</div>'}
    </div>
    ${rows.length ? `<div class="card"><h3>目標ボーダーとの差（Rt.${(+tgt).toFixed(1)}）</h3>
      ${rows.map(([l, cur, t, d, u]) => {
        const ratio = cur == null || !t ? 0 : Math.min(100, cur / t * 100), ok = cur != null && cur >= t;
        return `<div class="gaprow"><div class="gl"><b>${l}</b><span class="sub">現在 ${anaFix(cur, d)}${u} / 目標 ${anaFix(t, d)}${u}</span>
          <span class="${ok ? 'okk' : 'ng'}">${cur == null ? '記録なし' : ok ? '✓ 達成' : 'あと +' + (t - cur).toFixed(d) + u}</span></div>
          <div class="gbar"><i class="${ok ? 'ok' : ratio < 90 ? 'ng' : ''}" style="width:${ratio}%"></i></div></div>`;
      }).join('')}
      <div class="sub" style="margin-top:6px">現在値はこの期間の平均です。赤は目標の90%未満の項目（優先して伸ばしたいところ）。</div></div>` : ''}`;
  } else {
    out += `<div class="card"><h3>スティールの現状</h3>
      <div class="anagoal">
        <div><div class="v">${anaFix(cuAvg, 0)}</div><div class="l">カウントアップ平均</div></div>
        <div><div class="v" style="color:var(--steel)">${t20R != null ? t20R.toFixed(1) + '%' : '—'}</div><div class="l">T20率</div></div>
        <div><div class="v">${bullR != null ? bullR.toFixed(1) + '%' : '—'}</div><div class="l">ブル率</div></div>
      </div><div class="sub" style="margin-top:6px">スティールはレーティングの対象外のため、目標との差は表示しません。</div></div>`;
  }
  // 直近10ゲームとその前の10ゲーム
  const byTs = a => a.slice().sort((x, y) => gameTime(x) - gameTime(y));
  const cuS = byTs(cu), criS = byTs(cri.filter(g => g.mpr != null));
  const half = (a, f) => { const r = a.slice(-10), p = a.slice(-20, -10); return [f(r), p.length ? f(p) : null, r.length, p.length]; };
  const bullOf = gs => { const d = anaDarts(gs); return d.length ? d.filter(x => x.seg === 25).length / d.length * 100 : null; };
  const tr = [
    ['カウントアップ平均', half(cuS, gs => anaAvg(gs.map(g => g.total))), 0, '点'],
    ['ブル率', half(cuS, bullOf), 1, '%'],
    ['クリケットCU MPR', half(criS, gs => anaAvg(gs.map(g => g.mpr))), 2, ''],
  ].filter(r => r[1][0] != null);
  out += `<div class="card"><h3>直近の流れ（直近10ゲーム vs その前の10ゲーム）</h3>
    ${tr.map(([l, [r, p, rn, pn], d, u]) => `<div class="trrow"><b>${l}</b><span>${anaFix(r, d)}${u}<span class="sub">（${rn}G）</span></span>
      <span class="sub">前 ${p == null ? '—' : anaFix(p, d) + u}</span>${p == null ? '<span class="sub">比較なし</span>' : `<span class="arrow">${r >= p ? '↗' : '↘'}</span>${anaSign(r - p, d, u)}`}</div>`).join('')}
    <div class="sub" style="margin-top:6px">この期間の中での比較です。ゲーム数が少ないうちは大きくぶれます。</div></div>`;
  return out;
}

/* --- 2. セッティング比較 --- */
function anaSetting() {
  const groups = Object.values(dartGroupStats(anaGames(), anaDays())).filter(o => o.steel === ANA.steel);
  if (!groups.length) return anaEmpty('この期間に使用セッティングを記録したゲームがありません。プレイ画面の「🎯 使用セッティング」を選んでから投げると、ここで比較できます。');
  groups.sort((a, b) => (a.name || '~').localeCompare(b.name || '~') || (a.mod ? 1 : 0) - (b.mod ? 1 : 0) || b.n - a.n);
  const base = name => groups.find(o => o.name === name && !o.mod);
  const met = o => ({
    cu: o.cu.length ? anaAvg(o.cu) : null, mpr: o.cri.length ? anaAvg(o.cri) : null,
    bull: o.bullN ? o.bull / o.bullN * 100 : null, ib: o.bullN ? o.ib / o.bullN * 100 : null,
    t20: o.bullN ? o.t20 / o.bullN * 100 : null, bounce: o.bounceN ? o.bounce / o.bounceN * 100 : null,
  });
  const cells = [['cu', 'カウントアップ平均', 0, '点'], ['bull', 'ブル率', 1, '%'], ['ib', 'インブル率', 1, '%'],
    ...(ANA.steel ? [['t20', 'T20率', 1, '%']] : []), ['mpr', 'クリケMPR', 2, ''], ['bounce', '弾かれ率', 2, '%']];
  const rows = groups.map(o => {
    const m = met(o), b = o.mod && o.name ? base(o.name) : null, bm = b ? met(b) : null;
    return `<div class="card setcmp${o.mod ? ' mod' : ''}">
      <h3>${o.steel ? '🔩 ' : ''}${escHtml(o.name || '名前なし')}${o.mod ? '<span class="badge part">一部変更</span>' : ''}<span class="sub">　${o.n}G${o.ftR ? `・FT ${o.ftR}R` : ''}${o.n + Math.floor(o.ftR / 8) < ANA_MIN_N ? '・参考値' : ''}</span></h3>
      <div class="sub" style="margin-bottom:6px">${escHtml(o.text)}</div>
      <div class="cmpgrid">${cells.map(([k, l, d, u]) => `<div><div class="l">${l}</div><div class="v">${m[k] == null ? '—' : anaFix(m[k], d) + u}</div>
        ${bm && m[k] != null && bm[k] != null ? `<div class="df">${k === 'bounce' ? anaSign(bm[k] - m[k], d, u) : anaSign(m[k] - bm[k], d, u)}</div>` : ''}</div>`).join('')}</div>
      ${dartAwardText(o) ? `<div class="awline"><span class="sub">アワード</span> ${dartAwardText(o)}</div>` : ''}
      ${b ? `<div class="sub" style="margin-top:6px">下の小さい数字は元のプリセット「${escHtml(o.name)}」との差（緑＝良くなった、赤＝悪くなった）。弾かれ率は少ないほど良いので、減った分を＋で表示します。</div>` : ''}
    </div>`;
  }).join('');
  return rows + `<div class="card"><div class="sub">ブル率・インブル率・T20率はカウントアップ、弾かれ率はゲーム中とフリースロー中に弾かれカウンターで数えた分から計算します（フリースローは1R=3本）。アワードはゲームで自動判定した分と、使用セッティングを選んでアワードカウンターで数えた分の合計です。${ANA_MIN_N}ゲーム未満の組み合わせは偶然の差が大きいので「参考値」です。</div></div>`;
}

/* --- 3. ミスの傾向 --- */
function anaMiss() {
  const cu = anaGames('cu');
  const cd = anaDarts(cu), am = cd.filter(d => d.am);
  let out = '';
  if (cd.length) out += `<div class="card"><h3>カウントアップの着弾（${cu.length}G・${cd.length}本）</h3>${boardHeatSVG(cd)}</div>`;
  if (am.length) out += `<div class="card"><h3>分析モードで入力した着弾（${am.length}本）</h3>${analysisHeatSVG(am)}</div>`;
  const crig = anaGames('cri');
  const btd = cd.concat(anaDarts(crig)).filter(d => d.pt);
  if (btd.length) out += `<div class="card"><h3>ボード入力：狙いからの距離とグルーピング（ベータ・${btd.length}本）</h3>${btStatsHTML(btd, ANA.steel, cu.concat(crig).flatMap(g => btRanges(g.darts)))}</div>`;
  // 狙ったナンバーからどちら側へ外れやすいか（クリケットCU R1〜R6・クリケナンバーCU・クリケチャレンジ）
  const tally = {};
  anaGames().forEach(g => {
    if (!g.darts) return;
    g.darts.forEach((d, i) => {
      if (!d || typeof d.seg !== 'number') return;
      const t = g.type === 'cri' ? CRI_TGT[Math.floor(i / 3)] : (g.type === 'cnu' || g.type === 'crk') ? g.num : null;
      if (!t || t === 25) return;
      const o = tally[t] = tally[t] || { n: 0, hit: 0, cw: 0, ccw: 0, other: 0, miss: 0 };
      const bi = BOARD_ORDER.indexOf(t), cw = BOARD_ORDER[(bi + 1) % 20], ccw = BOARD_ORDER[(bi + 19) % 20];
      o.n++;
      if (d.seg === t) o.hit++; else if (d.seg === cw) o.cw++; else if (d.seg === ccw) o.ccw++; else if (d.seg === 0) o.miss++; else o.other++;
    });
  });
  const ts = Object.keys(tally).map(Number).sort((a, b) => b - a);
  if (ts.length) out += `<div class="card"><h3>狙ったナンバーから外れた方向</h3>
    <div class="nbtbl"><div class="hd"><span>狙い</span><span>命中</span><span>左隣</span><span>右隣</span><span>その他</span><span>MISS</span></div>
    ${ts.map(t => { const o = tally[t], bi = BOARD_ORDER.indexOf(t), cw = BOARD_ORDER[(bi + 1) % 20], ccw = BOARD_ORDER[(bi + 19) % 20];
      const hi = o.cw > o.ccw * 1.5 && o.cw >= 3 ? 'cw' : o.ccw > o.cw * 1.5 && o.ccw >= 3 ? 'ccw' : '';
      return `<div><span><b>${t}</b><i class="sub"> ${o.n}本</i></span><span>${anaPct(o.hit, o.n, 0)}</span>
        <span class="${hi === 'ccw' ? 'hl' : ''}">${ccw}: ${anaPct(o.ccw, o.n, 0)}</span><span class="${hi === 'cw' ? 'hl' : ''}">${cw}: ${anaPct(o.cw, o.n, 0)}</span>
        <span>${anaPct(o.other, o.n, 0)}</span><span>${anaPct(o.miss, o.n, 0)}</span></div>`; }).join('')}</div>
    <div class="sub" style="margin-top:6px">ボードを正面から見て、左隣＝反時計回り側、右隣＝時計回り側。黄色は片側に明らかに偏っている所です（クリケットCU・クリケナンバーCU・クリケチャレンジのダーツから集計）。</div></div>`;
  // 弾かれ: 狙い別の内訳（日別の記録を期間で合算）と、ゲーム単位の弾かれ率
  const by = {}; let bTotal = 0;
  anaDays().forEach(ds => { const e = DB.days[ds]; bTotal += e.bounce || 0; for (const k in (e.bounceBy || {})) by[k] = (by[k] || 0) + e.bounceBy[k]; });
  const gb = anaGames().filter(g => g.bounce != null && gameDartN(g));
  const bN = gb.reduce((s, g) => s + g.bounce, 0), dN = gb.reduce((s, g) => s + gameDartN(g), 0);
  if ((bTotal || bN) && anaGames().length) out += `<div class="card"><h3>弾かれ</h3>
    <div class="anagoal"><div><div class="v">${bTotal}</div><div class="l">期間の弾かれ合計</div></div>
      <div><div class="v" style="color:var(--yel)">${anaPct(bN, dN, 2)}</div><div class="l">ゲーム中の弾かれ率（${bN}/${dN}本）</div></div></div>
    ${Object.keys(by).length ? anaBars(BOUNCE_ORDER.filter(k => by[k] > 0).map(k => [k, by[k], by[k] + '本'])) : ''}
    <div class="sub" style="margin-top:6px">ナンバー別はクリケットCU・クリケナンバーCUで数えた分です。弾かれ合計はソフト/スティールを区別しない日別の値です。</div></div>`;
  return out || anaEmpty();
}

/* --- 4. 調子の波 --- */
function anaWave() {
  const cu = anaGames('cu');
  if (!cu.length) return anaEmpty('この期間のカウントアップの記録がありません');
  const byDay = {};
  cu.forEach(g => { (byDay[g.date] = byDay[g.date] || []).push(g); });
  const days = Object.keys(byDay).sort();
  const dayAvg = ds => anaAvg(byDay[ds].map(g => g.total));
  let out = `<div class="card"><h3>日別のカウントアップ平均</h3>${chartSVG(days, days.map(dayAvg), 'line', '#4f8cff', -1, ANA.steel || !(+DB.settings.goals.targetRt) ? null : { val: tgtCountup(+DB.settings.goals.targetRt), label: '目標' })}</div>`;
  // 調子がよかった日と悪かった日の比較
  if (days.length >= 3) {
    const sorted = days.slice().sort((a, b) => dayAvg(b) - dayAvg(a));
    const k = Math.max(1, Math.round(days.length * 0.2));
    const good = sorted.slice(0, k), bad = sorted.slice(-k);
    const all = anaGames();
    const prof = ds_ => {
      const gs = all.filter(g => ds_.includes(g.date));
      const q = {};
      QUAL_ALL.forEach(it => { q[it.k] = anaAvg(gs.flatMap(g => (g.qual || []).map(r => r[it.k]).filter(v => v != null))); });
      const sets = {};
      gs.forEach(g => { if (g.dset) { const t = dsetTitle(g.dset); sets[t] = (sets[t] || 0) + 1; } });
      const topSet = Object.entries(sets).sort((a, b) => b[1] - a[1])[0];
      const first = ds_.map(ds => Math.min(...all.filter(g => g.date === ds).map(gameTime))).filter(isFinite);
      const gb = gs.filter(g => g.bounce != null && gameDartN(g));
      return {
        avg: anaAvg(ds_.map(dayAvg)), q, set: topSet ? topSet[0] : null,
        games: anaAvg(ds_.map(ds => all.filter(g => g.date === ds).length)),
        free: anaAvg(ds_.map(ds => (DB.days[ds] && DB.days[ds].free) || 0)),
        hour: anaAvg(first.map(t => new Date(t).getHours() + new Date(t).getMinutes() / 60)),
        bounce: gb.length ? gb.reduce((s, g) => s + g.bounce, 0) / gb.reduce((s, g) => s + gameDartN(g), 0) * 100 : null,
      };
    };
    const G1 = prof(good), G2 = prof(bad);
    const hh = h => h == null ? '—' : `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
    const line = (l, a, b, d, u, better) => {
      if (a == null && b == null) return '';
      const diff = typeof a === 'number' && typeof b === 'number' ? a - b : null;
      const mark = !better || diff == null || Math.abs(diff) < 1e-9 ? '' : (better > 0) === (diff > 0) ? '<span class="up">◎</span>' : '';
      return `<div class="cmprow"><span class="l">${l}</span><span class="a">${typeof a === 'string' ? escHtml(a) : anaFix(a, d) + (a == null ? '' : u)}</span><span class="b">${typeof b === 'string' ? escHtml(b) : anaFix(b, d) + (b == null ? '' : u)}</span><span class="m">${mark}</span></div>`;
    };
    out += `<div class="card"><h3>調子がよかった日 と よくなかった日</h3>
      <div class="sub" style="margin-bottom:6px">カウントアップ平均の上位${k}日と下位${k}日を比べます（全${days.length}日）。◎は「よかった日」の方が良い値の項目です。</div>
      <div class="cmprow hd"><span class="l"></span><span class="a">よかった日</span><span class="b">よくなかった日</span><span class="m"></span></div>
      ${line('カウントアップ平均', G1.avg, G2.avg, 0, '点', 1)}
      ${QUAL_ALL.map(it => line(it.short || it.label, G1.q[it.k], G2.q[it.k], 1, '', 1)).join('')}
      ${line('よく使ったセッティング', G1.set || '—', G2.set || '—')}
      ${line('1日のゲーム数', G1.games, G2.games, 1, 'G', 0)}
      ${line('フリースロー', G1.free, G2.free, 1, 'R', 0)}
      ${line('投げ始めた時刻', hh(G1.hour), hh(G2.hour))}
      ${line('弾かれ率', G1.bounce, G2.bounce, 2, '%', -1)}
      <div class="sub" style="margin-top:6px">スロー品質は評価を入れたラウンドの平均（10点満点）。差が大きい項目が「調子を左右している要素」の候補です。</div></div>`;
  } else out += anaEmpty('よかった日・よくなかった日の比較は、カウントアップを記録した日が3日以上になると表示します');
  // その日の何ゲーム目か
  const ord = {};
  days.forEach(ds => byDay[ds].slice().sort((a, b) => gameTime(a) - gameTime(b)).forEach((g, i) => { const n = Math.min(i + 1, 8); (ord[n] = ord[n] || []).push(g.total); }));
  out += `<div class="card"><h3>その日の何ゲーム目か</h3>
    ${anaBars(Object.keys(ord).map(Number).sort((a, b) => a - b).map(n => [n === 8 ? '8G目〜' : n + 'G目', anaAvg(ord[n]), `${anaFix(anaAvg(ord[n]), 0)}点<span class="sub">（${ord[n].length}）</span>`]))}
    <div class="sub" style="margin-top:6px">アップが足りないうちは低く、疲れてくると下がります。一番高いあたりが集中しやすいタイミングです。</div></div>`;
  // ラウンド位置別
  const rr = Array.from({ length: 8 }, () => []);
  cu.forEach(g => (g.rounds || []).forEach((v, i) => { if (i < 8 && typeof v === 'number') rr[i].push(v); }));
  if (rr[0].length) {
    const ravg = rr.map(anaAvg), best = Math.max(...ravg.filter(v => v != null)), worst = Math.min(...ravg.filter(v => v != null));
    out += `<div class="card"><h3>ラウンド別の平均点（R1〜R8）</h3>
      ${anaBars(ravg.map((v, i) => ['R' + (i + 1), v, anaFix(v, 1) + '点', v === best ? 'ok' : v === worst ? 'ng' : '']))}
      <div class="sub" style="margin-top:6px">入り（R1〜R2）が低ければ立ち上がり、終盤（R7〜R8）が低ければ集中の持続が課題です。</div></div>`;
  }
  return out;
}

/* --- 5. スロー品質とスコア --- */
function anaQual() {
  const rows = [];      // {item値..., score}
  anaGames('cu').forEach(g => (g.qual || []).forEach(r => {
    const sc = (g.rounds || [])[r.r - 1];
    if (typeof sc === 'number') rows.push(Object.assign({ score: sc }, r));
  }));
  if (rows.length < 3) return anaEmpty('スロー品質を評価したカウントアップのラウンドが少なすぎます（3ラウンド以上で表示）');
  const res = QUAL_ALL.map(it => {
    const v = rows.filter(r => r[it.k] != null);
    const hi = v.filter(r => r[it.k] >= 8).map(r => r.score), lo = v.filter(r => r[it.k] <= 4).map(r => r.score);
    const byVal = [2, 4, 6, 8, 10].map(x => { const a = v.filter(r => r[it.k] === x).map(r => r.score); return [x, anaAvg(a), a.length]; });
    return { it, n: v.length, avg: anaAvg(v.map(r => r[it.k])), hi: anaAvg(hi), lo: anaAvg(lo), hiN: hi.length, loN: lo.length, byVal, diff: hi.length && lo.length ? anaAvg(hi) - anaAvg(lo) : null };
  }).filter(o => o.n);
  const ranked = res.filter(o => o.diff != null).sort((a, b) => b.diff - a.diff);
  let out = `<div class="card"><h3>スコアに効いている項目</h3>
    ${ranked.length ? anaBars(ranked.map((o, i) => [o.it.short || o.it.label, Math.max(0, o.diff), `${anaSign(o.diff, 1, '点')}<span class="sub">（高${o.hiN}/低${o.loN}）</span>`, i === 0 ? 'ok' : ''])) : '<div class="sub">評価が高いラウンドと低いラウンドの両方がそろうと表示します。</div>'}
    <div class="sub" style="margin-top:6px">評価8以上のラウンドの平均点 − 評価4以下のラウンドの平均点。大きいほど、その項目がスコアに直結しています（${rows.length}ラウンドから集計）。</div></div>`;
  out += `<div class="card"><h3>評価ごとの平均点</h3>
    <div class="qvtbl"><div class="hd"><span>項目</span>${[2, 4, 6, 8, 10].map(x => `<span>${x}</span>`).join('')}<span>平均評価</span></div>
    ${res.map(o => `<div><span>${o.it.short || o.it.label}</span>${o.byVal.map(([x, a, n]) => `<span>${a == null ? '—' : anaFix(a, 0)}${n ? `<i>${n}</i>` : ''}</span>`).join('')}<span>${anaFix(o.avg, 1)}</span></div>`).join('')}</div>
    <div class="sub" style="margin-top:6px">数字はそのラウンドの平均点、小さい数字はラウンド数。</div></div>`;
  return out;
}

/* --- 6. 練習量と本番 --- */
function anaVol() {
  const gs = anaGames();
  if (!gs.length) return anaEmpty();
  const wk = ds => { const d = parseYmd(ds); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const W = {};
  gs.forEach(g => { const o = W[wk(g.date)] = W[wk(g.date)] || { g: 0, darts: 0, free: 0, cu: [] }; o.g++; o.darts += gameDartN(g); if (g.type === 'cu') o.cu.push(g.total); });
  anaDays().forEach(ds => { const f = (DB.days[ds] && DB.days[ds].free) || 0; if (f) { const o = W[wk(ds)] = W[wk(ds)] || { g: 0, darts: 0, free: 0, cu: [] }; o.free += f; } });
  const ks = Object.keys(W).sort();
  let out = `<div class="card"><h3>週ごとの練習量とスコア</h3>
    <div class="voltbl"><div class="hd"><span>週</span><span>ゲーム</span><span>投数</span><span>FT</span><span>CU平均</span></div>
    ${ks.map(k => { const o = W[k]; return `<div><span>${k.slice(5).replace('-', '/')}〜</span><span>${o.g}</span><span>${o.darts + o.free * 3}</span><span>${o.free ? o.free + 'R' : '—'}</span><span>${o.cu.length ? anaFix(anaAvg(o.cu), 0) : '—'}</span></div>`; }).join('')}</div>
    <div class="sub" style="margin-top:6px">投数はゲームの投数＋フリースロー（1R=3本）。練習量が多い週にスコアが上がっているかを見ます。</div></div>`;
  if (!ANA.steel) {
    const L = (DB.live || []).filter(r => r.date && anaInPeriod(r.date)).sort((a, b) => (a.date < b.date ? 1 : -1));
    const pr = practiceRatingOf(pcCu(), pcCri()), mt = matchTransferNow(pr);
    out += `<div class="card"><h3>本番との比較</h3>
      ${mt ? `<div class="anagoal"><div><div class="v" style="color:var(--yel)">${anaFix(mt.total, 0)}%</div><div class="l">実戦転換率（直近${mt.n}件）</div></div>
        <div><div class="v">${anaFix(mt.t01, 0)}%</div><div class="l">01</div></div><div><div class="v">${anaFix(mt.tCri, 0)}%</div><div class="l">クリケット</div></div></div>
        <div class="sub" style="margin:6px 0">自宅の実力（Skill Stat）に対して本番でどれだけ出せているか。100%に近いほど練習の力を本番で出せています。</div>` : '<div class="sub">本番記録（履歴 › 本番）を入れると、自宅との差を表示します。</div>'}
      ${L.length ? `<div class="voltbl live"><div class="hd"><span>日付</span><span>Rt</span><span>01</span><span>MPR</span></div>
        ${L.map(r => `<div><span>${fmtDate(r.date)}</span><span>${anaFix(r.rt, 2)}</span><span>${anaFix(r.a01, 2)}</span><span>${anaFix(r.mpr, 2)}</span></div>`).join('')}</div>` : ''}
    </div>`;
  }
  return out;
}

/* ================= 履歴 ================= */
let GPICK = -1;      // グラフで選択中のデータ点インデックス（-1=なし）
let GPOINTS = [];    // 各インデックスの { ds, text }（タップ表示用）
function setHTab(t) { HTAB = t; GPICK = -1; render(); }
function setMetric(m) { HM = m; GPICK = -1; render(); }
function setPeriod(p) { HP = p; GPICK = -1; render(); }
function pickGraph(i) { GPICK = (GPICK === i ? -1 : i); render(); }

function allDates() {
  const s = new Set(DB.games.map(g => g.date));
  (DB.matches || []).forEach(m => s.add(m.date));
  Object.keys(DB.days).forEach(ds => {
    const e = DB.days[ds];
    if ((e.memo && e.memo.trim()) || Object.values(e.adj || {}).some(v => v) || Object.values(e.hadj || {}).some(v => v) || e.free || e.bounce || (e.dlImages || []).length || e.dl) s.add(ds);
  });
  return [...s].sort().reverse();
}

function metricValue(ds, mk) {
  if (mk.startsWith('c_')) return countersOn(ds)[mk.slice(2)] || 0;
  const cu = dayStats(ds, 'cu');
  const crG = gamesOn(ds, 'cri');
  const cr = dayStats(ds, 'cri');
  switch (mk) {
    case 'cuAvg': return cu ? +cu.avg.toFixed(1) : null;
    case 'cuBest': return cu ? cu.best : null;
    case 'ppr': return cu ? +(cu.avg / 8).toFixed(2) : null;
    case 'ppd': return cu ? +(cu.avg / 24).toFixed(2) : null;
    case 'criAvg': return cr ? +cr.avg.toFixed(1) : null;
    case 'criBest': return cr ? cr.best : null;
    case 'mpr': { const m = mprOf(crG); return m != null ? +m.toFixed(2) : null; }
    case 'rating': {
      const v = ratingFor(gamesOn(ds, 'cu'), crG);
      return v != null ? +v.toFixed(2) : null;
    }
    case 'bullRate': { const db = dayBulls(ds); return db && db.rate != null ? +db.rate.toFixed(1) : null; }
    case 'firstBull': { const a = firstAgg(gamesOn(ds, 'cu')); return a ? +a.rate.toFixed(1) : null; }
    case 'firstTriple': { const a = firstAgg(crG); return a ? +a.rate.toFixed(1) : null; }
    case 'cnuAvg': { const d = cnuDayStats(ds); return d ? +d.avg.toFixed(1) : null; }
    case 'cnuBest': { const d = cnuDayStats(ds); return d ? d.best : null; }
    case 'cnuMpr': { const d = cnuDayStats(ds); return d ? +d.mpr.toFixed(2) : null; }
    case 'cnuTriple': { const d = cnuDayStats(ds); return d ? +d.tripleRate.toFixed(1) : null; }
    case 'arrRate': {
      const gs = gamesOn(ds, 'arr');
      if (!gs.length) return null;
      let t = 0, ok = 0;
      gs.forEach(g => {                       // 試行明細があれば3投以内基準で再計算
        if (g.attempts && g.attempts.length) { t += g.attempts.length; ok += g.attempts.filter(a => a.ok && a.darts <= 3).length; }
        else { t += g.tries || 0; ok += g.total || 0; }
      });
      return t ? +(ok / t * 100).toFixed(1) : null;
    }
  }
  return null;
}

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 5, 10]) { if (v <= m * p) return m * p; }
  return 10 * p;
}

function chartSVG(dates, vals, kind, color, sel, target) {
  const W = 360, H = 210, L = 40, R = 8, T = 12, B = 26;
  const n = dates.length;
  const nums = vals.filter(v => v != null);
  if (!nums.length) return '<div class="sub center" style="padding:30px 0">この期間のデータがありません</div>';
  const tv = target && target.val != null ? target.val : null;
  const max = niceMax(Math.max(...nums, tv != null ? tv : 0));
  const X = i => n > 1 ? L + (W - L - R) * i / (n - 1) : (L + W - R) / 2;
  const Y = v => T + (H - T - B) * (1 - v / max);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" xmlns="http://www.w3.org/2000/svg">`;
  for (let g = 0; g <= 2; g++) {
    const val = max * g / 2, y = Y(val);
    s += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="#2c3a55" stroke-width="1"/>`;
    s += `<text x="${L - 4}" y="${y + 4}" text-anchor="end" font-size="10" fill="#93a0b8">${+val.toFixed(2)}</text>`;
  }
  // 目標ボーダーライン
  if (tv != null) {
    const yt = Y(tv);
    if (yt >= T - 1 && yt <= H - B + 1) {
      s += `<line x1="${L}" y1="${yt.toFixed(1)}" x2="${W - R}" y2="${yt.toFixed(1)}" stroke="#3dba6f" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      s += `<text x="${W - R}" y="${(yt - 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#3dba6f">${escHtml(target.label)}</text>`;
    }
  }
  const step = Math.max(1, Math.ceil(n / 6));
  dates.forEach((ds, i) => {
    if (i % step === 0 || i === n - 1) {
      s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#93a0b8">${ds.slice(5).replace('-', '/')}</text>`;
    }
  });
  // 選択中ポイントの縦ガイド線
  if (sel != null && sel >= 0 && vals[sel] != null) {
    s += `<line x1="${X(sel).toFixed(1)}" y1="${T}" x2="${X(sel).toFixed(1)}" y2="${H - B}" stroke="${color}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>`;
  }
  if (kind === 'bar') {
    const bw = Math.max(2.5, (W - L - R) / n * 0.6);
    vals.forEach((v, i) => {
      if (v == null || v === 0) return;
      const y = Y(v);
      s += `<rect x="${(X(i) - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - B - y).toFixed(1)}" rx="2" fill="${color}" opacity="${sel === i ? 1 : 0.85}"/>`;
    });
  } else {
    let path = '', pen = false;
    vals.forEach((v, i) => {
      if (v == null) { pen = false; return; }
      path += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) + ' ';
      pen = true;
    });
    s += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2"/>`;
    vals.forEach((v, i) => { if (v != null) s += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${sel === i ? 5 : 3}" fill="${color}" ${sel === i ? 'stroke="#fff" stroke-width="1.5"' : ''}/>`; });
  }
  s += chartTapTargets(dates, vals, X, T, H - B);
  return s + '</svg>';
}

/* 各データ点に縦帯の透明なタップ領域を重ねる（指で押しやすくする） */
function chartTapTargets(dates, vals, X, top, bottom) {
  const n = dates.length;
  let s = '';
  for (let i = 0; i < n; i++) {
    if (vals[i] == null) continue;
    const x0 = i === 0 ? 0 : (X(i - 1) + X(i)) / 2;
    const x1 = i === n - 1 ? 400 : (X(i) + X(i + 1)) / 2;
    s += `<rect x="${x0.toFixed(1)}" y="${top}" width="${(x1 - x0).toFixed(1)}" height="${(bottom - top).toFixed(1)}" fill="transparent" style="cursor:pointer" onclick="pickGraph(${i})"/>`;
  }
  return s;
}

/* 2系列の折れ線グラフ（ブル数/インブル数用） */
function chartSVG2(dates, va, vb, la, lb, ca, cb, sel) {
  const W = 360, H = 220, L = 40, R = 8, T = 26, B = 26;
  const n = dates.length;
  const nums = [...va, ...vb].filter(v => v != null);
  if (!nums.length) return '<div class="sub center" style="padding:30px 0">この期間のデータがありません</div>';
  const max = niceMax(Math.max(...nums));
  const X = i => n > 1 ? L + (W - L - R) * i / (n - 1) : (L + W - R) / 2;
  const Y = v => T + (H - T - B) * (1 - v / max);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle cx="${L + 6}" cy="10" r="4" fill="${ca}"/><text x="${L + 14}" y="14" font-size="10" fill="#93a0b8">${la}</text>`;
  s += `<circle cx="${L + 86}" cy="10" r="4" fill="${cb}"/><text x="${L + 94}" y="14" font-size="10" fill="#93a0b8">${lb}</text>`;
  for (let g = 0; g <= 2; g++) {
    const val = max * g / 2, y = Y(val);
    s += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="#2c3a55" stroke-width="1"/>`;
    s += `<text x="${L - 4}" y="${y + 4}" text-anchor="end" font-size="10" fill="#93a0b8">${+val.toFixed(2)}</text>`;
  }
  const step = Math.max(1, Math.ceil(n / 6));
  dates.forEach((ds, i) => {
    if (i % step === 0 || i === n - 1) {
      s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#93a0b8">${ds.slice(5).replace('-', '/')}</text>`;
    }
  });
  if (sel != null && sel >= 0 && (va[sel] != null || vb[sel] != null)) {
    s += `<line x1="${X(sel).toFixed(1)}" y1="${T}" x2="${X(sel).toFixed(1)}" y2="${H - B}" stroke="#93a0b8" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>`;
  }
  const drawLine = (vals, color) => {
    let path = '', pen = false;
    vals.forEach((v, i) => {
      if (v == null) { pen = false; return; }
      path += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) + ' ';
      pen = true;
    });
    s += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2"/>`;
    vals.forEach((v, i) => { if (v != null) s += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${sel === i ? 5 : 3}" fill="${color}" ${sel === i ? 'stroke="#fff" stroke-width="1.5"' : ''}/>`; });
  };
  drawLine(va, ca);
  drawLine(vb, cb);
  const both = dates.map((_, i) => (va[i] != null || vb[i] != null) ? 1 : null);
  s += chartTapTargets(dates, both, X, T, H - B);
  return s + '</svg>';
}

function renderHist() {
  const v = $('#view');
  let body = '';
  if (HTAB === 'days') {
    const dates = allDates();
    body = dates.length ? dates.map(ds => {
      const st = dayStatus(ds);
      const cu = dayStats(ds, 'cu');
      const crG = gamesOn(ds, 'cri');
      const cr = dayStats(ds, 'cri');
      const mpr = mprOf(crG);
      const db = dayBulls(ds);
      const ctr = countersOn(ds);
      const hasDL = DB.days[ds] && ((DB.days[ds].dlImages || []).length || DB.days[ds].dl);
      const chips = (hasDL ? '<span class="badge dl">DARTSLIVE</span>' : '')
        + COUNTERS.filter(c => ctr[c.k] > 0).map(c => `<span>${escHtml(c.label)} ${ctr[c.k]}</span>`).join('');
      const memo = (DB.days[ds] && DB.days[ds].memo || '').split('\n')[0];
      const badge = st.total > 0
        ? (st.met === st.total ? '<span class="badge ok">目標達成</span>' : st.met > 0 ? `<span class="badge part">目標 ${st.met}/${st.total}</span>` : `<span class="badge">目標 0/${st.total}</span>`)
        : '';
      return `<div class="card daycard" onclick="openDay('${ds}')">
        <div class="dt"><span>${fmtDate(ds)}</span>${badge}</div>
        ${cu ? `<div class="line">カウントアップ: ${cu.n}G${cu.dl ? '＋DL' : ''} / 最高 ${cu.best} / 最低 ${cu.min} / 平均 ${cu.avg.toFixed(1)}</div>` : ''}
        ${cr ? `<div class="line">クリケットCU: ${cr.n}G${cr.dl ? '＋DL' : ''} / 最高 ${cr.best} / 平均 ${cr.avg.toFixed(1)}${mpr != null ? ` / MPR ${mpr.toFixed(2)}` : ''}</div>` : ''}
        ${(() => {
          // その日のレーティングとスタッツ平均（カウントアップ PPR・PPD / クリケットCU MPR）
          const cells = [];
          const dayRt = ratingFor(gamesOn(ds, 'cu'), crG);
          if (dayRt != null) cells.push([dayRt.toFixed(2), `Rt（${flightOf(Math.floor(dayRt))}）`, 'この日だけ', 'var(--yel)']);
          if (cu) {
            cells.push([(cu.avg / 8).toFixed(2), 'PPR', 'カウントアップ', '']);
            cells.push([(cu.avg / 24).toFixed(2), 'PPD', 'カウントアップ', '']);
          }
          if (mpr != null) cells.push([mpr.toFixed(2), 'MPR', 'クリケットCU', 'var(--green)']);
          if (!cells.length) return '';
          return `<div class="daystats">${cells.map(([val, k, sub, c]) =>
            `<span><b${c ? ` style="color:${c}"` : ''}>${val}</b><i>${k}<br>${sub}</i></span>`).join('')}</div>`;
        })()}
        ${db ? `<div class="line">🎯 ブル ${db.b}本${db.b - db.appB > 0 ? `（うちDL ${db.b - db.appB}）` : ''} / インブル ${db.ib}本${db.ib - db.appIb > 0 ? `（うちDL ${db.ib - db.appIb}）` : ''}${db.rounds ? ` / 1R平均 ${(db.appB / db.rounds).toFixed(2)}本 / ブル率 ${db.rate.toFixed(1)}%` : ''}</div>` : ''}
        ${(() => {
          const ks = softGames().filter(g => g.type === 'kik' && g.date === ds);
          if (!ks.length) return '';
          const done = ks.filter(g => g.done);
          return `<div class="line">🎯 菊池山口練習法: ${ks.length}回${done.length ? ` / 最少 ${Math.min(...done.map(g => g.total))}投・平均 ${(done.reduce((s, g) => s + g.total, 0) / done.length).toFixed(1)}投` : ''}</div>`;
        })()}
        ${(() => {
          const bs = softGames().filter(g => g.type === 'bul' && g.date === ds);
          const rs = softGames().filter(g => g.type === 'rck' && g.date === ds);
          const parts = [];
          if (bs.length) parts.push(`連続ブル 最高${Math.max(...bs.map(g => g.total))}本（${bs.length}回）`);
          if (rs.length) parts.push(`ランダムクリケ 最高MPR ${Math.max(...rs.map(g => g.mpr)).toFixed(2)}（${rs.length}G）`);
          return parts.length ? `<div class="line">🎯 ${parts.join(' / ')}</div>` : '';
        })()}
        ${(() => {
          const rows = steelSummary(ds);
          if (!rows) return '';
          return `<div class="line steel">🔩 スティール: ${rows.map(r => `${TYPE_LABEL[r.type]} ${r.n}G（${r.bestLabel} ${r.best != null ? (r.dec === 2 ? r.best.toFixed(2) : r.best) : '—'}）`).join(' / ')}</div>`;
        })()}
        ${warnList(ds).map(w => `<div class="line" style="color:#ff9d96">⚠ ${escHtml(w.label)} 最低 ${w.min}（下限 ${w.lim} 未満）</div>`).join('')}
        ${chips ? `<div class="chips">${chips}</div>` : ''}
        ${memo ? `<div class="line">📝 ${escHtml(memo)}</div>` : ''}
      </div>`;
    }).join('') : '<div class="card sub center">まだ記録がありません</div>';
    body = `<div class="card"><button class="btn big" style="margin-bottom:0" onclick="openAddDate()">＋ 日付を選んで記録を追加</button></div>` + body;
  } else {
    const m = METRICS.find(x => x.k === HM) || METRICS[0];
    const range = lastNDates(HP);
    let chart;
    GPOINTS = [];
    if (m.k === 'bulls') {
      // 記録のある日だけを抽出し、詰めて連続表示する
      const dates = [], va = [], vb = [];
      range.forEach(ds => {
        const d = dayBulls(ds);
        if (!d) return;
        dates.push(ds); va.push(d.b); vb.push(d.ib);
        GPOINTS.push({ ds, text: `ブル ${d.b}本 / インブル ${d.ib}本` });
      });
      chart = chartSVG2(dates, va, vb, 'ブル', 'インブル', '#4f8cff', '#e8453c', GPICK);
    } else {
      const unit = ['bullRate', 'firstBull', 'firstTriple'].includes(m.k) ? '%' : '';
      const dates = [], vals = [];
      range.forEach(ds => {
        const v = metricValue(ds, m.k);
        if (v == null) return;
        dates.push(ds); vals.push(v);
        GPOINTS.push({ ds, text: `${m.label}: ${v}${unit}` });
      });
      const target = targetForMetric(m.k, +DB.settings.goals.targetRt || 0);
      chart = chartSVG(dates, vals, m.kind, m.color, GPICK, target);
    }
    const sp = (GPICK >= 0 && GPOINTS[GPICK]) ? GPOINTS[GPICK] : null;
    const readout = sp
      ? `<div class="graph-readout"><b>${fmtDate(sp.ds)}</b>　${escHtml(sp.text)}</div>`
      : '<div class="graph-readout sub">グラフのポイントをタップすると、その日の数値を表示します</div>';
    body = `<div class="card">
      <select onchange="setMetric(this.value)">
        ${METRICS.map(x => `<option value="${x.k}" ${x.k === HM ? 'selected' : ''}>${escHtml(x.label)}</option>`).join('')}
      </select>
      <div class="pbtns">
        ${[14, 30, 90].map(p => `<button class="btn small ${HP === p ? 'primary' : ''}" onclick="setPeriod(${p})">${p}日</button>`).join('')}
      </div>
      ${readout}
      ${chart}
    </div>`;
  }
  v.innerHTML = `
  <h2>履歴</h2>
  <div class="tabs">
    <button class="${HTAB === 'days' ? 'on' : ''}" onclick="setHTab('days')">日別</button>
    <button class="${HTAB === 'graph' ? 'on' : ''}" onclick="setHTab('graph')">グラフ</button>
  </div>
  ${body}`;
}

/* 履歴から任意の日付の記録を開く（過去日の追加入力用） */
function openAddDate() {
  MODAL_KIND = 'adddate';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">記録する日付を選択</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <div class="sub" style="margin-bottom:10px">選んだ日の詳細を開きます。メモ・アワードカウンター・ダーツライブ記録をあとから入力できます。</div>
        <input type="date" id="adddate" class="dateinput" value="${todayStr()}">
        <button class="btn primary big" style="margin-top:12px;margin-bottom:0" onclick="openDay(document.getElementById('adddate').value||todayStr())">この日を開く</button>
      </div>
    </div>
  </div>`;
}

/* ================= カレンダー ================= */
function calMove(dv) {
  CAL.m += dv;
  if (CAL.m < 0) { CAL.m = 11; CAL.y--; }
  if (CAL.m > 11) { CAL.m = 0; CAL.y++; }
  render();
}
function renderCal() {
  const { y, m } = CAL;
  const startDow = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  let cells = WDAYS.map(w => `<div class="wd">${w}</div>`).join('');
  for (let i = 0; i < startDow; i++) cells += '<div class="cc empty"></div>';
  for (let d = 1; d <= dim; d++) {
    const ds = ymd(new Date(y, m, d));
    const st = dayStatus(ds);
    let cls = 'cc', sym = '';
    if (st.activity) {
      if (st.total > 0 && st.met === st.total) { cls += ' ok'; sym = '✓'; }
      else if (st.met > 0) { cls += ' part'; sym = '△'; }
      else { cls += ' act'; sym = '・'; }
    }
    if (ds === todayStr()) cls += ' today';
    cells += `<div class="${cls}" onclick="openDay('${ds}')"><span class="d">${d}</span><span class="m">${sym}</span></div>`;
  }
  $('#view').innerHTML = `
  <h2>カレンダー</h2>
  <div class="card">
    <div class="calhead">
      <button onclick="calMove(-1)">‹</button>
      <span class="ttl">${y}年 ${m + 1}月</span>
      <button onclick="calMove(1)">›</button>
    </div>
    <div class="calgrid">${cells}</div>
    <div class="legend">
      <span>✓ 目標すべて達成</span><span>△ 一部達成</span><span>・ 記録あり</span>
    </div>
  </div>
  <div class="sub center">日付をタップすると詳細・過去の修正ができます</div>`;
}

/* ================= 日詳細モーダル ================= */
function openDay(ds) {
  MODAL_KIND = 'day';
  const cu = dayStats(ds, 'cu');
  const crG = gamesOn(ds, 'cri');
  const cr = dayStats(ds, 'cri');
  const mpr = mprOf(crG);
  const ctr = countersOn(ds);
  const goals = goalList(ds);
  const games = DB.games.filter(g => g.date === ds).sort((a, b) => a.ts - b.ts);
  const memo = (DB.days[ds] && DB.days[ds].memo) || '';
  const tm = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const e = DB.days[ds] || {};
  const shots = e.dlImages || [];
  const dlGames = games.filter(g => g.src === 'dl');

  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">${fmtDate(ds)}</span><button onclick="closeModal()">閉じる</button></div>

      ${goals.length ? `<div class="card"><h3>目標 ${goals.filter(g => g.met).length}/${goals.length}</h3>
        ${goals.map(g => `<div class="goal-row ${g.met ? 'met' : 'unmet'}"><span class="mk">${g.met ? '✓' : '○'}</span>${escHtml(g.label)}</div>`).join('')}
      </div>` : ''}

      <div class="card">
        <h3>スコア</h3>
        ${cu ? `<div class="line" style="font-size:15px;margin-bottom:4px">カウントアップ: ${cu.n}G${cu.dl ? '＋DL' : ''} / 最高 ${cu.best} / 最低 ${cu.min} / 平均 ${cu.avg.toFixed(1)}</div>` : ''}
        ${cr ? `<div class="line" style="font-size:15px">クリケットCU: ${cr.n}G${cr.dl ? '＋DL' : ''} / 最高 ${cr.best} / 最低 ${cr.min} / 平均 ${cr.avg.toFixed(1)}${mpr != null ? ` / MPR ${mpr.toFixed(2)}` : ''}</div>` : ''}
        ${!cu && !cr ? '<div class="sub">ゲーム記録なし</div>' : ''}
      </div>

      ${(() => {
        const db = dayBulls(ds);
        if (!db) return '';
        return `<div class="card">
          <h3>🎯 ブル（カウントアップ）</h3>
          <div class="statgrid" style="grid-template-columns:1fr 1fr;gap:10px">
            <div><div class="v">${db.b}</div><div class="l">ブル数${db.b - db.appB > 0 ? `<br>うちDL ${db.b - db.appB}` : ''}</div></div>
            <div><div class="v" style="color:var(--red)">${db.ib}</div><div class="l">インブル数${db.ib - db.appIb > 0 ? `<br>うちDL ${db.ib - db.appIb}` : ''}</div></div>
            <div><div class="v">${db.rounds ? (db.appB / db.rounds).toFixed(2) : '—'}</div><div class="l">1R平均ブル</div></div>
            <div><div class="v" style="color:var(--yel)">${db.rate != null ? db.rate.toFixed(1) + '%' : '—'}</div><div class="l">ブル率</div></div>
          </div>
          ${db.dl ? '<div class="sub" style="margin-top:6px">DL=ダーツライブの記録（手入力）分。1R平均ブル・ブル率はアプリ記録分のみで計算しています。</div>' : ''}
        </div>`;
      })()}

      ${steelCardHTML(ds, 'スティールの記録')}

      ${games.length ? `<div class="card"><h3>ゲーム一覧</h3>
        ${games.map(g => `<div class="game-row">
          <span class="tm">${g.src === 'dl' ? '<span class="badge dl">DL</span>' : tm(g.ts)}</span>
          <span class="ty"><span class="tybadge ${g.type}">${TYPE_LABEL[g.type]}</span>${g.steel ? '<span class="tybadge steel">🔩</span>' : ''}${dsetBadge(g)}</span>
          <span class="sc" ${hasBreakdown(g) ? `onclick="openBreakdown('${g.id}')" style="cursor:pointer"` : ''}>${qualBadge(g)}<span class="sub" style="font-weight:400">${gameSub(g)}</span>　${g.total}${hasBreakdown(g) ? ' <span class="sub">›</span>' : ''}</span>
          <button class="del" onclick="delGame('${g.id}','${ds}')">削除</button>
        </div>`).join('')}
      </div>` : ''}

      ${(() => {
        const ms = (DB.matches || []).filter(m => m.date === ds);
        if (!ms.length) return '';
        return `<div class="card"><h3>🤖 ROBOT対戦</h3>
          ${ms.map((m, i) => `<div class="game-row">
            <span class="tm">${m.result === 'win' ? '<span class="badge ok">WIN</span>' : m.result === 'lose' ? '<span class="badge">LOSE</span>' : '<span class="badge part">DRAW</span>'}</span>
            <span class="ty">${m.mode === '01' ? m.start : m.mode === 'cricket' ? 'CRICKET' : 'MEDLEY'}</span>
            <span class="sc" style="font-size:13px">vs Rt.${(+m.cpuRt).toFixed(1)}　${m.wins.me}-${m.wins.cpu}${m.ppr != null ? '　PPR ' + m.ppr : ''}${m.mpr != null ? '　MPR ' + m.mpr : ''}</span>
            <button class="del" onclick="delMatch('${m.id}','${ds}')">削除</button>
          </div>`).join('')}
          <div class="sub" style="margin-top:8px">練習レーティングには影響しません。</div>
        </div>`;
      })()}

      <div class="card dlcard">
        <h3><span class="badge dl">DARTSLIVE</span>　ダーツライブの記録</h3>
        ${dlSummaryHTML(e.dl)}
        ${shots.length ? `<div class="thumbs" style="margin-top:10px">${shots.map(id => `<span class="th"><img id="th-${id}" alt="スクリーンショット" onclick="viewShot('${id}')"><button class="x" onclick="delShot('${ds}','${id}')">×</button></span>`).join('')}</div>
          <div class="sub" style="margin-top:4px">以前に追加したスクリーンショット（タップで拡大、×で削除）</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
          <button class="btn small" onclick="openDLForm('${ds}')">✏️ ${e.dl ? '記録を編集' : '記録を入力'}</button>
          ${(e.dl || shots.length) ? `<button class="btn small danger" onclick="clearDLDay('${ds}')">🗑 この日のDL記録を削除</button>` : ''}
        </div>
        ${dlGames.length ? `<div class="sub" style="margin-top:4px">旧形式の取り込みスコア: ${dlGames.map(g => `${TYPE_LABEL[g.type]} ${g.total}`).join(' / ')}</div>` : ''}
        <div class="sub" style="margin-top:8px">アワードはカウンター合計に（内訳表示付き）、ブルはブル集計に、スコアはその日の最高・最低・平均に反映されます。</div>
      </div>

      <div class="card">
        <h3>フリースロー・弾かれ</h3>
        ${dayNumRow(ds, 'free', '投げたラウンド', 'R')}
        ${ftbRounds(ds).length ? `<div class="sub" style="margin:-2px 0 6px">うちボード入力 <b>${ftbRounds(ds).length}</b>R</div>` : ''}
        ${dayNumRow(ds, 'bounce', '弾かれた数', '本')}
        ${bounceByText(ds) ? `<div class="sub" style="margin-top:6px">狙い別: <b>${bounceByText(ds)}</b></div>` : ''}
        ${(triStat(triAllCell(ds)).rounds || dayNum(ds, 'triple') || dayNum(ds, 'notriple')) ? `<h3 class="ftsub" style="margin-top:12px">トリプル練習</h3>${triSummaryHTML(ds)}
        <div class="sub" style="margin-top:6px">トリプル練習のラウンドは投げたラウンドに含みますが、ブル率には入れていません。</div>` : ''}
      </div>
      <div class="card">
        <h3>アワードカウンター</h3>
        ${(() => { const sp = awardSplit(ds, false); return COUNTERS.map(c => counterRow(ds, c, ctr, false, sp)).join(''); })()}
      </div>
      ${(() => { const h = ftbAllHTML(ds); return h ? `<div class="card"><h3>フリースローのボード入力：全ダーツの位置（ベータ）</h3>${h}</div>` : ''; })()}

      <div class="card">
        <h3>メモ</h3>
        <textarea class="memo" placeholder="この日のメモ" oninput="memoInput('${ds}', this.value)">${escHtml(memo)}</textarea>
      </div>
    </div>
  </div>`;
  loadThumbs(ds);
}
function closeModal() {
  if (MODAL_KIND === 'qual' && G) {
    const was = G.qEditRound;
    G.qEditRound = null;
    if (was != null) qReset();          // 確定後シートを閉じた＝次のラウンドへ
  }
  MODAL_KIND = null; $('#modal-root').innerHTML = ''; render();
}
function delGame(id, ds) {
  if (!confirm('このゲームを削除しますか？')) return;
  DB.games = DB.games.filter(g => g.id !== id);
  saveDB();
  openDay(ds);
}
function delMatch(id, ds) {
  if (!confirm('この対戦記録を削除しますか？')) return;
  const m = (DB.matches || []).find(x => x.id === id);
  if (m && m.awards) {   // カウンターに足した分も取り消す
    const d = day(ds); d.rbAwards = d.rbAwards || {};
    for (const k in m.awards) d.rbAwards[k] = Math.max(0, (d.rbAwards[k] || 0) - m.awards[k]);
  }
  DB.matches = (DB.matches || []).filter(x => x.id !== id);
  saveDB();
  openDay(ds);
}

/* ================= 設定 ================= */
function renderSet() {
  const g = DB.settings.goals;
  $('#view').innerHTML = `
  <h2>設定</h2>

  ${dartPresetCardHTML()}

  <div class="card">
    <h3>目標レーティング（DARTSLIVE基準）</h3>
    <div class="set-row"><label>目標 Rt（1.0〜18.0、0で非表示）</label>
      <input type="number" min="0" max="18" step="0.1" value="${g.targetRt || 0}" onchange="setGoal('targetRt',this.value,true)"></div>
    ${g.targetRt > 0 ? `<div class="sub" style="margin-top:8px;line-height:1.8">
      Rt.${(+g.targetRt).toFixed(1)} のボーダー目安：<br>
      ・カウントアップ 平均 ${Math.round(tgtCountup(+g.targetRt))}点（PPR ${tgtPPR(+g.targetRt).toFixed(1)}）<br>
      ・クリケットCU ${Math.round(tgtCricket(+g.targetRt))}点（MPR ${tgtMPR(+g.targetRt).toFixed(2)}）<br>
      ・ブル率 ${tgtBull(+g.targetRt).toFixed(1)}%
    </div>` : '<div class="sub" style="margin-top:6px">設定するとホームとグラフに目標ボーダーが表示されます</div>'}
  </div>

  <div class="card">
    <h3>1日の目標スコア</h3>
    <div class="set-row"><label>カウントアップ（その日のベスト）</label>
      <input type="number" min="0" value="${g.cuBest || 0}" onchange="setGoal('cuBest',this.value)"></div>
    <div class="set-row"><label>クリケットCU（その日のベスト）</label>
      <input type="number" min="0" value="${g.criBest || 0}" onchange="setGoal('criBest',this.value)"></div>
    <div class="sub" style="margin-top:6px">0 にすると目標の対象外になります</div>
  </div>

  <div class="card">
    <h3>目標下限スコア</h3>
    <div class="set-row"><label>カウントアップ（この点を下回ったら警告）</label>
      <input type="number" min="0" value="${g.cuMin || 0}" onchange="setGoal('cuMin',this.value)"></div>
    <div class="set-row"><label>クリケットCU（この点を下回ったら警告）</label>
      <input type="number" min="0" value="${g.criMin || 0}" onchange="setGoal('criMin',this.value)"></div>
    <div class="sub" style="margin-top:6px">その日の最低スコアが下限を下回ると「⚠」で警告表示します。0 で無効。</div>
  </div>

  <div class="card">
    <h3>Practice Rating</h3>
    ${(() => {
      const c = prCfg();
      const num = (label, k, step, min, max) => `<div class="set-row"><label>${label}${prHelpBtn(k)}</label>
        <input type="number" step="${step}" min="${min}" max="${max}" value="${c[k]}" onchange="setRatingCfg('${k}',this.value)"></div>${prTip(k)}`;
      return `<div class="set-row"><label>算出方式${prHelpBtn('mode')}</label>
        <span style="display:flex;gap:6px">
          <button class="btn small ${isPracticeMode() ? 'primary' : ''}" onclick="setRatingMode('practice')">Practice</button>
          <button class="btn small ${isPracticeMode() ? '' : 'primary'}" onclick="setRatingMode('legacy')">旧方式</button>
        </span></div>${prTip('mode')}
        ${num('対象にする直近ゲーム数', 'recentN', 1, 5, 200)}
        ${num('重み: 直近1〜10G', 'w1', 0.05, 0, 2)}
        ${num('重み: 11〜20G前', 'w2', 0.05, 0, 2)}
        ${num('重み: 21〜30G前', 'w3', 0.05, 0, 2)}
        ${num('Skill Stat の加重平均比率', 'avgRatio', 0.05, 0, 1)}
        ${num('Skill Stat の中央値比率', 'medRatio', 0.05, 0, 1)}
        ${num('総合での 01 の比率', 'mix01', 0.05, 0, 1)}
        ${num('総合での CRICKET の比率', 'mixCri', 0.05, 0, 1)}
        ${num('Consistency が0点になる変動係数', 'cvZero', 0.01, 0.05, 1)}
        ${num('Trend の比較窓（ゲーム数）', 'trendWindow', 1, 3, 50)}
        ${num('Match Transfer に使う本番記録の件数', 'transferN', 1, 1, 30)}
        <button class="btn" style="margin-top:8px;margin-bottom:0" onclick="resetRatingCfg()">既定値に戻す</button>
        <div class="sub" style="margin-top:8px">Practice Rating は公式レーティングではありません。境界表は DARTSLIVE 1〜18 / PHOENIX 1〜30 の実表を rating.js の RT_TABLES_DEFAULT で管理しています（DB.settings.ratingTables で上書き可）。<br>
        「旧方式」に切り替えると、Practice Rating 導入前の算出方法（単純平均・PPR=5Rt+30）に戻ります。</div>`;
    })()}
  </div>

  <div class="card">
    <h3>ラウンドタイマー</h3>
    <div class="set-row"><label>ラウンド確定からのカウントダウン（秒）<br><span class="sub">0にするとタイマーを表示しません</span></label>
      <input type="number" min="0" max="120" value="${DB.settings.timerSec == null ? 12 : DB.settings.timerSec}" onchange="setSetting('timerSec',this.value)"></div>
    <div class="set-row"><label>0秒になったら音で知らせる</label>
      <button class="btn small ${DB.settings.timerSound === false ? '' : 'primary'}" onclick="toggleSetting('timerSound')">${DB.settings.timerSound === false ? 'OFF' : 'ON'}</button></div>
    <div class="sub" style="margin-top:6px">カウントアップ / クリケットCU の入力画面の右下に表示します。ラウンド確定でスタートし、0秒で「投げる！」に変わります。タップで再スタートできます。</div>
  </div>

  <div class="card">
    <h3>スロー品質評価</h3>
    <div class="set-row"><label>記録方式${prHelpBtn('qualMode')}</label>
      <span style="display:flex;gap:6px">
        <button class="btn small ${qItemMode() ? 'primary' : ''}" onclick="setQualMode('item')">項目ごと</button>
        <button class="btn small ${qItemMode() ? '' : 'primary'}" onclick="setQualMode('round')">ラウンドごと</button>
      </span></div>${prTip('qualMode')}
    <div class="set-row"><label>ラウンド確定後に評価シートを自動で開く<br><span class="sub">折りたたみ（縦1画面）のときだけ。開いた状態では右カラムに常時表示します</span></label>
      <button class="btn small ${DB.settings.qualSheet === false ? '' : 'primary'}" onclick="toggleSetting('qualSheet')">${DB.settings.qualSheet === false ? 'OFF' : 'ON'}</button></div>
    <div class="sub" style="margin-top:6px">${escHtml(QUAL_TIP)}</div>
  </div>

  <div class="card">
    <h3>練習セット</h3>
    ${setList().length
      ? setList().map(x => {
        const on = (setCurrent() || {}).id === x.id;
        return `<div class="setlist ${on ? 'on' : ''}">
          <div class="nm">${on ? '<span class="mk">✔</span>' : ''}${escHtml(x.name)}<br><span class="sub">${setSequence(x).length}ゲーム</span></div>
          <div class="ops">
            <button class="btn small ${on ? 'primary' : ''}" onclick="setSelect('${x.id}')">${on ? '選択中' : '選択'}</button>
            <button class="btn small" onclick="openSetEdit('${x.id}')">編集</button>
            <button class="btn small danger" onclick="setDel('${x.id}')">削除</button>
          </div>
        </div>`;
      }).join('')
      : '<div class="sub">まだ登録がありません。</div>'}
    <button class="btn big" style="margin:10px 0 0" onclick="openSetEdit(null)">＋ 練習セットを作る</button>
    <div class="sub" style="margin-top:6px">「選択」したセットがプレイ画面に出ます。ゲームの種類・回数・順番を決めておくと、順番どおりに進められます。</div>
  </div>

  <div class="card">
    <h3>ゲームの表示/非表示</h3>
    ${GAME_LIST.map(x => `<div class="set-row"><label>${escHtml(x.label)}</label>
      <button class="btn small ${(DB.settings.hide||{})[x.k] ? '' : 'primary'}" onclick="toggleHide('${x.k}')">${(DB.settings.hide||{})[x.k] ? '非表示' : '表示'}</button></div>`).join('')}
    <div class="sub" style="margin-top:6px">非表示にするとプレイ画面のボタンが消えます（記録は残ります）。</div>
  </div>

  <div class="card">
    <h3>アップラウンド</h3>
    <div class="set-row"><label>ラウンド数</label>
      <input type="number" min="1" max="99" value="${g.upRounds || 15}" onchange="setGoal('upRounds',this.value)"></div>
    <div class="sub" style="margin-top:6px">投げ始めのアップで数えるラウンド数。既定は15Rです。</div>
  </div>

  <div class="card">
    <h3>ブルチャレンジ</h3>
    <div class="set-row"><label>目標点数</label>
      <input type="number" min="0" value="${g.bullTarget || 0}" onchange="setGoal('bullTarget',this.value)"></div>
    <div class="sub" style="margin-top:6px">ダブルブル+2 / シングルブル+1 / その他−1 の累計がこの点数に達したら達成。0 で未設定（手動終了のみ）。</div>
  </div>

  <div class="card">
    <h3>アレンジ練習の上がりパターン</h3>
    ${(() => {
      const list = favSorted();
      return `${list.length ? list.slice(0, 5).map(favRow).join('') + (list.length > 5 ? `<div class="sub" style="margin-top:6px">ほか${list.length - 5}件</div>` : '')
        : '<div class="sub">よく使う上がり方を登録すると、アレンジ練習で一覧の先頭に表示されます。</div>'}
        <button class="btn big" style="margin-top:10px;margin-bottom:0" onclick="openFavSettings()">★ パターンを登録・編集（${list.length}件）</button>`;
    })()}
  </div>

  <div class="card">
    <h3>菊池山口練習法</h3>
    <div class="set-row"><label>目標投数（全ナンバー10マーク）</label>
      <input type="number" min="0" value="${g.kikTarget || 0}" onchange="setGoal('kikTarget',this.value)"></div>
    <div class="sub" style="margin-top:6px">20〜15とBULLで各10マークするまでの総投数の目標。少ないほど良い記録です。0 で未設定。</div>
  </div>

  <div class="card">
    <h3>クリケチャレンジ</h3>
    <div class="set-row"><label>クリケナンバーの目標点数</label>
      <input type="number" min="0" value="${g.crkTarget || 0}" onchange="setGoal('crkTarget',this.value)"></div>
    <div class="sub" style="margin-top:6px">指定ナンバーの トリプル+3 / ダブル+2 / シングル+1 / それ以外−2 の累計がこの点数に達したら達成。0 で未設定（手動終了のみ）。</div>
  </div>


  <div class="card">
    <h3>本番（ダーツライブ）記録</h3>
    ${(() => {
      const L = DB.live || [];
      const e = liveEstimate();
      const list = L.length
        ? L.map((r, i) => `<div class="game-row">
            <span class="tm">${escHtml(r.date || '—')}</span>
            <span class="ty">Rt.${r.rt != null ? (+r.rt).toFixed(2) : '—'}</span>
            <span class="sc" style="font-size:13px">01 ${r.a01 != null ? r.a01 : '—'} / MPR ${r.mpr != null ? r.mpr : '—'}${(r.legs01 || []).length || (r.legscri || []).length ? ' <span class="badge dl">LEG</span>' : ''}</span>
            <button class="del" onclick="delLive(${i})">削除</button>
          </div>`).join('')
        : '<div class="sub">まだ本番記録がありません</div>';
      const status = e ? `<div class="sub" style="margin-top:8px;line-height:1.8">
        本番記録 ${e.n} / ${e.target} 件${e.n < e.target ? `（あと${e.target - e.n}件で安定）` : '（十分たまりました）'}<br>
        学習した落ち幅 −${e.avgDrop.toFixed(2)} / 本番のムラ σ≈${e.sigma.toFixed(1)}<br>
        → 本番想定 Rt.${e.down.toFixed(1)}〜${e.up.toFixed(1)}（${e.baseLabel}ベース・ホームに表示）</div>` : '';
      return list + status + `
        <button class="btn big" style="margin-top:10px;margin-bottom:0" onclick="openLiveForm(null)">＋ 本番記録を追加</button>
        <div class="sub" style="margin-top:8px">ダーツライブの成績（レーティング・01平均・クリケMPR・各LEG）を入れると、練習との差から本番想定Rt（レンジ）を算出します。スクショ読み取りも可。</div>`;
    })()}
  </div>

  ${placesCardHTML()}

  <div class="card">
    <h3>ブル設定（カウントアップ）</h3>
    <div class="radio-row">
      <button class="${DB.settings.bullMode === 'fat' ? 'on' : ''}" onclick="setBull('fat')">ファットブル（50/50）</button>
      <button class="${DB.settings.bullMode === 'separate' ? 'on' : ''}" onclick="setBull('separate')">セパレート（25/50）</button>
    </div>
    <div class="sub" style="margin-top:8px">保存済みのゲームには影響しません。レーティングはファットブル基準です。</div>
  </div>

  <div class="card">
    <h3>自動カウントのルール</h3>
    <ul class="rules">
      ${COUNTERS.map(c => `<li>${escHtml(c.label)}: ${c.auto ? escHtml(c.auto) : '手動カウントのみ'}</li>`).join('')}
      <li>BLACK は自動・手動ともハットトリックにも +1 されます</li>
    </ul>
  </div>

  <div class="card">
    <h3>データ管理</h3>
    ${location.origin !== new URL(APP_HOME_URL).origin ? '<button class="btn primary big" onclick="migrateToGithub()">📦 GitHub版アプリへデータを引き継ぐ</button>' : ''}
    <button class="btn big" onclick="exportData()">📤 バックアップをダウンロード</button>
    <button class="btn big" onclick="document.getElementById('imp').click()">📥 バックアップから復元</button>
    <input type="file" id="imp" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <button class="btn big danger" style="margin-bottom:0" onclick="wipeData()">🗑 全データを削除</button>
    <div class="sub" style="margin-top:8px">データはこの端末のブラウザ内に保存されています。機種変更前などにバックアップしてください。</div>
  </div>`;
}
function setGoal(k, v, dec) {
  DB.settings.goals[k] = dec ? Math.max(0, Math.min(18, parseFloat(v) || 0)) : Math.max(0, parseInt(v, 10) || 0);
  saveDB();
  if (k === 'targetRt') render();   // ボーダー表示を即更新
}
/* プレイ中の目標点数入力（点数カードに置く。触らなければ設定値のまま進む） */
function targetRowHTML(k) {
  const v = +DB.settings.goals[k] || 0;
  return `<div class="tgtset">
    <span class="lb">目標点数</span>
    <input type="number" min="0" step="5" value="${v || ''}" placeholder="なし" onfocus="selAll(this)" onchange="setTargetNow('${k}', this.value)">
    <span class="lb">点</span>
    <span class="sub">${v > 0 ? '到達で自動終了' : '0/空欄なら手動で終了'}</span>
  </div>`;
}
/* プレイ中に目標点数を変える（設定画面の値と同じものを書き換える） */
function setTargetNow(k, v) {
  DB.settings.goals[k] = Math.max(0, parseInt(v, 10) || 0);
  saveDB();
  if (MODAL_KIND === 'crknum') { openCrkNumberSelect(); return; }   // モーダル内は開き直して表示だけ更新
  render();
}
function setGoalCounter(k, v) { DB.settings.goals.counters[k] = Math.max(0, parseInt(v, 10) || 0); saveDB(); }
function toggleHide(k) {
  DB.settings.hide = DB.settings.hide || {};
  DB.settings.hide[k] = !DB.settings.hide[k];
  saveDB(); render();
}
/* 目標下限を下回っていないかの警告 */
function warnList(ds) {
  const g = DB.settings.goals, out = [];
  [['cu', 'カウントアップ', g.cuMin], ['cri', 'クリケットCU', g.criMin]].forEach(([t, label, lim]) => {
    if (!lim || lim <= 0) return;
    const s = dayStats(ds, t);
    if (s && s.min < lim) out.push({ label, min: s.min, lim });
  });
  return out;
}
function setBull(m) { DB.settings.bullMode = m; saveDB(); render(); }

function exportData() {
  const blob = new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dartslog-backup-' + todayStr() + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
}
function importData(inp) {
  const f = inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d.settings || !Array.isArray(d.games)) throw new Error('format');
      if (confirm('現在のデータをバックアップの内容で置き換えます。よろしいですか？')) {
        DB = d; saveDB(); DB = loadDB(); render();
        alert('復元しました');
      }
    } catch (e) { alert('ファイルを読み込めませんでした'); }
    inp.value = '';
  };
  r.readAsText(f);
}
function wipeData() {
  if (!confirm('すべての記録・設定を削除します。よろしいですか？')) return;
  if (!confirm('本当に削除しますか？この操作は元に戻せません。')) return;
  DB = initDB(); saveDB(); render();
}

/* ================= ダーツライブ記録 =================
   以前はスクショを追加して画像から読み取っていたが、今はすべて手入力。保存済みの画像は日別詳細で表示・削除だけできる */
/* 画像は容量が大きいため localStorage ではなく IndexedDB に保存する */
let IDB = null;
function idb() {
  return new Promise((res, rej) => {
    if (IDB) return res(IDB);
    const q = indexedDB.open('dartslog', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('imgs');
    q.onsuccess = () => { IDB = q.result; res(IDB); };
    q.onerror = () => rej(q.error);
  });
}
function imgGet(id) {
  return idb().then(d => new Promise((res, rej) => {
    const r = d.transaction('imgs').objectStore('imgs').get(id);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function imgDel(id) {
  return idb().then(d => new Promise((res, rej) => {
    const t = d.transaction('imgs', 'readwrite');
    t.objectStore('imgs').delete(id);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  }));
}

async function delShot(ds, id) {
  if (!confirm('この画像を削除しますか？')) return;
  await imgDel(id).catch(() => {});
  const d = day(ds);
  d.dlImages = (d.dlImages || []).filter(x => x !== id);
  d.ocrRead = (d.ocrRead || []).filter(x => x !== id);
  saveDB();
  openDay(ds);
}
/* その日のダーツライブ記録をまとめて削除（アワード・ブル・スコア・スクショ・読み取り済み印） */
async function clearDLDay(ds) {
  const d = day(ds);
  const shots = (d.dlImages || []).length;
  const aw = (d.dl && d.dl.awards) ? Object.keys(d.dl.awards).length : 0;
  const parts = [];
  if (d.dl && (d.dl.rt != null || d.dl.stats || d.dl.best || d.dl.games)) parts.push('レーティング・スタッツ・ゲーム数');
  if (aw) parts.push(`アワード${aw}種`);
  if (d.dl && d.dl.bulls) parts.push('ブル本数');
  if (d.dl && (d.dl.places || []).length) parts.push('場所');
  if (d.dl && (d.dl.cu || d.dl.cri)) parts.push('スコア');
  if (shots) parts.push(`スクリーンショット${shots}枚`);
  if (!confirm(`${fmtDate(ds)} のダーツライブ記録を削除します。\n${parts.length ? '・' + parts.join('\n・') : ''}\n\nよろしいですか？`)) return;
  for (const id of (d.dlImages || [])) await imgDel(id).catch(() => {});
  d.dl = null; d.dlImages = []; d.ocrRead = [];
  DB.games = DB.games.filter(g => !(g.date === ds && g.src === 'dl'));   // 旧形式の取り込みスコアも除去
  saveDB();
  openDay(ds);
}
function loadThumbs(ds) {
  const e = DB.days[ds];
  if (!e || !e.dlImages) return;
  e.dlImages.forEach(async id => {
    const b = await imgGet(id).catch(() => null);
    const el = document.getElementById('th-' + id);
    if (b && el) el.src = URL.createObjectURL(b);
  });
}
async function viewShot(id) {
  const b = await imgGet(id).catch(() => null);
  if (!b) return;
  const u = URL.createObjectURL(b);
  const o = document.createElement('div');
  o.className = 'imgovl';
  o.onclick = () => { URL.revokeObjectURL(u); o.remove(); };
  o.innerHTML = `<img src="${u}" alt="スクリーンショット拡大">`;
  document.body.appendChild(o);
}

/* 外部スクリプトの読み込み（設定の本番記録のスクショ読み取りで Tesseract.js を CDN から読む） */
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = res;
    s.onerror = () => rej(new Error('script load failed'));
    document.head.appendChild(s);
  });
}
/* --- ダーツライブ記録の入力フォーム（すべて手入力） ---
   days[ds].dl = {
     rt（この日のレーティング 80%）, stats:{a01, mpr}（この日のスタッツ アベレージ）, cu:{avg, best, min}, best:{a01, mpr}（この日の最高スタッツ）,
     games:{g01, cri, prac, party}（プレイしたゲーム数）, bulls:{sb, db}, awards:{種別:回数}, places:[場所],
     cri:{best, min}（クリケットCU）, memo }
   cu.avg / cu.best / cu.min / cri はその日のカウントアップ・クリケットCUの最高・最低・平均にも反映する（dayStats） */
const DL_GAME_KEYS = [['g01', '01 GAMES'], ['cri', 'CRICKET'], ['prac', 'PRACTICE'], ['party', 'PARTY']];
/* 日別詳細に出す、その日のダーツライブ記録のまとめ */
/* ダーツライブの記録に入力するアワード（ダーツライブに ONE BULL のアワードはないので外す） */
const DL_COUNTERS = COUNTERS.filter(c => c.k !== 'onebull');
function dlSummaryHTML(dl) {
  if (!dl) return '<div class="sub">まだ記録がありません。「記録を入力」から入力できます。</div>';
  const v = x => (x != null && x !== '' ? escHtml(x) : '—');
  const st = dl.stats || {}, cu = dl.cu || {}, best = dl.best || {}, gm = dl.games || {}, aw = dl.awards || {};
  const L = [];
  if (dl.rt != null) L.push(`この日のレーティング（80%）: <b>${v(dl.rt)}</b>`);
  if (st.a01 != null || st.mpr != null || cu.avg != null) L.push(`スタッツ（アベレージ）: 01 ${v(st.a01)} / CRICKET ${v(st.mpr)} / COUNT-UP ${v(cu.avg)}`);
  if (best.a01 != null || best.mpr != null || cu.best != null) L.push(`最高スタッツ: 01 ${v(best.a01)} / CRICKET ${v(best.mpr)} / COUNT-UP ${v(cu.best)}`);
  if (DL_GAME_KEYS.some(([k]) => gm[k])) L.push(`プレイしたゲーム数: ${DL_GAME_KEYS.map(([k, l]) => `${l} ${v(gm[k] || 0)}`).join(' / ')}`);
  if (dl.bulls) L.push(`ブル: S-BULL ${v(dl.bulls.sb || 0)}本 / D-BULL ${v(dl.bulls.db || 0)}本`);
  if ((dl.places || []).length) L.push(`場所: ${dl.places.map(p => escHtml(p)).join('、')}`);
  if (cu.min != null) L.push(`カウントアップ最低: ${v(cu.min)}`);
  if (dl.cri) L.push(`クリケットCU: 最高 ${v(dl.cri.best)} / 最低 ${v(dl.cri.min)}`);
  const chips = COUNTERS.filter(c => aw[c.k] > 0);
  return `${L.map(t => `<div class="sub" style="margin-top:4px">${t}</div>`).join('')}
    ${chips.length ? `<div class="chips" style="margin-top:8px">${chips.map(c => `<span>${escHtml(c.label)} ×${v(aw[c.k])}</span>`).join('')}</div>` : ''}
    ${dl.memo ? `<div class="sub" style="margin-top:6px">📝 ${escHtml(dl.memo)}</div>` : ''}`;
}
/* 場所: 設定で登録した選択肢から複数選べるプルダウン。記録に残っている場所は、設定から消していても選択肢に出す */
function dlPlaceSelectHTML(sel) {
  const opts = [...new Set([...(DB.settings.places || []), ...sel])];
  if (!opts.length) return '<div class="sub">場所の選択肢がまだありません。設定 › ダーツライブの場所 で追加できます。</div>';
  return `<details class="msel" id="dl_places"><summary>${sel.length ? escHtml(sel.join('、')) : '選択してください'}</summary>
    <div class="msel-list">${opts.map(p => `<label><input type="checkbox" value="${escHtml(p)}"${sel.includes(p) ? ' checked' : ''} onchange="dlPlaceSum()"><span>${escHtml(p)}</span></label>`).join('')}</div></details>`;
}
function dlPlaceSum() {
  const el = document.getElementById('dl_places');
  const s = [...el.querySelectorAll('input:checked')].map(x => x.value);
  el.querySelector('summary').textContent = s.length ? s.join('、') : '選択してください';
}
function openDLForm(ds) {
  MODAL_KIND = 'dlform';
  const dl = (DB.days[ds] && DB.days[ds].dl) || {};
  const aw = dl.awards || {}, bl = dl.bulls || {}, cu = dl.cu || {}, cri = dl.cri || {}, st = dl.stats || {}, best = dl.best || {}, gm = dl.games || {};
  const v = x => (x != null ? escHtml(x) : '');
  const row = (id, label, val, step, ph) => `<div class="set-row"><label>${label}</label>
          <input type="number"${step ? ` step="${step}"` : ''} min="0" id="${id}" value="${v(val)}" placeholder="${ph || '—'}" onfocus="selAll(this)"></div>`;
  $('#modal-root').innerHTML = `
  <div class="ovl">
    <div class="modal">
      <div class="modal-head"><span class="ttl">DARTSLIVE記録の入力（${fmtDate(ds)}）</span><button onclick="openDay('${ds}')">キャンセル</button></div>
      <div class="card">
        <h3>この日のレーティング（80%）</h3>
        ${row('dl_rt', 'レーティング', dl.rt, '0.01')}
      </div>
      <div class="card">
        <h3>この日のスタッツ（アベレージ）</h3>
        ${row('dl_a01', '01 GAMES', st.a01, '0.01')}
        ${row('dl_mpr', 'CRICKET（MPR）', st.mpr, '0.01')}
        ${row('dl_cu_avg', 'COUNT-UP', cu.avg, '0.1')}
        <div class="sub" style="margin-top:6px">DATA画面の80%スタッツで統一して入力してください。</div>
      </div>
      <div class="card">
        <h3>この日の最高スタッツ</h3>
        ${row('dl_best01', '01ゲーム', best.a01, '0.01')}
        ${row('dl_bestcri', 'クリケット（MPR）', best.mpr, '0.01')}
        ${row('dl_cu_best', 'カウントアップ', cu.best)}
      </div>
      <div class="card">
        <h3>プレイしたゲーム数</h3>
        ${DL_GAME_KEYS.map(([k, l]) => row('dl_g_' + k, l, gm[k], '1', '0')).join('')}
      </div>
      <div class="card">
        <h3>ブル（S-BULL / D-BULL の本数）</h3>
        ${row('dl_sb', 'S-BULL（アウトブル）', bl.sb, '1', '0')}
        ${row('dl_db', 'D-BULL（インブル）', bl.db, '1', '0')}
        <div class="sub" style="margin-top:6px">履歴のブル数（S+D）・インブル数（D）に加算されます。空欄は0として扱います。</div>
      </div>
      <div class="card">
        <h3>アワード（この日のダーツライブでの回数）</h3>
        ${DL_COUNTERS.map(c => row('dl_' + c.k, escHtml(c.label), aw[c.k], '1', '0')).join('')}
      </div>
      <div class="card">
        <h3>場所</h3>
        ${dlPlaceSelectHTML(Array.isArray(dl.places) ? dl.places.map(String) : [])}
      </div>
      <div class="card">
        <h3>その他（任意）</h3>
        ${row('dl_cu_min', 'カウントアップ 最低得点', cu.min)}
        ${row('dl_cri_best', 'クリケットCU 最高得点', cri.best)}
        ${row('dl_cri_min', 'クリケットCU 最低得点', cri.min)}
        <div class="sub" style="margin:6px 0 10px">カウントアップ・クリケットCUの点数は、その日の最高・最低に反映され、それぞれ1ゲーム分として平均の計算にも含まれます。</div>
        <textarea class="memo" id="dl_memo" placeholder="ダーツライブに書いたメモ">${escHtml(dl.memo || '')}</textarea>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="applyDLForm('${ds}')">この内容で保存する</button>
        <button class="btn big" style="margin-bottom:0" onclick="openDay('${ds}')">キャンセル</button>
        <div class="sub" style="margin-top:8px">「保存」でこの日のダーツライブ記録を上書きします。キャンセルした場合は何も変更されません。</div>
      </div>
    </div>
  </div>`;
}
/* 数値入力をタップしたら中身を選択状態にして、そのまま打ち替えられるようにする */
function selAll(el) { setTimeout(() => { try { el.select(); } catch (e) { /* number 型で未対応のブラウザは無視 */ } }, 0); }
function applyDLForm(ds) {
  const d = day(ds);
  const num = id => {
    const el = document.getElementById(id);
    if (!el || el.value === '') return null;
    const n = parseFloat(el.value);
    return (isNaN(n) || n < 0) ? null : n;
  };
  const awards = {};
  DL_COUNTERS.forEach(c => {
    const n = Math.round(num('dl_' + c.k) || 0);
    if (n > 0) awards[c.k] = n;
  });
  // 入力欄から外したアワード（ONE BULL）に以前の記録があれば消さずに残す
  const prevAw = (d.dl && d.dl.awards) || {};
  COUNTERS.forEach(c => { if (!DL_COUNTERS.includes(c) && prevAw[c.k] > 0) awards[c.k] = prevAw[c.k]; });
  const dl = { awards };
  const rt = num('dl_rt');
  if (rt != null) dl.rt = rt;
  // この日のスタッツ（アベレージ）
  const a01 = num('dl_a01'), mprv = num('dl_mpr'), cuAvg = num('dl_cu_avg');
  if (a01 != null || mprv != null) dl.stats = { a01, mpr: mprv };
  // この日の最高スタッツ（カウントアップは cu.best = その日のカウントアップ最高にも反映）
  const b01 = num('dl_best01'), bcri = num('dl_bestcri');
  if (b01 != null || bcri != null) dl.best = { a01: b01, mpr: bcri };
  const cuBest = num('dl_cu_best'), cuMin = num('dl_cu_min');
  if (cuBest != null || cuMin != null) dl.cu = { best: cuBest, min: cuMin };
  if (cuAvg != null) { dl.cu = dl.cu || {}; dl.cu.avg = cuAvg; }
  const cri = { best: num('dl_cri_best'), min: num('dl_cri_min') };
  if (cri.best != null || cri.min != null) dl.cri = cri;
  // プレイしたゲーム数
  const games = {};
  DL_GAME_KEYS.forEach(([k]) => { const n = Math.round(num('dl_g_' + k) || 0); if (n > 0) games[k] = n; });
  if (Object.keys(games).length) dl.games = games;
  const sb = Math.round(num('dl_sb') || 0), db = Math.round(num('dl_db') || 0);
  if (sb > 0 || db > 0) dl.bulls = { sb, db };
  const pl = document.getElementById('dl_places');
  const places = pl ? [...pl.querySelectorAll('input:checked')].map(x => x.value) : [];
  if (places.length) dl.places = places;
  const memoEl = document.getElementById('dl_memo');
  const memoVal = memoEl ? memoEl.value.trim() : '';
  if (memoVal) dl.memo = memoVal;
  d.dl = dl;
  // 旧形式（スコアをゲームとして取り込み）のデータが残っていれば除去
  DB.games = DB.games.filter(g => !(g.date === ds && g.src === 'dl'));
  saveDB();
  openDay(ds);
}

/* ================= ダーツライブの場所（設定） =================
   DB.settings.places = [場所の名前]。ダーツライブ記録の「場所」の選択肢 */
function placesCardHTML() {
  const P = DB.settings.places || [];
  return `<div class="card">
    <h3>ダーツライブの場所</h3>
    ${P.map((p, i) => `<div class="set-row placerow">
      <input type="text" class="setname" value="${escHtml(p)}" onchange="renamePlace(${i}, this.value)">
      <button class="btn small danger" style="margin:0" onclick="delPlace(${i})">削除</button></div>`).join('') || '<div class="sub">まだ登録がありません</div>'}
    <div class="set-row placerow">
      <input type="text" class="setname" id="newplace" placeholder="例: ○○店" onkeydown="if(event.key==='Enter')addPlace()">
      <button class="btn small" style="margin:0" onclick="addPlace()">＋ 追加</button></div>
    <div class="sub" style="margin-top:6px">履歴の「ダーツライブの記録」で選べる場所です。名前を変えると、その場所を選んでいた記録も新しい名前になります。削除しても、すでに選んでいた記録はそのまま残ります。</div>
  </div>`;
}
function addPlace() {
  const el = document.getElementById('newplace');
  const name = el ? el.value.trim() : '';
  if (!name) return;
  DB.settings.places = DB.settings.places || [];
  if (DB.settings.places.includes(name)) { alert('同じ名前の場所がすでにあります'); return; }
  DB.settings.places.push(name);
  saveDB();
  render();
}
function renamePlace(i, val) {
  const P = DB.settings.places || [], old = P[i], name = String(val || '').trim();
  if (old == null) return;
  if (!name || name === old) { render(); return; }
  if (P.includes(name)) { alert('同じ名前の場所がすでにあります'); render(); return; }
  P[i] = name;
  Object.values(DB.days).forEach(e => {
    if (e && e.dl && Array.isArray(e.dl.places)) e.dl.places = [...new Set(e.dl.places.map(p => (p === old ? name : p)))];
  });
  saveDB();
  render();
}
function delPlace(i) {
  const P = DB.settings.places || [];
  if (P[i] == null || !confirm(`場所「${P[i]}」を選択肢から削除しますか？\n（すでにこの場所を選んでいた記録はそのまま残ります）`)) return;
  P.splice(i, 1);
  saveDB();
  render();
}

/* ================= 本番記録の入力（設定） ================= */
function openLiveForm(idx) {
  MODAL_KIND = 'live';
  const L = DB.live || [];
  const r = (idx != null && L[idx]) ? L[idx] : {};
  const v = x => (x != null && x !== '') ? x : '';
  const legs = a => (a || []).join(', ');
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">本番記録の${idx != null ? '編集' : '追加'}</span><button onclick="closeModal()">閉じる</button></div>
      <div class="card">
        <button class="btn small" id="live-ocr-btn" onclick="document.getElementById('liveshot').click()">📷 スクショから読み取る（DATA画面）</button>
        <input type="file" id="liveshot" accept="image/*" style="display:none" onchange="ocrLiveShot(this)">
        <div id="lf-ocrnote" class="sub" style="display:none;margin-top:8px;color:var(--yel)">⚠ 読み取り結果です。実際の値と見比べて修正してください（LEG明細は手入力）。</div>
      </div>
      <div class="card">
        <div class="set-row"><label>日付</label><input type="date" id="lf-date" class="dateinput" style="width:150px" value="${v(r.date) || todayStr()}"></div>
        <div class="set-row"><label>本番レーティング</label><input type="number" step="0.01" id="lf-rt" value="${v(r.rt)}" placeholder="8.98"></div>
        <div class="set-row"><label>01平均（1ラウンド）</label><input type="number" step="0.01" id="lf-01" value="${v(r.a01)}" placeholder="77.21"></div>
        <div class="set-row"><label>クリケMPR平均</label><input type="number" step="0.01" id="lf-mpr" value="${v(r.mpr)}" placeholder="2.40"></div>
        <div class="sub" style="margin-top:6px">80%STATS の値で統一して入力してください。</div>
      </div>
      <div class="card">
        <h3>各LEG明細（ブレ幅用・任意）</h3>
        <label class="sub">01（701）各LEGの自分のスタッツ（カンマ区切り）
          <textarea class="memo" id="lf-legs01" placeholder="91.14, 72.63, 97.75, 74.5, 48.5">${escHtml(legs(r.legs01))}</textarea>
        </label>
        <label class="sub" style="display:block;margin-top:8px">Cricket 各LEGの自分のMPR（カンマ区切り）
          <textarea class="memo" id="lf-legscri" placeholder="1.25, 2.2, 2.63, 2.5">${escHtml(legs(r.legscri))}</textarea>
        </label>
        <div class="sub" style="margin-top:6px">ゲームリザルトの各LEGの数値を入れると、本番でのムラ（下振れ・上振れ幅）を算出します。</div>
      </div>
      <div class="card">
        <button class="btn primary big" onclick="saveLiveForm(${idx != null ? idx : 'null'})">保存する</button>
        <button class="btn big ${idx != null ? '' : 'danger'}" style="margin-bottom:0" onclick="${idx != null ? `delLive(${idx})` : 'closeModal()'}">${idx != null ? '🗑 この記録を削除' : 'キャンセル'}</button>
      </div>
    </div>
  </div>`;
}
function numOrNull(id) {
  const el = document.getElementById(id);
  if (!el || el.value === '') return null;
  const n = parseFloat(el.value);
  return isNaN(n) ? null : n;
}
function saveLiveForm(idx) {
  const rec = {
    date: document.getElementById('lf-date').value || todayStr(),
    rt: numOrNull('lf-rt'),
    a01: numOrNull('lf-01'),
    mpr: numOrNull('lf-mpr'),
    legs01: parseNumList(document.getElementById('lf-legs01').value),
    legscri: parseNumList(document.getElementById('lf-legscri').value),
  };
  if (rec.rt == null) { alert('本番レーティングを入力してください'); return; }
  DB.live = DB.live || [];
  if (idx != null) DB.live[idx] = rec; else DB.live.push(rec);
  DB.live.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveDB();
  closeModal();
}
function delLive(idx) {
  if (!confirm('この本番記録を削除しますか？')) return;
  DB.live.splice(idx, 1);
  saveDB();
  closeModal();
}
function parseLiveText(text) {
  const decs = (text.match(/\d{1,3}\.\d{1,2}/g) || []).map(Number);
  const out = {};
  const rtC = decs.filter(n => n >= 1 && n <= 18);
  if (rtC.length) out.rt = rtC[0];
  const a01C = decs.filter(n => n >= 40 && n <= 140);
  if (a01C.length) out.a01 = a01C[0];
  const mprC = decs.filter(n => n >= 0.5 && n <= 6 && n !== out.rt);
  if (mprC.length) out.mpr = mprC[0];
  return out;
}
async function ocrLiveShot(inp) {
  const f = inp.files[0]; inp.value = '';
  if (!f) return;
  const btn = document.getElementById('live-ocr-btn');
  const orig = btn ? btn.textContent : '';
  try {
    if (btn) { btn.disabled = true; btn.textContent = '読み取り中…（初回は時間がかかります）'; }
    if (!window.Tesseract) await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
    const worker = await Tesseract.createWorker('eng');
    const res = await worker.recognize(f);
    await worker.terminate();
    const p = parseLiveText(res.data.text);
    if (p.rt != null && document.getElementById('lf-rt')) document.getElementById('lf-rt').value = p.rt;
    if (p.a01 != null && document.getElementById('lf-01')) document.getElementById('lf-01').value = p.a01;
    if (p.mpr != null && document.getElementById('lf-mpr')) document.getElementById('lf-mpr').value = p.mpr;
    const note = document.getElementById('lf-ocrnote'); if (note) note.style.display = 'block';
    if (btn) { btn.disabled = false; btn.textContent = orig; }
  } catch (e) {
    alert('読み取りに失敗しました。手入力してください。');
    if (btn) { btn.disabled = false; btn.textContent = orig; }
  }
}

/* ================= 旧アプリからのデータ引き継ぎ ================= */
const APP_HOME_URL = 'https://danksy2045.github.io/dartslog-6t157pir/';

function migrateToGithub() {
  try {
    // 記録データをURLに載せてGitHub版を開く（画像以外すべて引き継がれる）
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify(DB))));
    location.href = APP_HOME_URL + '#import=' + payload;
  } catch (e) { alert('データの変換に失敗しました'); }
}

function checkImportHash() {
  if (!location.hash.startsWith('#import=')) return;
  let d = null;
  try {
    d = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(8)))));
    if (!d.settings || !Array.isArray(d.games)) throw new Error('format');
  } catch (e) {
    history.replaceState(null, '', location.pathname + location.search);
    alert('引き継ぎデータを読み込めませんでした');
    return;
  }
  history.replaceState(null, '', location.pathname + location.search);
  if (confirm(`旧アプリのデータ（${d.games.length}ゲーム分）を取り込みますか？\nこのアプリに今あるデータは上書きされます。`)) {
    DB = d;
    saveDB();
    DB = loadDB();
    render();
    alert('引き継ぎが完了しました！');
  }
}

/* ================= ROBOT（CPU）対戦 ================= */
const RB_NUMS = [20, 19, 18, 17, 16, 15, 25];                                  // クリケット対象（25=BULL）
const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
let RB = null;        // 対戦状態
let RB_TIMER = null;  // CPU演出用タイマー

function rbClamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function neighborOf(n) {
  const i = BOARD_ORDER.indexOf(n);
  if (i < 0) return 1;
  return BOARD_ORDER[(i + (Math.random() < 0.5 ? -1 : 1) + 20) % 20];
}
function rbOutRule() { return DB.settings.outRule === 'double' ? 'double' : 'open'; }
function rbRobotRt() { return +DB.settings.robotRt || 8; }
function rb01Pts(d) { return d.seg === 25 ? 50 : d.seg * d.mult; }             // 対戦01はファットブル
function rbLabel(d) {
  if (!d || d.seg === 0) return 'MISS';
  if (d.seg === 25) return d.mult === 2 ? 'D-BULL' : 'BULL';
  return (d.mult === 3 ? 'T' : d.mult === 2 ? 'D' : 'S') + d.seg;
}

/* --- CPU の1投シミュレーション（レーティング→期待値を逆算して確率を解く） --- */
function cpuThrowTriple(rt, n) {
  const E = tgtPPR(rt) / 3;                                   // 1投の期待値
  const pT = rbClamp(0.03 + 0.027 * rt, 0.02, 0.55);
  const pMiss = rbClamp(0.25 - 0.012 * rt, 0.02, 0.25);
  const rest = Math.max(0, 1 - pT - pMiss);
  const pS = rbClamp((E - 60 * pT - 3 * rest) / 17, 0, rest); // 期待値が合うよう配分
  const x = Math.random();
  if (x < pT) return { seg: n, mult: 3 };
  if (x < pT + pS) return { seg: n, mult: 1 };
  if (x < pT + rest) return { seg: neighborOf(n), mult: 1 };
  return { seg: 0, mult: 0 };
}
function cpuThrowSingle(rt, n) {
  if (Math.random() < rbClamp(0.30 + 0.032 * rt, 0.25, 0.88)) return { seg: n, mult: 1 };
  const x = Math.random();
  if (x < 0.10) return { seg: n, mult: 2 };
  if (x < 0.16) return { seg: n, mult: 3 };
  if (x < 0.75) return { seg: neighborOf(n), mult: 1 };
  return { seg: 0, mult: 0 };
}
function cpuThrowDoubleAt(rt, n) {
  if (Math.random() < rbClamp(0.02 + 0.022 * rt, 0.02, 0.42)) return { seg: n, mult: 2 };
  const x = Math.random();
  if (x < 0.45) return { seg: n, mult: 1 };
  if (x < 0.72) return { seg: neighborOf(n), mult: 1 };
  return { seg: 0, mult: 0 };
}
function cpuThrowBull(rt) {
  const pD = rbClamp(0.02 + 0.018 * rt, 0.01, 0.35);
  const pS = rbClamp(0.10 + 0.030 * rt, 0.10, 0.55);
  const x = Math.random();
  if (x < pD) return { seg: 25, mult: 2 };
  if (x < pD + pS) return { seg: 25, mult: 1 };
  if (x < pD + pS + 0.28) return { seg: [20, 3, 19, 17, 1, 7][Math.floor(Math.random() * 6)], mult: 1 };
  return { seg: 0, mult: 0 };
}
/* 上がり目（CPUの狙い / 自分へのヒント表示にも使う） */
function pick01Aim(remain, rule) {
  if (rule === 'double') {
    if (remain === 50) return { kind: 'BULL' };
    if (remain <= 40 && remain % 2 === 0) return { kind: 'D', n: remain / 2 };
    for (const leave of [40, 32, 24, 16, 8]) {
      const need = remain - leave;
      if (need >= 1 && need <= 20) return { kind: 'S', n: need };
      if (need >= 21 && need <= 60 && need % 3 === 0) return { kind: 'T', n: need / 3 };
    }
    return { kind: 'T', n: 20 };
  }
  if (remain <= 20) return { kind: 'S', n: remain };
  if (remain === 50) return { kind: 'BULL' };
  if (remain <= 40 && remain % 2 === 0) return { kind: 'D', n: remain / 2 };
  if (remain <= 60 && remain % 3 === 0) return { kind: 'T', n: remain / 3 };
  if (remain < 60) {
    for (const leave of [20, 40, 16, 32]) {
      const need = remain - leave;
      if (need >= 1 && need <= 20) return { kind: 'S', n: need };
    }
    return { kind: 'S', n: 20 };
  }
  return { kind: 'T', n: 20 };
}
function aimText(a) { return a.kind === 'BULL' ? 'BULL' : a.kind + a.n; }
function cpuNext01(c) {
  const rt = RB.cpuRt, a = pick01Aim(c.cpuRemain, rbOutRule());
  if (a.kind === 'BULL') return cpuThrowBull(rt);
  if (a.kind === 'D') return cpuThrowDoubleAt(rt, a.n);
  if (a.kind === 'S') return cpuThrowSingle(rt, a.n);
  return cpuThrowTriple(rt, a.n);
}
function cpuCricketAim(c) {
  for (const n of RB_NUMS) if ((c.cpuMarks[n] || 0) < 3) return n;   // 未クローズの高い順
  for (const n of RB_NUMS) if ((c.myMarks[n] || 0) < 3) return n;    // 全閉じ後は得点稼ぎ
  return 20;
}
function cpuNextCricket(c) {
  const rt = RB.cpuRt, n = cpuCricketAim(c), m = tgtMPR(rt) / 3;   // 1投の期待マーク
  if (n === 25) {
    const pD = rbClamp(m / 4, 0.01, 0.35);
    const pS = rbClamp(m - 2 * pD, 0, Math.max(0, 1 - pD));
    const x = Math.random();
    if (x < pD) return { seg: 25, mult: 2 };
    if (x < pD + pS) return { seg: 25, mult: 1 };
    return { seg: [20, 3, 19, 17][Math.floor(Math.random() * 4)], mult: 1 };
  }
  // 期待マークが目標と一致するよう T/D/S を配分（T で超える場合は T 自体を下げる）
  let pT = rbClamp(0.02 + 0.025 * rt, 0.01, 0.50), pD = 0, pS = 0;
  const need = m - 3 * pT;
  if (need <= 0) pT = rbClamp(m / 3, 0.01, 1);
  else { pD = Math.min(0.08, need / 2); pS = rbClamp(need - 2 * pD, 0, Math.max(0, 1 - pT - pD)); }
  const x = Math.random();
  if (x < pT) return { seg: n, mult: 3 };
  if (x < pT + pD) return { seg: n, mult: 2 };
  if (x < pT + pD + pS) return { seg: n, mult: 1 };
  return { seg: neighborOf(n), mult: 1 };
}

/* --- 対戦の進行 --- */
function setRobotRt(v) { DB.settings.robotRt = rbClamp(parseFloat(v) || 8, 1, 18); saveDB(); render(); }
function setOutRule(r) { DB.settings.outRule = r; saveDB(); render(); }
function openRobot() { RB = null; PAGE = 'robot'; render(); }
function rbExit() {
  if (RB && RB.stage === 'play' && !confirm('対戦を中止しますか？（記録は残りません）')) return;
  clearTimeout(RB_TIMER); RB = null; PAGE = 'robot'; render();
}
function rbChoose(mode) {
  RB = { mode, steel: STEEL ? 1 : 0, cpuRt: rbRobotRt(), start: 701, wins: { me: 0, cpu: 0 }, legs: [], legIdx: 0, stage: 'sel', awards: {} };
  if (mode === 'cricket') { RB.stage = 'cork'; RB.cork = null; RB.corkKind = null; }
  render();
}
function rbSet01(start) { RB.start = start; RB.stage = 'cork'; RB.cork = null; RB.corkKind = null; render(); }
// メドレー構成: 01 → クリケット → 01
function rbLegType(i) { return RB.mode === 'medley' ? (i === 1 ? 'cricket' : '01') : (RB.mode === '01' ? '01' : 'cricket'); }

/* コーク: 種別（インナー/アウター/外し）＋ビット距離で比較。距離が近い方が先攻 */
const CORK_MAX = [3, 5, 12];   // 各種別で入力できるビット距離の目安上限
function corkKindLabel(k) { return k === 0 ? 'インナーブル' : k === 1 ? 'アウターブル' : '外し'; }
function corkDistLabel(k) { return k === 0 ? 'センタービットから' : k === 1 ? 'インブルラインから' : 'アウターブルラインから'; }
function corkText(t) { return `${corkKindLabel(t.kind)} ${t.bits}ビット`; }
function corkCmp(a, b) { return a.kind !== b.kind ? a.kind - b.kind : a.bits - b.bits; }  // 小さいほど良い
function cpuCorkThrow(rt) {
  const pIn = rbClamp(0.02 + 0.018 * rt, 0.01, 0.35);
  const pOut = rbClamp(0.10 + 0.030 * rt, 0.10, 0.55);
  const x = Math.random();
  const kind = x < pIn ? 0 : x < pIn + pOut ? 1 : 2;
  // レーティングが高いほど中心寄り（分布を 0 側へ強く歪ませる）
  const bits = Math.floor(Math.pow(Math.random(), 1 + rt / 6) * (CORK_MAX[kind] + 1));
  return { kind, bits };
}
function rbCorkKind(k) { RB.corkKind = k; render(); }
function rbCorkBits(bits) {
  const me = { kind: RB.corkKind, bits };
  const cpu = cpuCorkThrow(RB.cpuRt);
  const d = corkCmp(me, cpu);
  RB.cork = { me, cpu, tie: d === 0, winner: d === 0 ? null : (d < 0 ? 'me' : 'cpu') };
  RB.corkKind = null;
  render();
}
function rbCorkRetry() { RB.cork = null; RB.corkKind = null; render(); }
function rbStartMatch() {
  RB.first = RB.cork.winner;
  rbStartLeg();
}
function rbStartLeg() {
  const type = rbLegType(RB.legIdx);
  const marks = {}; RB_NUMS.forEach(n => { marks[n] = 0; });
  RB.cur = {
    type, start: RB.start,
    myRemain: RB.start, cpuRemain: RB.start,
    myMarks: { ...marks }, cpuMarks: { ...marks }, myScore: 0, cpuScore: 0,
    round: 1, first: RB.first, turn: RB.first,
    myDarts: [], cpuDarts: [], turnStart: RB.start,
    myRounds: 0, myScored: 0, turnScored: 0, myMarkCount: 0, myDartCount: 0,
    cpuTurnStart: RB.start, log: [], awards: {},
    over: false, winner: null, bust: false, msg: '',
  };
  RB.stage = 'play';
  render();
  if (RB.cur.turn === 'cpu') rbCpuTurn();
}

/* ラウンド履歴の記録（終わったラウンドのスコアと、どのナンバーに入ったか） */
function rbLogTurn(c, who) {
  const darts = who === 'me' ? c.myDarts : c.cpuDarts;
  if (!darts || !darts.length) return;
  let pts;
  if (c.type === '01') pts = who === 'me' ? c.turnScored : Math.max(0, c.cpuTurnStart - c.cpuRemain);
  else pts = darts.reduce((s, d) => s + (RB_NUMS.includes(d.seg) ? d.mult : 0), 0);
  c.log.push({
    r: c.round, who, labels: darts.map(rbLabel), pts,
    bust: c.type === '01' && pts === 0 && darts.length === 3 && c.bust,
    remain: c.type === '01' ? (who === 'me' ? c.myRemain : c.cpuRemain) : (who === 'me' ? c.myScore : c.cpuScore),
  });
}
/* 自分のラウンドからアワードを自動判定して蓄積（ROBOT対戦分もカウンターへ） */
function rbCollectAwards(c) {
  if (!c.myDarts || c.myDarts.length < 3) return;
  const a = detectAwards(c.myDarts, c.type === 'cricket' ? 'cri' : 'cu');
  for (const k in a) c.awards[k] = (c.awards[k] || 0) + a[k];
}

/* 自分の1投 */
function rbHit(seg, mult) {
  const c = RB && RB.cur;
  if (!c || c.over || c.turn !== 'me' || c.myDarts.length >= 3) return;
  const d = { seg, mult };
  RB.flash = { seg, mult };
  c.myDarts.push(d); c.myDartCount++;
  if (c.type === '01') {
    const rule = rbOutRule(), pts = rb01Pts(d), after = c.myRemain - pts;
    const isDbl = d.mult === 2;
    let bust = false, fin = false;
    if (after < 0) bust = true;
    else if (after === 0) { if (rule === 'double' && !isDbl) bust = true; else fin = true; }
    else if (after === 1 && rule === 'double') bust = true;
    if (bust) {
      c.myRemain = c.turnStart; c.myScored -= c.turnScored; c.turnScored = 0;   // このターン分は無効
      c.bust = true; c.msg = 'BUST!';
      render(); RB_TIMER = setTimeout(() => rbEndTurn('me'), 900); return;
    }
    c.myRemain = after; c.myScored += pts; c.turnScored += pts;
    if (fin) { c.over = true; c.winner = 'me'; render(); RB_TIMER = setTimeout(rbFinishLeg, 700); return; }
  } else {
    c.myMarkCount += rbApplyCricket(c, 'me', d);
    if (rbCricketWin(c, 'me')) { c.over = true; c.winner = 'me'; render(); RB_TIMER = setTimeout(rbFinishLeg, 700); return; }
  }
  if (c.myDarts.length >= 3) { render(); RB_TIMER = setTimeout(() => rbEndTurn('me'), 600); return; }
  render();
}
function rbUndo() {
  const c = RB && RB.cur;
  if (!c || c.over || c.turn !== 'me' || !c.myDarts.length) return;
  const d = c.myDarts.pop(); c.myDartCount--;
  if (c.type === '01') { const p = rb01Pts(d); c.myRemain += p; c.myScored -= p; c.turnScored -= p; }
  else { rbUndoCricket(c, 'me', d); }
  render();
}
/* クリケットのマーク適用（戻り値=獲得マーク数）。巻き戻せるよう内訳をダーツに記録する */
function rbApplyCricket(c, who, d) {
  const n = d.seg;
  d.used = 0; d.pts = 0;
  if (!RB_NUMS.includes(n)) return 0;
  const mine = who === 'me' ? c.myMarks : c.cpuMarks;
  const opp = who === 'me' ? c.cpuMarks : c.myMarks;
  const marks = d.mult;
  const used = Math.min(marks, Math.max(0, 3 - (mine[n] || 0)));
  mine[n] = (mine[n] || 0) + used;
  d.used = used;
  const excess = marks - used;
  if (excess > 0 && (opp[n] || 0) < 3) {
    d.pts = (n === 25 ? 25 : n) * excess;
    if (who === 'me') c.myScore += d.pts; else c.cpuScore += d.pts;
  }
  return marks;
}
function rbUndoCricket(c, who, d) {
  const n = d.seg;
  if (!RB_NUMS.includes(n)) return;
  const mine = who === 'me' ? c.myMarks : c.cpuMarks;
  mine[n] = Math.max(0, (mine[n] || 0) - (d.used || 0));
  if (d.pts) { if (who === 'me') c.myScore -= d.pts; else c.cpuScore -= d.pts; }
  if (who === 'me') c.myMarkCount -= d.mult;
}
function rbCricketWin(c, who) {
  const m = who === 'me' ? c.myMarks : c.cpuMarks;
  if (!RB_NUMS.every(n => (m[n] || 0) >= 3)) return false;
  return (who === 'me' ? c.myScore : c.cpuScore) >= (who === 'me' ? c.cpuScore : c.myScore);
}

/* CPUのターン（0.5秒間隔で1投ずつ） */
function rbCpuTurn() {
  const c = RB && RB.cur;
  if (!c || c.over) return;
  c.cpuDarts = []; c.msg = '';
  const turnStart = c.cpuRemain;
  c.cpuTurnStart = turnStart;
  let i = 0;
  const step = () => {
    if (!RB || RB.cur !== c || c.over) return;
    const d = c.type === '01' ? cpuNext01(c) : cpuNextCricket(c);
    c.cpuDarts.push(d);
    if (c.type === '01') {
      const rule = rbOutRule(), after = c.cpuRemain - rb01Pts(d);
      let bust = false, fin = false;
      if (after < 0) bust = true;
      else if (after === 0) { if (rule === 'double' && d.mult !== 2) bust = true; else fin = true; }
      else if (after === 1 && rule === 'double') bust = true;
      if (bust) {
        c.cpuRemain = turnStart; c.msg = 'ROBOT BUST!';
        render(); RB_TIMER = setTimeout(() => rbEndTurn('cpu'), 900); return;
      }
      c.cpuRemain = after;
      if (fin) { c.over = true; c.winner = 'cpu'; render(); RB_TIMER = setTimeout(rbFinishLeg, 900); return; }
    } else {
      rbApplyCricket(c, 'cpu', d);
      if (rbCricketWin(c, 'cpu')) { c.over = true; c.winner = 'cpu'; render(); RB_TIMER = setTimeout(rbFinishLeg, 900); return; }
    }
    render();
    i++;
    RB_TIMER = setTimeout(i < 3 ? step : () => rbEndTurn('cpu'), i < 3 ? 550 : 700);
  };
  RB_TIMER = setTimeout(step, 500);
}
function rbEndTurn(who) {
  const c = RB && RB.cur;
  if (!c || c.over) return;
  rbLogTurn(c, who);
  if (who === 'me') { rbCollectAwards(c); c.myRounds++; c.myDarts = []; } else { c.cpuDarts = []; }
  c.bust = false; c.msg = '';
  const other = who === 'me' ? 'cpu' : 'me';
  if (who === c.first) { c.turn = other; }
  else {
    c.round++; c.turn = c.first;
    if (c.round > 15) {   // 15R打ち切り
      if (c.type === '01') c.winner = c.myRemain < c.cpuRemain ? 'me' : c.cpuRemain < c.myRemain ? 'cpu' : 'draw';
      else c.winner = c.myScore > c.cpuScore ? 'me' : c.cpuScore > c.myScore ? 'cpu' : 'draw';
      c.over = true; render(); RB_TIMER = setTimeout(rbFinishLeg, 700); return;
    }
  }
  if (c.turn === 'me') { c.turnStart = c.myRemain; c.turnScored = 0; }
  render();
  if (c.turn === 'cpu') rbCpuTurn();
}
function rbFinishLeg() {
  const c = RB.cur;
  // 決着したターン（途中で上がった側）も履歴・アワードに残す
  if (c.myDarts && c.myDarts.length) { rbLogTurn(c, 'me'); rbCollectAwards(c); c.myDarts = []; }
  if (c.cpuDarts && c.cpuDarts.length) { rbLogTurn(c, 'cpu'); c.cpuDarts = []; }
  const rounds = Math.max(1, (c.myDartCount || 3) / 3);   // 投数ベース（上がりターンや端数も正しく反映）
  RB.legs.push({
    type: c.type, start: c.start, winner: c.winner,
    myRemain: c.myRemain, cpuRemain: c.cpuRemain, myScore: c.myScore, cpuScore: c.cpuScore,
    myPPR: c.type === '01' ? +(c.myScored / rounds).toFixed(2) : null,
    myMPR: c.type === 'cricket' ? +(c.myMarkCount / rounds).toFixed(2) : null,
    rounds: c.round, awards: { ...c.awards }, log: c.log,
  });
  for (const k in c.awards) RB.awards[k] = (RB.awards[k] || 0) + c.awards[k];
  if (c.winner === 'me') RB.wins.me++; else if (c.winner === 'cpu') RB.wins.cpu++;
  const need = RB.mode === 'medley' ? 2 : 1;
  RB.legIdx++;
  if (RB.wins.me >= need || RB.wins.cpu >= need || RB.legIdx >= (RB.mode === 'medley' ? 3 : 1)) {
    RB.stage = 'end';
    RB.result = RB.wins.me > RB.wins.cpu ? 'win' : RB.wins.cpu > RB.wins.me ? 'lose' : 'draw';
    rbSaveMatch();
  } else {
    RB.first = c.winner === 'me' ? 'cpu' : 'me';   // 次レッグは敗者が先攻
    RB.stage = 'legend';
  }
  render();
}
function rbSaveMatch() {
  const legs = RB.legs;
  const ppr = legs.filter(l => l.myPPR != null).map(l => l.myPPR);
  const mpr = legs.filter(l => l.myMPR != null).map(l => l.myMPR);
  DB.matches = DB.matches || [];
  DB.matches.push({
    id: Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: todayStr(), ts: Date.now(),
    mode: RB.mode, cpuRt: RB.cpuRt, start: RB.start,
    result: RB.result, wins: { ...RB.wins }, legs, awards: { ...RB.awards }, ...(RB.steel ? { steel: 1 } : {}),
    ppr: ppr.length ? +(ppr.reduce((s, x) => s + x, 0) / ppr.length).toFixed(2) : null,
    mpr: mpr.length ? +(mpr.reduce((s, x) => s + x, 0) / mpr.length).toFixed(2) : null,
  });
  // 対戦中に出たアワードをその日のカウンターへ反映
  const d = day(todayStr());
  if (!RB.steel) {                       // スティールのアワードはソフトのカウンターに入れない
    d.rbAwards = d.rbAwards || {};
    for (const k in RB.awards) d.rbAwards[k] = (d.rbAwards[k] || 0) + RB.awards[k];
  }
  saveDB();
}

/* --- 画面 --- */
function renderRobot() {
  const v = $('#view');
  if (!RB) return rbMenu(v);
  if (RB.stage === 'sel') return rbSel01(v);
  if (RB.stage === 'cork') return rbCorkScreen(v);
  if (RB.stage === 'play') return rbPlayScreen(v);
  if (RB.stage === 'legend') return rbLegEnd(v);
  return rbMatchEnd(v);
}
function rbMenu(v) {
  const rt = rbRobotRt(), rule = rbOutRule();
  const recent = (DB.matches || []).slice(-5).reverse();
  v.innerHTML = `
  <h2>🤖 ROBOT対戦</h2>
  <div class="card">
    <h3>ROBOTの強さ</h3>
    <div class="set-row"><label>レーティング（1.0〜18.0）</label>
      <input type="number" step="0.1" min="1" max="18" value="${rt.toFixed(1)}" onchange="setRobotRt(this.value)"></div>
    <div class="sub" style="margin-top:6px">Rt.${rt.toFixed(1)}（${flightOf(Math.floor(rt))}）相当 ／ 01: PPR ${tgtPPR(rt).toFixed(1)} ／ CRICKET: MPR ${tgtMPR(rt).toFixed(2)}</div>
  </div>
  <div class="card">
    <button class="btn primary big" onclick="rbChoose('01')">01対戦（701 / 501 / 301）</button>
    <button class="btn green big" onclick="rbChoose('cricket')">クリケット対戦（STANDARD）</button>
    <button class="btn purple big" style="margin-bottom:0" onclick="rbChoose('medley')">メドレー対戦（3レッグ）</button>
  </div>
  <div class="card">
    <h3>01のアウトルール</h3>
    <div class="radio-row">
      <button class="${rule === 'open' ? 'on' : ''}" onclick="setOutRule('open')">オープンアウト</button>
      <button class="${rule === 'double' ? 'on' : ''}" onclick="setOutRule('double')">ダブルアウト</button>
    </div>
    <div class="sub" style="margin-top:8px">15ラウンド打ち切り。ブルはファットブル（50点）。</div>
  </div>
  ${recent.length ? `<div class="card"><h3>最近の対戦</h3>
    ${recent.map(m => `<div class="game-row">
      <span class="tm">${m.date.slice(5)}</span>
      <span class="ty"><span class="tybadge ${m.result === 'win' ? 'cri' : 'cu'}">${m.result === 'win' ? 'WIN' : m.result === 'lose' ? 'LOSE' : 'DRAW'}</span></span>
      <span class="sc" style="font-size:13px">${m.mode === '01' ? m.start : m.mode === 'cricket' ? 'CRICKET' : 'MEDLEY'} vs Rt.${(+m.cpuRt).toFixed(1)}　${m.wins.me}-${m.wins.cpu}</span>
    </div>`).join('')}</div>` : ''}
  <div class="card"><button class="btn big" style="margin-bottom:0" onclick="nav('home')">ホームへ戻る</button></div>`;
}
function rbSel01(v) {
  v.innerHTML = `
  <h2>${RB.mode === 'medley' ? 'メドレーの01を選択' : '01対戦'}</h2>
  <div class="card">
    ${[701, 501, 301].map(s => `<button class="btn primary big" onclick="rbSet01(${s})">${s}</button>`).join('')}
    <div class="sub" style="margin-bottom:0">${RB.mode === 'medley' ? 'LEG1とLEG3で使う01です（LEG2はクリケット）' : `アウト: ${rbOutRule() === 'double' ? 'ダブルアウト' : 'オープンアウト'} / 15R打ち切り`}</div>
  </div>
  <div class="card"><button class="btn big" style="margin-bottom:0" onclick="rbExit()">戻る</button></div>`;
}
function rbCorkScreen(v) {
  const ck = RB.cork, kind = RB.corkKind;
  let body;
  if (ck) {
    body = `
      <div class="statgrid" style="grid-template-columns:1fr 1fr">
        <div><div class="v" style="font-size:15px">${corkText(ck.me)}</div><div class="l">あなた</div></div>
        <div><div class="v" style="font-size:15px">${corkText(ck.cpu)}</div><div class="l">ROBOT</div></div>
      </div>
      ${ck.tie
        ? `<div class="bigscore" style="font-size:20px;margin-top:12px;color:var(--yel)">引き分け — 投げ直し</div>
           <button class="btn primary big" style="margin-top:12px;margin-bottom:0" onclick="rbCorkRetry()">もう一度コーク</button>`
        : `<div class="bigscore" style="font-size:24px;margin-top:12px;color:${ck.winner === 'me' ? 'var(--green)' : 'var(--red)'}">${ck.winner === 'me' ? 'あなたの先攻' : 'ROBOTの先攻'}</div>
           <button class="btn primary big" style="margin-top:12px;margin-bottom:0" onclick="rbStartMatch()">対戦開始</button>`}`;
  } else if (kind == null) {
    body = `
      <div class="sub" style="margin-bottom:10px">ブルに1投して、どこに入ったか選んでください。</div>
      <button class="btn primary big" onclick="rbCorkKind(0)">インナーブル</button>
      <button class="btn green big" onclick="rbCorkKind(1)">アウターブル</button>
      <button class="btn big" style="margin-bottom:0" onclick="rbCorkKind(2)">外し</button>`;
  } else {
    body = `
      <div class="sub" style="margin-bottom:4px">${corkKindLabel(kind)}</div>
      <div style="margin-bottom:10px">${corkDistLabel(kind)}<b>何ビット</b>離れていますか？</div>
      <div class="padgrid" style="grid-template-columns:repeat(5,1fr)">
        ${Array.from({ length: 10 }, (_, i) => `<button onclick="rbCorkBits(${i})">${i}</button>`).join('')}
      </div>
      <div class="brow" style="grid-template-columns:1fr 1fr;margin-top:8px">
        <button onclick="rbCorkBits(Math.max(0,parseInt(prompt('ビット距離を入力','10'),10)||0))">10以上を入力</button>
        <button class="undo" onclick="rbCorkKind(null)">⌫ 選び直す</button>
      </div>
      <div class="sub" style="margin-top:8px">0＝${kind === 0 ? 'センタービットど真ん中' : 'ラインぴったり'}。近いほど先攻に有利です。</div>`;
  }
  v.innerHTML = `
  <h2>コーク</h2>
  <div class="card">${body}</div>
  <div class="card"><button class="btn big" style="margin-bottom:0" onclick="rbExit()">やめる</button></div>`;
}
function rbMarkSym(n) { return n >= 3 ? '⊗' : n === 2 ? '✕' : n === 1 ? '／' : ''; }
/* 直近ラウンドの1行サマリー（相手がどこに入れたかを常に見えるように） */
function rbLastLine(c) {
  const last = w => { for (let i = c.log.length - 1; i >= 0; i--) if (c.log[i].who === w) return c.log[i]; return null; };
  const me = last('me'), cpu = last('cpu');
  if (!me && !cpu) return '';
  const fmt = (e, nm) => e ? `<span class="sub">${nm}</span> ${e.labels.join(' ')} <b>${e.bust ? 'BUST' : e.pts}</b>` : '';
  return `<div class="rblast">${cpu ? fmt(cpu, 'ROBOT前R') : ''}${cpu && me ? '<br>' : ''}${me ? fmt(me, 'あなた前R') : ''}</div>`;
}
/* ラウンド履歴（新しい順） */
function rbLogRows(c, limit) {
  if (!c.log.length) return '<div class="sub">まだラウンドがありません</div>';
  const rows = c.log.slice().reverse().slice(0, limit || 99);
  const unit = c.type === '01' ? '' : 'mk';
  return rows.map(e => `<div class="rblogrow ${e.who}">
    <span class="rr">R${e.r}</span>
    <span class="wh">${e.who === 'me' ? 'あなた' : 'ROBOT'}</span>
    <span class="dl">${e.labels.join(' ')}</span>
    <span class="pt">${e.bust ? '<span style="color:var(--red)">BUST</span>' : '+' + e.pts + unit}</span>
    <span class="rm">${c.type === '01' ? '残' + e.remain : e.remain + '点'}</span>
  </div>`).join('');
}
function rbOpenLog() {
  const c = RB && RB.cur;
  if (!c) return;
  MODAL_KIND = 'rblog';
  $('#modal-root').innerHTML = `
  <div class="ovl" onclick="if(event.target===this)closeRbLog()">
    <div class="modal">
      <div class="modal-head"><span class="ttl">ラウンド履歴</span><button onclick="closeRbLog()">閉じる</button></div>
      <div class="card"><div class="rblog">${rbLogRows(c)}</div></div>
    </div>
  </div>`;
}
function closeRbLog() { MODAL_KIND = null; $('#modal-root').innerHTML = ''; render(); }
function rbPlayScreen(v) {
  const c = RB.cur, mine = c.turn === 'me';
  const fl = (seg, mult) => (RB.flash && RB.flash.seg === seg && RB.flash.mult === mult) ? ' flash' : '';
  const chips = [0, 1, 2].map(i => c.myDarts[i] ? `<span>${rbLabel(c.myDarts[i])}</span>` : '<span class="empty">・</span>').join('');
  const cpuChips = c.cpuDarts.length ? c.cpuDarts.map(d => `<span>${rbLabel(d)}</span>`).join('') : '';
  let head, pad;
  if (c.type === '01') {
    const aim = pick01Aim(c.myRemain, rbOutRule());
    head = `
      <div class="rbscore">
        <div class="${mine ? 'on' : ''}"><div class="nm">あなた</div><div class="vv">${c.myRemain}</div></div>
        <div class="rbvs">R${c.round}/15</div>
        <div class="${!mine ? 'on' : ''}"><div class="nm">ROBOT <span class="sub">Rt.${RB.cpuRt.toFixed(1)}</span></div><div class="vv">${c.cpuRemain}</div></div>
      </div>
      ${c.myRemain <= 60 || (rbOutRule() === 'double' && c.myRemain <= 110) ? `<div class="sub center">上がり目: ${aimText(aim)}</div>` : ''}`;
    pad = `<div class="mrow">
        <button class="${M === 1 ? 'on' : ''}" onclick="setM(1)">SINGLE</button>
        <button class="${M === 2 ? 'on' : ''}" onclick="setM(2)">DOUBLE</button>
        <button class="${M === 3 ? 'on' : ''}" onclick="setM(3)">TRIPLE</button>
      </div>
      <div class="padgrid">${Array.from({ length: 20 }, (_, i) => `<button class="${fl(i + 1, M)}" onclick="rbHit(${i + 1},M)">${i + 1}</button>`).join('')}</div>
      <div class="brow">
        <button class="bull" onclick="rbHit(25,1)">BULL</button>
        <button class="bull" onclick="rbHit(25,2)">D-BULL</button>
        <button onclick="rbHit(0,0)">MISS</button>
        <button class="undo" onclick="rbUndo()">⌫ 戻す</button>
      </div>`;
  } else {
    head = `
      <div class="rbscore">
        <div class="${mine ? 'on' : ''}"><div class="nm">あなた</div><div class="vv">${c.myScore}</div></div>
        <div class="rbvs">R${c.round}/15</div>
        <div class="${!mine ? 'on' : ''}"><div class="nm">ROBOT <span class="sub">Rt.${RB.cpuRt.toFixed(1)}</span></div><div class="vv">${c.cpuScore}</div></div>
      </div>
      <table class="crkboard">
        ${RB_NUMS.map(n => `<tr>
          <td class="mk ${(c.myMarks[n] || 0) >= 3 ? 'cl' : ''}">${rbMarkSym(c.myMarks[n] || 0)}</td>
          <td class="nu">${n === 25 ? 'B' : n}</td>
          <td class="mk ${(c.cpuMarks[n] || 0) >= 3 ? 'cl' : ''}">${rbMarkSym(c.cpuMarks[n] || 0)}</td>
        </tr>`).join('')}
      </table>`;
    pad = `<div class="mrow">
        <button class="${M === 1 ? 'on' : ''}" onclick="setM(1)">SINGLE</button>
        <button class="${M === 2 ? 'on' : ''}" onclick="setM(2)">DOUBLE</button>
        <button class="${M === 3 ? 'on' : ''}" onclick="setM(3)">TRIPLE</button>
      </div>
      <div class="padgrid cri">${[20, 19, 18, 17, 16, 15].map(n => `<button class="${fl(n, M)}" onclick="rbHit(${n},M)">${n}</button>`).join('')}</div>
      <div class="brow">
        <button class="bull" onclick="rbHit(25,1)">BULL</button>
        <button class="bull" onclick="rbHit(25,2)">D-BULL</button>
        <button onclick="rbHit(0,0)">その他</button>
        <button class="undo" onclick="rbUndo()">⌫ 戻す</button>
      </div>`;
  }
  RB.flash = null;
  v.innerHTML = `
  <div class="playhead">
    <span style="font-weight:700">${RB.mode === 'medley' ? `MEDLEY LEG${RB.legIdx + 1}/3　<span class="sub">${RB.wins.me}-${RB.wins.cpu}</span>` : c.type === '01' ? `${c.start}` : 'CRICKET'}　<span class="sub">${c.type === '01' ? (rbOutRule() === 'double' ? 'ダブルアウト' : 'オープンアウト') : 'STANDARD'}</span></span>
    <span style="display:flex;gap:6px">
      <button class="btn small" onclick="rbOpenLog()">📜 履歴</button>
      <button class="btn small danger" onclick="rbExit()">中止</button>
    </span>
  </div>
  <div class="split">
    <div>
      <div class="card">
        ${head}
        ${c.msg ? `<div class="bigscore" style="font-size:22px;color:var(--red)">${c.msg}</div>` : ''}
        <div class="sub center" style="margin-top:6px">${mine ? 'あなたのターン' : 'ROBOTのターン…'}</div>
        <div class="dartchips">${mine ? chips : (cpuChips || '<span class="empty">・</span>')}</div>
        ${rbLastLine(c)}
      </div>
      <div class="card padwrap" style="${mine ? '' : 'opacity:.45;pointer-events:none'}">${pad}</div>
    </div>
    <div>
      <div class="card">
        <h3>ラウンド履歴</h3>
        <div class="rblog">${rbLogRows(c)}</div>
      </div>
      <div class="card">
        <h3>スコア</h3>
        <div class="sub">${c.type === '01' ? `あなた 残り${c.myRemain} / ROBOT 残り${c.cpuRemain}` : `あなた ${c.myScore}点 / ROBOT ${c.cpuScore}点`}</div>
        <div class="sub" style="margin-top:6px">ラウンド ${c.round} / 15　先攻: ${c.first === 'me' ? 'あなた' : 'ROBOT'}</div>
      </div>
    </div>
  </div>`;
}
function rbLegEnd(v) {
  const l = RB.legs[RB.legs.length - 1];
  v.innerHTML = `
  <h2>LEG${RB.legs.length} 終了</h2>
  <div class="card center">
    <div class="bigscore" style="color:${l.winner === 'me' ? 'var(--green)' : 'var(--red)'}">${l.winner === 'me' ? 'WIN' : l.winner === 'cpu' ? 'LOSE' : 'DRAW'}</div>
    <div class="sub">${l.type === '01' ? `${l.start}　あなた残り ${l.myRemain} / ROBOT残り ${l.cpuRemain}` : `CRICKET　あなた ${l.myScore} / ROBOT ${l.cpuScore}`}</div>
    <div class="sub" style="margin-top:6px">${l.myPPR != null ? `あなたのPPR ${l.myPPR}` : `あなたのMPR ${l.myMPR}`}　/　${l.rounds}R</div>
    <div class="sub" style="margin-top:8px">レッグ ${RB.wins.me} - ${RB.wins.cpu}</div>
  </div>
  <div class="card">
    <button class="btn primary big" style="margin-bottom:0" onclick="rbStartLeg()">次のLEG（${rbLegType(RB.legIdx) === '01' ? RB.start : 'CRICKET'}）へ</button>
  </div>`;
}
function rbMatchEnd(v) {
  const r = RB.result;
  v.innerHTML = `
  <h2>対戦結果</h2>
  <div class="card center">
    <h3>vs ROBOT Rt.${RB.cpuRt.toFixed(1)}</h3>
    <div class="bigscore" style="color:${r === 'win' ? 'var(--green)' : r === 'lose' ? 'var(--red)' : 'var(--tx)'}">${r === 'win' ? 'WIN' : r === 'lose' ? 'LOSE' : 'DRAW'}</div>
    <div class="sub">${RB.wins.me} - ${RB.wins.cpu}</div>
  </div>
  <div class="card">
    <h3>レッグ内訳</h3>
    ${RB.legs.map((l, i) => `<div class="game-row">
      <span class="tm">LEG${i + 1}</span>
      <span class="ty">${l.type === '01' ? l.start : 'CRICKET'}</span>
      <span class="sc" style="font-size:13px">${l.winner === 'me' ? 'WIN' : l.winner === 'cpu' ? 'LOSE' : 'DRAW'}　${l.myPPR != null ? 'PPR ' + l.myPPR : 'MPR ' + l.myMPR}</span>
    </div>`).join('')}
    <div class="sub" style="margin-top:8px">この記録は履歴に保存されます（練習レーティングには影響しません）</div>
  </div>
  <div class="card">
    <button class="btn primary big" onclick="rbChoose('${RB.mode}')">もう1試合</button>
    <button class="btn big" style="margin-bottom:0" onclick="RB=null;render()">ROBOTメニューへ</button>
  </div>`;
}

/* ================= 起動 ================= */
migrateGameStats();
render();
checkImportHash();
