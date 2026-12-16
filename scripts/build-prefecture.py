"""Convert Niigata Statistics Division's three single-year-of-age CSVs."""
import argparse
import csv
from datetime import date
from io import TextIOWrapper
import json
from pathlib import Path
from urllib.request import urlopen

SOURCE = 'https://www.pref.niigata.lg.jp/site/tokei/1282075307357.html'
FILES = {'': '516666', '男': '516669', '女': '516670'}
PREF = '150002'
FIRST_YEAR = 2018
OUT = Path(__file__).resolve().parents[1] / 'docs/data/niigata-v1.json'


def require(ok, context):
    if not ok:
        raise ValueError(context)


def read(prefix, file_id, cache):
    url = f'https://www.pref.niigata.lg.jp/uploaded/attachment/{file_id}.CSV'
    stream = (cache / (file_id + '.csv')).open('rb') if cache else urlopen(url, timeout=30)
    with TextIOWrapper(stream, encoding='utf-8-sig', newline='') as file:
        result = {}
        for row in csv.DictReader(file):
            as_of = date(*map(int, row['年月日'].split()[0].split('/')))
            if as_of.year < FIRST_YEAR or (as_of.month, as_of.day) != (10, 1):
                continue
            code = row['団体コード']
            key = (as_of, code)
            require(key not in result, f'Duplicate row: {key}')
            numbers = [int(row[prefix + age]) for age in
                       [*[f'{a}歳' for a in range(100)], '100歳以上', '不明', '不能']]
            total = int(row[prefix + '計' if prefix else '人口総数'])
            require(sum(numbers) == total, (prefix, key, total, sum(numbers)))
            result[key] = (row['都道府県名・市区町村名'], total, numbers, row['基準'])
        return result


def build(cache):
    all_, men, women = [read(p, f, cache) for p, f in FILES.items()]
    require(all_.keys() == men.keys() == women.keys(), 'CSV date/area mismatch')
    dates = sorted({day for day, _ in all_})
    require([d.year for d in dates] == list(range(FIRST_YEAR, dates[-1].year + 1)), 'Missing years')
    latest = dates[-1]
    areas = sorted(code for day, code in all_ if day == latest)
    require(len(areas) == 31 and PREF in areas and '152064' in areas, 'Expected all 30 municipalities')
    for d in dates:
        require({code for day, code in all_ if day == d} == set(areas), f'Area set changed: {d}')
        for dataset in (all_, men, women):
            municipalities = [dataset[d, c] for c in areas if c != PREF]
            require([sum(v) for v in zip(*(r[2] for r in municipalities))] == dataset[d, PREF][2],
                    f'Municipal counts do not match prefecture: {d}')
    result = {}
    for code in areas:
        name = all_[latest, code][0]
        annual = []
        for d in dates:
            n, total, ages, base = all_[d, code]
            nm, _, males, bm = men[d, code]
            nf, _, females, bf = women[d, code]
            require(name == n == nm == nf and base == bm == bf, (d, code, 'metadata'))
            require([m + f for m, f in zip(males, females)] == ages, (d, code, 'sex totals'))
            annual.append({'date':d.isoformat(), 'ages':ages[:101]})
        _, total, ages, _ = all_[latest, code]
        males, females = men[latest, code][2], women[latest, code][2]
        bands = [[sum(males[i:i+5]), sum(females[i:i+5])] for i in range(0, 100, 5)]
        bands.append([males[100], females[100]])
        result[code] = {'name':name, 'total':total, 'unknown':sum(ages[101:]), 'bands':bands, 'annual':annual}
    return {'source':SOURCE, 'date':latest.isoformat(), 'areas':result}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--csv-dir', type=Path)
    data = build(parser.parse_args().csv_dir)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f"{len(data['areas']) - 1} municipalities plus the prefecture; {data['date']}")
