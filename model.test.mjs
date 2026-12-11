import test from 'node:test';
import assert from 'node:assert/strict';
import { currencies, fetchRates, isOlderBenchmark, market, predict, roles } from './model.mjs';

test('shows the sourced role median and middle-half range for Data Analyst', () => {
  assert.deepEqual(predict('Data Analyst', 4), {
    low: 200000, median: 325000, high: 562500,
    level: 'Mid-level', levelLow: 175000, levelMedian: 337500, levelHigh: 450000,
  });
  assert.equal(Object.keys(roles).length, 7);
  for (const [low, median, high] of Object.values(roles)) assert.ok(low <= median && median <= high);
});

test('uses notebook experience cutoffs for the separate comparison', () => {
  const estimates = [0, 2.9, 3, 5.9, 6, 50].map(years => predict('Software Engineer', years));
  assert.deepEqual(estimates.map(value => value.level),
    ['Junior', 'Junior', 'Mid-level', 'Mid-level', 'Senior', 'Senior']);
  assert.deepEqual(estimates.map(value => value.levelMedian), [125000, 125000, 337500, 337500, 625000, 625000]);
  assert.ok(estimates.every(value => value.median === 325000));
});

test('rejects invalid roles and years and dates the market snapshot', () => {
  for (const years of [-1, 51, NaN, '', Infinity]) assert.throws(() => predict('Data Analyst', years));
  assert.throws(() => predict('toString', 1));
  assert.equal(isOlderBenchmark(Date.parse(market.periodEnd) + 120 * 86_400_000), false);
  assert.equal(isOlderBenchmark(Date.parse(market.periodEnd) + 121 * 86_400_000), true);
});

const now = Date.parse('2026-12-11T08:00:00Z');
const dailyRate = {
  result: 'success', base_code: 'NGN',
  time_last_update_unix: now / 1000 - 3600,
  time_next_update_unix: now / 1000 + 23 * 3600,
  rates: { NGN: 1, USD: 0.00073, GBP: 0.00055, CAD: -1, JPY: 0.1 },
};

test('uses fresh NGN reference rates for supported currencies without sending form data', async () => {
  const result = await fetchRates(async (url, options) => {
    assert.equal(url, 'https://open.er-api.com/v6/latest/NGN');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.body, undefined);
    return Response.json(dailyRate);
  }, now);
  assert.deepEqual(result.rates, { USD: 0.00073, GBP: 0.00055 });
  assert.equal(result.updated, now - 3600000);
  assert.equal(result.expires, now + 23 * 3600000);
  assert.equal(currencies.NGN, 'Nigerian naira');
});

test('rejects a failed request, stale rates, or a response in the wrong base currency', async () => {
  await assert.rejects(fetchRates(async () => Response.json({}, { status: 503 }), now), /unavailable/);
  await assert.rejects(fetchRates(async () => Response.json({
    ...dailyRate, time_last_update_unix: dailyRate.time_last_update_unix - 8 * 86400,
  }), now), /recent NGN/);
  await assert.rejects(fetchRates(async () => Response.json({ ...dailyRate, base_code: 'USD' }), now), /recent NGN/);
});
