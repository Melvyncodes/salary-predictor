import test from 'node:test';
import assert from 'node:assert/strict';
import model from './prediction-artifact.mjs';
import {allowed, estimate, metrics, roles} from './prediction.mjs';

test('each offered profile has enough support and finite ordered USD estimates', () => {
  let profiles = 0;
  for (const role of roles) for (const level of allowed(role)) for (const remote of allowed(role,level)) {
    const est = estimate(role, level, remote);
    assert.ok(est.support >= 30 && Number.isFinite(est.low) && Number.isFinite(est.high));
    assert.ok(est.low < est.point && est.point < est.high);
    profiles++;
  }
  assert.equal(profiles, Object.keys(model.modelsSupported).length);
});
test('reject combinations not actually supported', () => {
  assert.equal(estimate('Data Analyst','EX','100'), null);
  assert.equal(estimate('Unknown role','SE','0'), null);
  assert.equal(estimate('Data Analyst','EN','50'), null);
  assert.equal(estimate('Data Analyst|EN','0',''), null);
});
test('predicted point and interval reproduce published model coefficients', () => {
  const e = estimate('Data Analyst','EN','0');
  assert.ok(Math.abs(e.point - Math.exp(model.learnedIntercept + model.weights[0]['Data Analyst'] + model.weights[1].EN + model.weights[2]['0'])) < 1e-8);
  assert.ok(Math.abs(e.point/e.low - model.intervalFactor) < 1e-8);
  assert.equal(e.support, 50);
});
test('held-out metrics are meaningful and beat the declared baseline', () => {
  assert.ok(metrics.testN > 1000 && metrics.testN <= metrics.testEligibleN);
  assert.ok(metrics.mae > 0 && metrics.mae < metrics.baselineMae);
  assert.ok(metrics.intervalCoverage > 0 && metrics.intervalCoverage < 1);
});
