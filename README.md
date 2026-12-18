# Salary Notebook

[Open the live US salary predictor](https://melvyncodes.github.io/salary-predictor/). Select a title, seniority, and work arrangement to get an annual USD estimate from a fitted model, with an empirical error range. Inference runs in your browser. No account, database, or network AI service is needed.

There is also a separate [Nigeria advertised-pay benchmark](https://melvyncodes.github.io/salary-predictor/nigeria-benchmark.html) based on [InStreamIQ’s November 2026 report](https://www.instreamiq.com/market-report/2026/november/employers). It compares published role/seniority figures, not individual joint predictions. The US model is not converted to or presented as Nigerian pay.

## Method

The model uses the [aijobs.net Global AI, ML, Data Science Salary Index](https://github.com/foorilla/ai-jobs-net-salaries/tree/29a9fb9f5929ac1e1641547aa6cf902a890a8c6e), CC0. The pinned snapshot SHA-256 is `ceea75a58f85f2a8ecb805648b693c9fc541a80a6c3bf7121b53f9ecf6198f03`. The script restricts the records to US-based full-time employees at US employers reporting USD, keeps annual USD amounts $20,000–$1,000,000, removes exactly duplicated source rows, then retains titles with at least 220 records in 2021–2023. These preprocessing rules describe the analyzed sample, not the wider market.

| Stage | Years | Rows used |
| --- | --- | ---: |
| Fit | 2021–2023 | 3,144 |
| Calibrate the error band | 2024 | 7,509 |
| Held-out evaluation | 2025 | 7,675 |

One-hot encode title, publisher seniority code, and work arrangement; fit Ridge (alpha 10) to log salary. Exponentiating gives a typical-pay estimate, not an arithmetic mean. The browser scores profiles with at least 30 training examples. The global error band is a multiplicative factor derived from the 80th percentile absolute log error on the 2024 supported profiles. It is not a confidence interval or calibrated for every segment.

On the 2025 holdout for supported profiles (7,675 of 8,026 otherwise eligible rows with a modeled job title), the model MAE was **$47,034** vs **$54,534** for the training median. Median absolute error was $35,937; the range covered **80.9%**. No tuning based on 2025 labels. The source has no employer/employee IDs, so recurring listings across years cannot be reliably excluded. Coverage is sample-level and can drift; geography within the US, employer, stock compensation, and source selection all limit interpretation.

## Reproduce

- Browser: run `python -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`.
- Training: install `requirements-model.txt` in a virtual environment; run `python train.py --out prediction-artifact.mjs`. Pass `--csv` to use a downloaded copy of the pinned source. The script tests estimator/export parity before writing.
- JS checks: `node --test` covers the prediction artifact and original benchmark.
