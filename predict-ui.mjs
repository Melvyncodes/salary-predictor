import {roles, levels, arrangements, allowed, estimate, metrics} from './prediction.mjs';
const el = id => document.getElementById(id);
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
const approximate = n => usd.format(Math.round(n / 1_000) * 1_000);
const count = n => n.toLocaleString('en-US');
function options(select, values, names = {}) {
  const old = select.value;
  select.replaceChildren(...values.map(value => new Option(names[value] ?? value, value)));
  if (values.includes(old)) select.value = old;
}
function render() {
  const result = estimate(el('role').value, el('level').value, el('arrangement').value);
  el('result').hidden = !result;
  if (!result) return;
  el('prediction').textContent = approximate(result.point);
  el('interval').textContent = approximate(result.low) + ' to ' + approximate(result.high);
  el('support').textContent = count(result.support) + ' matching training records';
}
function refreshArrangements() {
  options(el('arrangement'), allowed(el('role').value, el('level').value), arrangements);
  render();
}
function refreshLevels() {
  options(el('level'), allowed(el('role').value), levels);
  refreshArrangements();
}
options(el('role'), roles);
el('role').addEventListener('change', refreshLevels);
el('level').addEventListener('change', refreshArrangements);
el('arrangement').addEventListener('change', render);
el('test-n').textContent = count(metrics.testN);
el('eligible').textContent = count(metrics.testEligibleN);
el('mae').textContent = usd.format(metrics.mae);
el('baseline').textContent = usd.format(metrics.baselineMae);
el('coverage').textContent = (metrics.intervalCoverage * 100).toFixed(1) + '%';
refreshLevels();
