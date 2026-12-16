# 新発田 同級生カウンター

[アプリを開く](https://kumi0708.github.io/shibata-classmate-counter/) · [English](README.en.md)

**新発田に、同い年は何人いる？** 市の人口統計から、あなたと同じ年齢の住民の人数を概算します。学校の同学年・同窓生の人数ではありません。

![PCで20歳を選び、約732人という推計と年代の推移を表示した画面](screenshots/classmates-1360.webp)

## 使い方

1. 生年月日か、データ基準日時点の年齢を入力して「人数を調べる」。入力せずに試すなら「20歳で試す」。
2. 推計人数と、該当する5歳階級の男女別人数・市人口に占める割合・順位を見る。
3. 各年の該当階級の推移、人口ピラミッド、階級ランキングを確認する。選んだ階級は図とランキングに明示されます。

<img src="screenshots/classmates-390.webp" alt="スマホで入力欄と推計結果、年ごとの階級推移を表示" width="320">

## データと推計方法

- 出典：[新発田市オープンデータ「5歳階級別人口（CSV形式）」](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html)。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) のもとでCSVをJSONに加工しました。
- 2018年1月〜2026年11月の月末データ107件。公開時の最新基準日は **2026年11月30日**、総人口 **89,788人**。
- 推計は該当する5歳階級の合計 ÷ 5。各年齢が均等と仮定するため同じ階級内では同じ結果になります。100歳以上は推計対象外です。クラス換算は1クラス30人と仮定した例です。
- 推移は各年の最終公表月に、入力者がその時点で属した5歳階級の**合計人口**。同じ人々の追跡ではなく、年ごとに基準月も異なり得ます。年齢だけ入力した場合は最新基準日と同じ月日を仮の誕生日にします。
- 入力値はブラウザ内のみで使い、保存・送信しません。APIキーや外部JavaScriptは不要です。

## ローカルで実行・データを更新

Node.js 20以上とPython 3を使用。データは同梱済みなので、見るだけなら `npm run serve` → <http://localhost:8000>。

- `npm test`：誕生日の境界、集計、CSV変換、実データの整合性を検証。
- `npm run build`：市のCSVを取得し、UTF-8 / Shift_JISを判定して `docs/data/population.json` を更新。手元のCSVを使う場合は `CSV_DIR=/path/to/csv npm run build`。市が配布URLを変更した際は `scripts/build.mjs` の一覧を更新してください。
- GitHub Pagesは `main` ブランチの `/docs` を配信します。
