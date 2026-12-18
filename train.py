"""Train the deployed Salary Notebook model on a pinned, CC0 source."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, median_absolute_error
from sklearn.linear_model import Ridge
from sklearn.preprocessing import OneHotEncoder

PIN = "29a9fb9f5929ac1e1641547aa6cf902a890a8c6e"
SOURCE = f"https://raw.githubusercontent.com/foorilla/ai-jobs-net-salaries/{PIN}/salaries.csv"
LEVELS = ["EN", "MI", "SE", "EX"]
MIN_SUPPORT = 30
MIN_ROLE_ROWS = 220
COLUMNS = ["job_title", "experience_level", "remote"]


def build(raw):
    import io

    data = pd.read_csv(io.BytesIO(raw))
    subset = data[
        data.employee_residence.eq("US") & data.company_location.eq("US")
        & data.employment_type.eq("FT") & data.salary_currency.eq("USD")
        & data.work_year.between(2021, 2025)
        & data.experience_level.isin(LEVELS) & data.remote_ratio.isin([0, 50, 100])
        & data.salary_in_usd.between(20_000, 1_000_000)
    ].copy()
    subset["remote"] = subset.remote_ratio.map({0: "0", 50: "50", 100: "100"})
    subset = subset.drop_duplicates()
    base = subset[subset.work_year.le(2023)]
    titles = sorted(base.job_title.value_counts().loc[lambda s: s.ge(MIN_ROLE_ROWS)].index)
    subset = subset[subset.job_title.isin(titles)].copy()
    train = subset[subset.work_year.le(2023)]
    support = train.groupby(COLUMNS).size()
    supported = {keys: int(n) for keys, n in support.items() if n >= MIN_SUPPORT}
    def supported_rows(frame):
        return frame.loc[frame[COLUMNS].apply(tuple, axis=1).isin(supported)]
    cal_full = subset[subset.work_year.eq(2024)]
    test_full = subset[subset.work_year.eq(2025)]
    cal = supported_rows(cal_full)
    test = supported_rows(test_full)
    assert len(train) and len(cal) and len(test) and supported

    encode = OneHotEncoder(handle_unknown="error", sparse_output=False)
    model = Ridge(alpha=10.0)
    model.fit(encode.fit_transform(train[COLUMNS]), np.log(train.salary_in_usd))
    def predict(frame):
        return np.exp(model.predict(encode.transform(frame[COLUMNS])))

    calibration_errors = np.abs(np.log(cal.salary_in_usd.to_numpy()) - np.log(predict(cal)))
    factor = float(np.exp(np.quantile(calibration_errors, 0.8, method="higher")))
    pred = predict(test)
    actual = test.salary_in_usd.to_numpy()
    baseline = np.repeat(float(train.salary_in_usd.median()), len(test))
    weights = [dict(zip(cats, coeffs.tolist())) for cats, coeffs in zip(
        encode.categories_, np.split(model.coef_, np.cumsum([len(c) for c in encode.categories_])[:-1])
    )]
    # Assert the browser's exported coefficients reproduce the estimator.
    exported = np.exp([model.intercept_ + sum(w[k] for w, k in zip(weights, keys)) for keys in test[COLUMNS].itertuples(index=False, name=None)])
    np.testing.assert_allclose(pred, exported)
    return {
        "sourceCommit": PIN, "sourceSha256": hashlib.sha256(raw).hexdigest(),
        "learnedIntercept": float(model.intercept_), "weights": weights, "intervalFactor": factor,
        "modelsSupported": {"|".join(k): v for k, v in sorted(supported.items())},
        "levels": LEVELS, "minSupport": MIN_SUPPORT,
        "metrics": {"trainN": len(train), "calibrationN": len(cal), "testN": len(test),
                    "testEligibleN": len(test_full),
                    "mae": float(mean_absolute_error(actual, pred)),
                    "medianAE": float(median_absolute_error(actual, pred)),
                    "baselineMae": float(mean_absolute_error(actual, baseline)),
                    "intervalCoverage": float(np.mean((actual >= pred / factor) & (actual <= pred * factor)))}
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", type=Path, help="Use a local copy of the pinned source.")
    parser.add_argument("--out", type=Path, help="Write the exported browser model. Default: stdout.")
    args = parser.parse_args()
    raw = args.csv.read_bytes() if args.csv else urlopen(SOURCE, timeout=45).read()
    artifact = "// Generated from a pinned CC0 dataset by train.py.\nexport default " + json.dumps(build(raw), indent=2, sort_keys=True, allow_nan=False) + ";"
    if args.out:
        args.out.write_text(artifact + "\n", encoding="utf-8")
    else:
        print(artifact)
