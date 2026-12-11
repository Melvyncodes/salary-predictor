import test from 'node:test';
import assert from 'node:assert/strict';
import {predict, samples} from './model.mjs';
test('median of three analyst comparisons', () => assert.deepEqual(predict('Analyst',4), {
  estimate:62000, neighbors:[[4,62000],[2,51000],[6,74000]]
}));
test('role boundary and endpoint estimates', () => {
  assert.equal(predict('Engineer',0).estimate,65000);
  assert.equal(predict('Engineer',12).estimate,109000);
});
test('fractional input and equal distances keep a stable order', () => {
  assert.deepEqual(predict('Analyst',3).neighbors.map(row=>row[0]),[2,4,0]);
  assert.equal(predict('Analyst',3.5).estimate,62000);
  assert.equal(samples.Analyst[0][0],0);
});
test('invalid ranges, roles and missing numbers', () => {
  for (const value of [-1,13,NaN,'',Infinity]) assert.throws(()=>predict('Analyst',value));
  assert.throws(()=>predict('toString',1));
});