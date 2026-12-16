# Shibata Classmate Counter

[Open the app](https://kumi0708.github.io/shibata-classmate-counter/) · [日本語](README.md)

How many people your age live in Shibata? This static web app estimates the number of residents of the same age. It does not count school classmates or identify individuals.

![Desktop interface showing the estimate for age 20](screenshots/classmates-1360.webp)

1. Enter a date of birth or age as of the data cutoff. The second button tries age 20.
2. See the one-year estimate, the count and breakdown of the corresponding five-year band, and its share and rank in the city.
3. Explore historical band counts, the population pyramid and an age-band ranking.

<img src="screenshots/classmates-390.webp" alt="Mobile view with inputs, results and historical comparison" width="320">

## Data and limitations

Source: [Shibata City open data: population by five-year age group](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); converted from CSV to JSON. The bundled set contains 107 monthly snapshots from January 2018 through November 2026. The latest snapshot is November 30, 2026 (89,788 residents).

The estimate divides the five-year total by five, assuming equal counts at each age. The open-ended 100+ band is excluded. History shows the full band count at the latest available snapshot of each year, using the age reached as of that date; it does not track the same individuals. For an age-only query, the latest snapshot’s month and day are used as the approximate birthday. Inputs are not stored or sent, and the app needs no API key.

## Development

With Node.js 20+ and Python 3, run `npm test` and `npm run serve`, then open <http://localhost:8000>. `npm run build` refreshes the bundled population data; update the source list in `scripts/build.mjs` if city CSV URLs change. GitHub Pages serves `/docs` from `main`.
