import { currencies, fetchRates, isOlderBenchmark, market, predict, roles } from './model.mjs';

const roleInput = document.querySelector('#role');
const yearsInput = document.querySelector('#years');
const currencyInput = document.querySelector('#currency');
const results = document.querySelector('#result');
const status = document.querySelector('#status');
const conversion = document.querySelector('#conversion');
const rateNote = document.querySelector('#rate-note');
const source = document.querySelector('#source');
let cache;
let request;
let estimateVersion = 0;

roleInput.replaceChildren(...Object.keys(roles).map(role => new Option(role)));
roleInput.value = 'Data Analyst';
currencyInput.replaceChildren(...Object.entries(currencies).map(([code, name]) => new Option(`${name} (${code})`, code)));
source.href = market.source;
source.textContent = `InStreamIQ Nigeria hiring report, ${market.period}`;
document.querySelector('#older-data').hidden = !isOlderBenchmark();

function money(amount, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    currencyDisplay: currency === 'NGN' ? 'narrowSymbol' : 'code',
    maximumFractionDigits: 0,
  }).format(amount);
}

async function getRates() {
  if (cache?.expires > Date.now()) return cache;
  request ??= fetchRates().then(rates => { cache = rates; return rates; }).finally(() => { request = null; });
  return request;
}

async function renderEstimate() {
  const version = ++estimateVersion;
  results.hidden = true;
  rateNote.hidden = true;
  conversion.hidden = true;
  status.classList.add('visually-hidden');
  status.textContent = '';
  let estimate;
  try {
    estimate = predict(roleInput.value, yearsInput.valueAsNumber);
  } catch (error) {
    status.classList.remove('visually-hidden');
    status.textContent = error.message;
    return;
  }

  const { low, median, high, level, levelLow, levelMedian, levelHigh } = estimate;
  document.querySelector('#role-title').textContent = roleInput.value;
  document.querySelector('#monthly').textContent = `${money(median)} per month`;
  document.querySelector('#yearly').textContent = `${money(median * 12)} per year at the same monthly rate`;
  document.querySelector('#range-low').textContent = money(low);
  document.querySelector('#range-high').textContent = money(high);
  document.querySelector('#median-marker').style.left = `${high === low ? 50 : (median - low) / (high - low) * 100}%`;
  document.querySelector('#experience').textContent = `${level}: ${money(levelMedian)} per month across all tracked roles (${money(levelLow)}–${money(levelHigh)} for the middle half).`;
  results.hidden = false;
  status.textContent = `Estimate ready for ${roleInput.value}.`;

  const currency = currencyInput.value;
  if (currency === 'NGN') return;
  rateNote.hidden = false;
  rateNote.textContent = `Loading the ${currency} exchange rate…`;
  try {
    const { rates, updated } = await getRates();
    if (version !== estimateVersion) return;
    if (!rates[currency]) throw new Error('Currency rate unavailable.');
    const rate = rates[currency];
    conversion.textContent = `About ${money(median * rate, currency)} per month · ${money(median * 12 * rate, currency)} per year`;
    conversion.hidden = false;
    const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(updated);
    rateNote.textContent = `Reference exchange rate dated ${date}. The estimate still represents Nigerian pay.`;
  } catch {
    if (version !== estimateVersion) return;
    rateNote.textContent = `A recent ${currency} conversion is unavailable. The naira estimate is shown above.`;
  }
}

document.querySelector('#estimate').addEventListener('submit', event => {
  event.preventDefault();
  renderEstimate();
});
currencyInput.addEventListener('change', renderEstimate);
roleInput.addEventListener('change', renderEstimate);
renderEstimate();
