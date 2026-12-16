import { ageAt, bandFor, estimate, rank, history } from './model.js?v=niigata-2';

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('ja-JP');
const label = r => r.max === null ? `${r.min}歳以上` : `${r.min}〜${r.max}歳`;
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
let snapshots, latest, shibata, prefecture, regional, queried = false;
let active = 'shibata';
const PREF = '150002';
const areaName = () => active === PREF ? '新潟県全体' : regional?.name ?? '新発田市';
const requestedArea = new URLSearchParams(location.search).get('area');


function renderCity(selected) {
  const rows = latest.rows;
  const max = Math.max(...rows.flatMap(r => [r.male, r.female]));
  $('pyramid').replaceChildren(...[...rows].reverse().map(r => {
    const line = el('div', 'p-row' + (selected === r ? ' selected' : ''));
    const side = (key, dir) => {
      const block = el('div', 'side ' + dir);
      const count = el('span', '', fmt(r[key]));
      const bar = el('i', 'bar');
      bar.style.setProperty('--size', `calc((100% - 37px) * ${r[key] / max})`);
      block.append(...(dir === 'left' ? [count, bar] : [bar, count]));
      return block;
    };
    line.append(side('male', 'left'), el('span', 'age-label', label(r)), side('female', 'right'));
    return line;
  }));
  const sorted = [...rows].sort((a, b) => b.total - a.total);
  $('ranking').replaceChildren(...sorted.map(r => {
    const line = el('div', 'rank' + (selected === r ? ' selected' : ''));
    line.append(el('span', '', `${rank(rows, r)}位`), el('span', '', label(r)), el('strong', '', `${fmt(r.total)}人`));
    return line;
  }));
  const old = rows.at(-1), top = sorted[0], young = rows[0];
  const facts = [
    ['100歳以上', `${fmt(old.total)}人`, `男性 ${fmt(old.male)}人 / 女性 ${fmt(old.female)}人`],
    ['最多の年齢階級', label(top), `${fmt(top.total)}人`],
    ['0〜4歳', `${fmt(young.total)}人`, selected && young.total ? `選んだ階級はこの約${(selected.total / young.total).toFixed(1)}倍` : '最新データの人数'],
  ];
  $('facts').replaceChildren(...facts.map(([name, value, note]) => {
    const f = el('div', 'fact');
    f.append(el('span', '', name), el('strong', '', value), el('small', '', note));
    return f;
  }));
}

function reportError(message, field, focus) {
  $('error').textContent = message;
  field.setAttribute('aria-invalid', 'true');
  if (focus) field.focus();
}
function clearError() {
  $('error').textContent = '';
  for (const id of ['birth', 'age']) $(id).removeAttribute('aria-invalid');
}
function calculate(focusInvalid = true) {
  if (!latest) return;
  clearError();
  let birth = $('birth').value;
  const fromAge = !birth, raw = $('age').value;
  const age = fromAge ? Number(raw) : ageAt(birth, latest.date);
  if ($('birth').validity.badInput || birth > latest.date) {
    return reportError('基準日以前の有効な生年月日を入力してください。', $('birth'), focusInvalid);
  }
  if ((fromAge && raw === '') || !Number.isInteger(age) || age < 0 || age > 130) {
    return reportError('生年月日か、0〜130歳の整数を入力してください。', $(fromAge ? 'age' : 'birth'), focusInvalid);
  }
  const r = bandFor(latest.rows, age);
  queried = true;
  const n = regional ? (age < 100 ? regional.annual.at(-1).ages[age] : null) : estimate(r);
  const available = n !== null && n >= 0;
  $('band').textContent = `${latest.date} 時点 / ${age}歳 / ${label(r)}`;
  $('estimate').textContent = available ? fmt(n) : age >= 100 ? '100歳以上は一括' : '表示対象外';
  $('estimate').classList.toggle('excluded', !available);
  $('prefix').hidden = !available || Boolean(regional);
  $('unit').hidden = !available;
  $('detail').textContent = `階級合計 ${fmt(r.total)}人（男性 ${fmt(r.male)}人・女性 ${fmt(r.female)}人）｜総人口の ${(100 * r.total / latest.total).toFixed(2)}%｜${rank(latest.rows, r)}位`;
  $('example').hidden = false;
  $('example').textContent = !available
    ? age >= 100 ? '100歳以上をまとめた人数です。1歳ごとの内訳はありません。'
      : '県の原表が負値のため、同い年の人数としては表示しません。'
    : `${regional ? '県の各歳別人口。' : ''}1クラス30人とすると約${(n / 30).toFixed(1)}クラス分。実際の在籍数ではありません。`;
  if (fromAge) {
    const [year, month, day] = latest.date.split('-');
    const y = +year - age;
    birth = `${y}-${month}-${String(Math.min(+day, new Date(Date.UTC(y, +month, 0)).getUTCDate())).padStart(2, '0')}`;
  }
  const birthdayNote = fromAge ? ' 年齢だけで調べた場合、基準日と同じ月日を仮の誕生日とします。' : '';
  $('history-title').textContent = regional ? '同い年にあたる人数の推移' : 'その年齢階級の人数をさかのぼる';
  $('historyNote').textContent = (regional
    ? '毎年10月1日時点の各歳別人口。2020年・2025年に基準となる国勢調査が変わります。100歳以上は合計、負値は「表示対象外」です。'
    : '各年の最終公表月に、そのときの年齢が属する5歳階級の合計です。同じ人たちの追跡ではありません。') + birthdayNote;
  const points = regional ? regional.annual.map(sample => {
    const age = ageAt(birth, sample.date);
    return { date:sample.date, age, total:age < 0 ? null : sample.ages[Math.min(100, age)] };
  }) : history(snapshots, birth).map(x => ({...x, total:x.row?.total ?? null}));
  const max = Math.max(1, ...points.map(x => x.total ?? 0));
  $('trend').replaceChildren(...points.map(x => {
    const row = el('div', 'trend-row');
    const bar = el('i', 'trend-bar');
    bar.style.setProperty('--size', `${100 * Math.max(0, x.total ?? 0) / max}%`);
    const output = el('span', 'trend-values');
    if (x.total === null) output.textContent = '出生前';
    else if (x.total < 0) output.textContent = '表示対象外';
    else output.append(el('small', '', x.row ? label(x.row) : x.age >= 100 ? '100歳以上' : `${x.age}歳`),
      el('strong', '', `${fmt(x.total)}人`));
    row.append(el('span', '', x.date.slice(0, 7)), bar, output);
    return row;
  }));
  $('history').hidden = false;
  renderCity(r);
}

