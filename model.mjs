// Monthly NGN amounts: low, median, high. The bounds are the middle 50%.
// These two tables are separate cuts of the same report, by role and by seniority.
export const market = {
  period: 'November 2026',
  periodEnd: '2026-11-30',
  source: 'https://www.instreamiq.com/market-report/2026/november/employers',
};

export const roles = {
  'Business Analyst': [512500, 1000000, 1000000],
  'Data Analyst': [200000, 325000, 562500],
  'DevOps Engineer': [425000, 750000, 1000000],
  'Full Stack Engineer': [325000, 450000, 500000],
  'Network Engineer': [356250, 475000, 500000],
  'QA Engineer': [325000, 500000, 750000],
  'Software Engineer': [110000, 325000, 500000],
};

const experienceBands = {
  Junior: [110000, 125000, 171500],
  'Mid-level': [175000, 337500, 450000],
  Senior: [450000, 625000, 1000000],
};

export const currencies = {
  NGN: 'Nigerian naira',
  USD: 'US dollar',
  GBP: 'British pound',
  EUR: 'Euro',
  CAD: 'Canadian dollar',
  GHS: 'Ghanaian cedi',
  KES: 'Kenyan shilling',
  ZAR: 'South African rand',
};

export function predict(role, years) {
  if (!Object.hasOwn(roles, role) || !Number.isFinite(years) || years < 0 || years > 50) {
    throw new Error('Choose a listed role and enter 0 to 50 years of experience.');
  }
  const level = years < 3 ? 'Junior' : years < 6 ? 'Mid-level' : 'Senior';
  const [low, median, high] = roles[role];
  const [levelLow, levelMedian, levelHigh] = experienceBands[level];
  return { low, median, high, level, levelLow, levelMedian, levelHigh };
}

const DAY = 86_400_000;

export function isOlderBenchmark(now = Date.now()) {
  return now - Date.parse(market.periodEnd) > 120 * DAY;
}

export async function fetchRates(fetcher = fetch, now = Date.now()) {
  const response = await fetcher('https://open.er-api.com/v6/latest/NGN', {
    credentials: 'omit',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Exchange rates are unavailable.');
  const data = await response.json();
  const updated = data.time_last_update_unix * 1000;
  const nextUpdate = data.time_next_update_unix * 1000;
  if (data.result !== 'success' || data.base_code !== 'NGN' ||
      !Number.isFinite(updated) || updated > now + DAY || now - updated > 7 * DAY ||
      !Number.isFinite(nextUpdate) || nextUpdate <= updated || !data.rates) {
    throw new Error('A recent NGN exchange rate was unavailable.');
  }
  const rates = Object.fromEntries(Object.keys(currencies)
    .filter(code => code !== 'NGN' && Number.isFinite(data.rates[code]) && data.rates[code] > 0)
    .map(code => [code, data.rates[code]]));
  return { rates, updated, expires: Math.max(nextUpdate, now + 60 * 60 * 1000) };
}
