import test from 'node:test';import assert from 'node:assert/strict';import {ageAt,bandFor,estimate,rank,history} from '../docs/model.js';import {csv,dateOf,parsePopulation} from '../scripts/parse.mjs';
test('birthday boundary',()=>{assert.equal(ageAt('1980-12-01','2026-11-30'),45);assert.equal(ageAt('1980-12-01','2026-12-01'),46);});test('estimate and ranking',()=>{const a={min:0,max:4,total:101},b={min:100,max:null,total:5};assert.equal(estimate(a),20.2);assert.equal(estimate(b),null);assert.equal(rank([a,b],b),2);assert.equal(bandFor([a,b],100),b);});test('CSV and Japanese date',()=>{assert.deepEqual(csv('a,"1,000"\n'),[['a','1,000']]);assert.equal(dateOf('令和8年2月末',2026),'2026-02-28');});test('complete synthetic snapshot and fail closed',()=>{const lines=['令和8年11月末','年齢,合計,構成比,男,女'];for(let a=0;a<100;a+=5)lines.push(`${a}〜${a+4}歳,10,1,4,6`);lines.push('100歳以上,2,1,1,1');const [s]=parsePopulation(lines.join('\n'),2026);assert.equal(s.total,202);assert.throws(()=>parsePopulation(lines.slice(0,-1).join('\n'),2026));assert.equal(history([s],'2020-01-01')[0].age,6);});

import { readFileSync } from 'node:fs';
test('bundled city data has continuous, reconciled snapshots', () => {
  const { snapshots } = JSON.parse(readFileSync(new URL('../docs/data/population.json', import.meta.url)));
  assert.equal(snapshots[0].date, '2018-01-31');
  for (const [index, s] of snapshots.entries()) {
    assert.equal(s.date, new Date(Date.UTC(2018, index + 1, 0)).toISOString().slice(0, 10));
    assert.equal(s.rows.length, 21);
    assert.equal(s.rows.reduce((n, x) => n + x.total, 0), s.total);
    for (const [n, x] of s.rows.entries()) {
      assert.equal(x.min, 5 * n);
      assert.equal(x.max, n === 20 ? null : 5 * n + 4);
      assert.equal(x.male + x.female, x.total);
    }
  }
  const baseline = snapshots.find(s => s.date === '2026-11-30');
  assert.equal(baseline.total, 89_788);
  assert.equal(estimate(bandFor(baseline.rows, 20)), 731.8);
});

test('prefectural dataset covers 30 municipalities on the same dates', () => {
  const data = JSON.parse(readFileSync(new URL('../docs/data/niigata-v1.json', import.meta.url)));
  const { '150002': pref, ...places } = data.areas;
  const municipal = Object.values(places);
  assert.equal(municipal.length, 30);
  assert.equal(pref.total, 2_039_408);
  assert.equal(pref.unknown, 25_821);
  assert.equal(pref.annual.at(-1).ages[20], 16_524);
  assert.equal(places['151009'].annual.at(-1).ages[20], 8_420);
  assert.equal(places['152064'].annual.at(-1).ages[20], 667);
  assert.equal(places['155861'].annual.at(-1).ages[22], -1);
  for (const place of [pref, ...municipal]) {
    assert.equal(place.annual.length, 9);
    for (const [i, row] of place.annual.entries()) {
      assert.equal(row.date, `${2018 + i}-10-01`);
      assert.equal(row.ages.length, 101);
    }
    assert.equal(place.bands.length, 21);
    assert.equal(place.annual.at(-1).ages.reduce((n, x) => n + x, 0) + place.unknown, place.total);
    const latest = place.annual.at(-1).ages;
    for (const [i, [m, f]] of place.bands.entries()) {
      assert.equal(m + f, latest.slice(5*i, 5*i+5).reduce((n, x) => n + x, 0));
    }
  }
  for (const [i, p] of pref.annual.entries()) {
    for (const [age, n] of p.ages.entries()) {
      assert.equal(municipal.reduce((sum, m) => sum + m.annual[i].ages[age], 0), n);
    }
  }
});
