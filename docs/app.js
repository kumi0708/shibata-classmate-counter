import { ageAt, bandFor, estimate, rank, history } from './model.js';

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('ja-JP');
const label = r => r.max === null ? `${r.min}歳以上` : `${r.min}〜${r.max}歳`;
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};
let snapshots, latest;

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

function reportError(message, field) {
  $('error').textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.focus();
}
function clearError() {
  $('error').textContent = '';
  for (const id of ['birth', 'age']) $(id).removeAttribute('aria-invalid');
}
function calculate() {
  if (!latest) return;
  clearError();
  let birth = $('birth').value;
  const fromAge = !birth, raw = $('age').value;
  const age = fromAge ? Number(raw) : ageAt(birth, latest.date);
  if ($('birth').validity.badInput || birth > latest.date) {
    return reportError('基準日以前の有効な生年月日を入力してください。', $('birth'));
  }
  if ((fromAge && raw === '') || !Number.isInteger(age) || age < 0 || age > 130) {
    return reportError('生年月日か、0〜130歳の整数を入力してください。', $(fromAge ? 'age' : 'birth'));
  }
  const r = bandFor(latest.rows, age);
  const n = estimate(r);
  $('band').textContent = `${latest.date} 時点 / ${age}歳 / ${label(r)}`;
  $('estimate').textContent = n === null ? '推計対象外' : fmt(n);
  $('estimate').classList.toggle('excluded', n === null);
  $('prefix').hidden = $('unit').hidden = n === null;
  $('detail').textContent = `階級合計 ${fmt(r.total)}人（男性 ${fmt(r.male)}人・女性 ${fmt(r.female)}人）｜市人口の ${(100 * r.total / latest.total).toFixed(2)}%｜${rank(latest.rows, r)}位`;
  $('example').hidden = false;
  $('example').textContent = n === null
    ? '100歳以上は年齢別の内訳がないため、1歳あたりの推計は出しません。'
    : `1クラス30人とすると約${(n / 30).toFixed(1)}クラス分。実際の在籍数ではありません。`;
  if (fromAge) {
    const [year, month, day] = latest.date.split('-');
    const y = +year - age;
    birth = `${y}-${month}-${String(Math.min(+day, new Date(Date.UTC(y, +month, 0)).getUTCDate())).padStart(2, '0')}`;
  }
  $('historyNote').textContent = '各年の最終公表月に、そのときの年齢が属する5歳階級の合計です。同じ人たちの追跡ではありません。' + (fromAge ? ' 年齢入力では、データ基準日と同じ月日を仮の誕生日とします。' : '');
  const points = history(snapshots, birth);
  const max = Math.max(1, ...points.map(x => x.row?.total || 0));
  $('trend').replaceChildren(...points.map(x => {
    const row = el('div', 'trend-row');
    const bar = el('i', 'trend-bar');
    bar.style.setProperty('--size', `${100 * (x.row?.total || 0) / max}%`);
    const output = el('span', 'trend-values');
    if (x.row) output.append(el('small', '', label(x.row)), el('strong', '', `${fmt(x.row.total)}人`));
    else output.textContent = '出生前';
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
try {
  const response = await fetch('./data/population.json');
  if (!response.ok) throw Error('Population file unavailable');
  ({ snapshots } = await response.json());
  latest = snapshots.at(-1);
  if (!latest?.rows?.length) throw Error('No valid snapshot');
  $('status').textContent = `${latest.date} 現在 / 新発田市 総人口 ${fmt(latest.total)}人`;
  $('birth').max = latest.date;
  renderCity();
  $('submit').disabled = $('sample').disabled = false;
} catch {
  $('status').textContent = '人口データを読み込めませんでした。ページを再読み込みしてください。';
  $('status').classList.add('bad');
}
