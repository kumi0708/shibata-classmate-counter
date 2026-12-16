# Niigata Classmate Counter

[Start in Shibata](https://kumi0708.github.io/shibata-classmate-counter/) · [Entire prefecture](https://kumi0708.github.io/shibata-classmate-counter/?area=all) · [日本語](README.md)

How many Niigata residents are your age? Use the area selector to explore the prefecture or any of its 30 municipalities. Shibata City is the default. Enter a birth date or age, or try the built-in age-20 example. The app shows age counts, historical trends, a population pyramid, and an age-band ranking. It does not count school classmates.

![Desktop, all Niigata: published estimate of 16,524 residents aged 20](screenshots/niigata-prefecture-desktop.webp)

<img src="screenshots/niigata-shibata-mobile.webp" alt="Shibata City default on mobile" width="320">

## Sources and limitations

- **Shibata City monthly data (default):** [City open data, population by five-year age group](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), January 2018–November 2026. The matching age band is divided by five for an approximate one-year count; history shows the full band count at the final available snapshot of each year.
- **Prefecture & 30 municipalities:** [Niigata Prefecture Statistics Division, municipal population time series](https://www.pref.niigata.lg.jp/site/tokei/1282075307357.html), October 1 snapshots for 2018–2026. These are published single-year-of-age figures, not five-year bands divided by five. The census baseline changes in 2020 and 2025. Age unknown is included in the headline population but excluded from age-specific charts and counts. Negative values in the source are not displayed as population counts.
- Choose the prefectural-data version of Shibata to compare it with other municipalities on the same basis. Ages 100+ are only available as an aggregate. For an age-only query, the cutoff month and day form an approximate birthday. Inputs are not stored or sent.

## Development

Node.js 20+ and Python 3. Run `npm test` and `npm run serve`; open <http://localhost:8000>. Use `npm run build` to refresh city data and `python3 scripts/build-prefecture.py` for prefectural data. The converter source links may need updating when the official attachment URLs change. The public site serves `/docs` on `main` with GitHub Pages.
