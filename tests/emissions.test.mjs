import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, calculate } from '../lib/emissions.mjs';

for(const c of CASES) test('v1.1 · '+c.id+' '+c.title,()=>{
  const actual=calculate(c.input,'1.1');
  assert.equal(actual.status,c.status);
  if(c.status===200) assert.equal(actual.body.emissions,c.emissions);
});
test('v1.0: regressão detecta exatamente os três defeitos esperados',()=>{
  const failures=CASES.filter(c=>{
    const actual=calculate(c.input,'1.0');
    return actual.status!==c.status || (c.status===200 && actual.body.emissions!==c.emissions);
  }).map(c=>c.id);
  assert.deepEqual(failures,['CT-002','CT-005','CT-007']);
});
