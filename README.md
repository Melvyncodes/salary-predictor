# Salary Notebook

Compare advertised monthly pay for seven tech roles in Nigeria. The notebook shows the median, the middle half of reported salaries, and a yearly equivalent at the same monthly rate. The estimates are based on a dated benchmark of job adverts that disclosed pay.

## Try it

Open the [live notebook](https://melvyncodes.github.io/salary-predictor/) or run this command from the project folder and visit [http://127.0.0.1:8000](http://127.0.0.1:8000):

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Choose **Data Analyst** and enter **4** years. The role median is **₦325,000 per month**, with a middle-half range of **₦200,000–₦562,500**. The separate mid-level comparison across tracked roles is **₦337,500 per month**. The role figure stays the same when you change years because the source publishes separate role and seniority tables.

## Data and currency

- The salary benchmark is the [InStreamIQ November 2026 Nigeria Tech Hiring Report](https://www.instreamiq.com/market-report/2026/november/employers). The report extends some role samples to three months when few November listings disclose pay. Its figures describe advertised offers from the tracked postings.
- The experience comparison maps under 3 years to Junior, 3 to under 6 to Mid-level, and 6 or more to Senior. Those cutoffs belong to the notebook. The comparison shows published pay by seniority across roles.
- Naira results work with no network request after the page loads. Choose another currency to get an approximate conversion from the latest available [ExchangeRate-API reference rates](https://www.exchangerate-api.com/docs/free). The conversion is still for the Nigerian market. Its reference date appears on the page. Only the currency request goes to the API.
- Update the dated role and seniority tables in `model.mjs` together when importing a newer report. The UI flags a benchmark older than 120 days. Exchange rates refresh separately and are rejected when older than seven days.

## Tests

```sh
node --test model.test.mjs
```

The tests cover sourced role figures, experience boundaries, invalid inputs, benchmark age, and conversion responses using stubbed requests. `index.html` defines the form and results, `app.mjs` renders them, and `model.mjs` holds the benchmark and request logic.

## Design reference

[Levels.fyi's Nigeria salary pages](https://www.levels.fyi/t/software-engineer/locations/nigeria) informed the median-first view and the pay range around it. The salary figures still come from the InStreamIQ report cited above.
