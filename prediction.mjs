import model from './prediction-artifact.mjs';

const keys = Object.keys(model.modelsSupported).map(key => key.split('|'));
export const levels = {EN:'Entry', MI:'Mid-level', SE:'Senior', EX:'Executive'};
export const arrangements = {'0':'On-site', '50':'Hybrid', '100':'Fully remote'};
export const roles = [...new Set(keys.map(parts => parts[0]))];
export function allowed(role, level) {
  return [...new Set(keys.filter(parts => parts[0] === role && (level === undefined || parts[1] === level)).map(parts => parts[level === undefined ? 1 : 2]))];
}
export function estimate(role, level, arrangement) {
  const x = [role, level, arrangement];
  const support = model.modelsSupported[x.join('|')];
  if (!Number.isInteger(support) || support < model.minSupport || !keys.some(k => k.every((v, i) => v === x[i]))) return null;
  const point = Math.exp(model.learnedIntercept + x.reduce((total, value, i) => total + model.weights[i][value], 0));
  return {point, low: point / model.intervalFactor, high: point * model.intervalFactor, support};
}
export const metrics = model.metrics;
