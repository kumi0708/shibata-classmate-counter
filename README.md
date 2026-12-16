# 新潟県 同級生カウンター

[新発田から始める](https://kumi0708.github.io/shibata-classmate-counter/) · [新潟県全体](https://kumi0708.github.io/shibata-classmate-counter/?area=all) · [English](README.en.md)

**新潟に、同い年は何人いる？** 新発田市を初期表示に、県全体と県内30市町村の同年齢人口を調べられます。学校の同級生や同窓生の人数ではありません。

![PCで新潟県全体を選び、20歳の県推計人口16,524人を表示](screenshots/niigata-prefecture-desktop.webp)

1. **調べる地域**から県全体または市町村を選択。新発田市は、市の月末データと県統計の両方を選べます。
2. 生年月日か、基準日当日の年齢を入力。「20歳で試す」なら入力なしで見られます。
3. 人口の推移、男女別人口ピラミッド、年齢階級ランキングを確認。

<img src="screenshots/niigata-shibata-mobile.webp" alt="スマホで新発田市の月末データを選んで確認" width="320">

## データの違い

- **新発田市（市の月末データ・初期表示）**：[新発田市オープンデータ「5歳階級別人口」](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)）。2018年1月〜2026年11月の107か月分。2026年11月30日の総人口は89,788人。1歳あたりの概算は5歳階級の合計÷5。推移は各年の最終公表月の5歳階級合計です。
- **県全体・30市町村**：[新潟県統計課「人口時系列データ（市町村別）」](https://www.pref.niigata.lg.jp/site/tokei/1282075307357.html)の各歳別人口（合計・男・女）から抽出・加工。2018〜2026年の各年10月1日。2026年10月1日の県人口は2,039,408人。表示は県が公表する各歳別人口で、階級合計を5で割りません。2020年・2025年に基準となる国勢調査が変わります。
- 市の月末データと県統計は**基準日も集計方法も異なります**。地域間で比較するときは「新発田市（県統計）」を使ってください。県統計の年齢不明等は年齢別集計・グラフから除外していますが、総人口には含まれます。原表が負値の年齢別データは表示対象外です。100歳以上の1歳別内訳はどちらの資料にもありません。
- 年齢だけ入力した場合、基準日と同じ月日を仮の誕生日にします。入力を保存・送信しません。APIキーや外部JavaScriptは不要です。

## ローカル起動と更新

Node.js 20以上とPython 3を使用。データ同梱のため、見るだけなら `npm run serve` → <http://localhost:8000>。

- `npm test`：誕生日境界、集計、CSV変換、実データと県・市町村の合計一致を検証。
- `npm run build`：市のCSVを取得しJSONへ変換。ローカルCSVを使うなら `CSV_DIR=/path/to/csv npm run build`。
- `python3 scripts/build-prefecture.py`：県CSV3本を取得しJSONへ変換。ローカルCSVは `--csv-dir /path/to/csv`。配布元がファイルURLを更新した場合は変換スクリプトの一覧を合わせて更新してください。
- GitHub Pagesは `main` の `/docs` を配信します。