$('form').addEventListener('submit', e => { e.preventDefault(); calculate(); });
$('sample').addEventListener('click', () => { $('birth').value = ''; $('age').value = '20'; calculate(); });
for (const [field, other] of [['birth', 'age'], ['age', 'birth']]) {
  $(field).addEventListener('input', () => { if ($(field).value || $(field).validity.badInput) $(other).value = ''; clearError(); });
}
const loadData = async path => {
  const response = await fetch(path);
  if (!response.ok) throw Error(path);
  return response.json();
};

function showArea(value, changeUrl = false) {
  regional = value === 'shibata' ? null : prefecture?.areas[value];
  if (!regional && value !== 'shibata') return;
  active = value;
  const previouslyQueried = queried;
  if (regional) {
    latest = {date:prefecture.date, total:regional.total, rows:regional.bands.map(([male,female], i) =>
      ({min:i*5, max:i===20 ? null : i*5+4, male, female, total:male+female}))};
  } else {
    snapshots = shibata.snapshots;
    latest = snapshots.at(-1);
  }
  if (changeUrl) {
    const url = new URL(location.href);
    if (value === 'shibata') url.searchParams.delete('area');
    else url.searchParams.set('area', value === PREF ? 'all' : value);
    window.history.replaceState(null, '', url);
  }
  $('area').value = value;
  $('area-note').textContent = regional ? '県統計｜1歳ごとの人口' : '市の月末データ｜5歳階級から推計';
  const name = areaName();
  $('tagline').textContent = `${name}に、同い年は何人いる？`;
  $('output-title').textContent = `${name}に住む同い年`;
  $('output-kicker').textContent = regional ? '02 / AGE COUNT' : '02 / ESTIMATE';
  $('pyramid-title').textContent = `${name}の人口ピラミッド`;
  $('facts-title').textContent = `数字で見る${name}`;
  $('status').textContent = `${latest.date} 現在 / ${name} 総人口 ${fmt(latest.total)}人`
    + (regional?.unknown ? `（年齢不明等 ${fmt(regional.unknown)}人）` : '');
  $('status').classList.remove('bad');
  $('birth').max = latest.date;
  $('band').textContent = '生年月日か年齢を入力してください';
  $('estimate').textContent = '---';
  $('estimate').classList.remove('excluded');
  $('detail').textContent = '学校の同級生の在籍数ではありません。';
  $('prefix').hidden = $('unit').hidden = $('example').hidden = $('history').hidden = true;
  $('submit').disabled = $('sample').disabled = false;
  clearError();
  renderCity();
  if (previouslyQueried && ($('birth').value || $('age').value !== '')) calculate(false);
}

let cityFailed = false;
try {
  shibata = await loadData('./data/population.json');
  if (!shibata.snapshots.at(-1)?.rows?.length) throw Error('No Shibata data');
  showArea('shibata');
} catch {
  cityFailed = true;
  $('status').textContent = '市の月末データを読み込めませんでした。';
  $('status').classList.add('bad');
}

try {
  prefecture = await loadData('./data/niigata-v1.json');
  if (Object.keys(prefecture.areas).length !== 31) throw Error('Invalid coverage');
  const group = el('optgroup', '');
  group.label = '県統計（各歳別）';
  for (const [code, area] of Object.entries(prefecture.areas)) {
    const item = el('option', '', code === PREF ? '新潟県全体' : code === '152064' ? '新発田市（県統計）' : area.name);
    item.value = code;
    group.append(item);
  }
  $('area').append(group);
  $('area').disabled = false;
  if (cityFailed) $('area').options[0].disabled = true;
  const direct = requestedArea === 'all' ? PREF : requestedArea;
  if (direct && Object.hasOwn(prefecture.areas, direct)) showArea(direct);
  else if (cityFailed) showArea('152064');
  $('area').addEventListener('change', () => showArea($('area').value, true));
} catch {
  $('area-note').textContent = '県統計を読み込めませんでした。ページを再読み込みしてください。';
}
