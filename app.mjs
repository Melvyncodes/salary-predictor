import {predict} from './model.mjs';
const status = document.querySelector('#status');
const list = document.querySelector('#neighbors');
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
document.querySelector('#estimate').onsubmit = event => {
  event.preventDefault();
  list.replaceChildren();
  try {
    const result = predict(document.querySelector('#role').value, document.querySelector('#years').valueAsNumber);
    status.textContent = 'Estimated annual salary: ' + usd.format(result.estimate);
    for (const [years, salary] of result.neighbors) {
      const row = document.createElement('li');
      row.textContent = years + ' years of experience: ' + usd.format(salary);
      list.append(row);
    }
  } catch (error) { status.textContent = error.message; }
};