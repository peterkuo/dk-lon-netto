import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const calc = createRequire(import.meta.url)('../calc.js');

test('net target must survive a forward calculation in the selected pay period', () => {
  for(const [period,amountKr] of [['monthly',60000],['annual',720000]]) {
    const r=calc.evaluateSalary({direction:'net',period,amountKr});
    const payroll=period==='monthly'?'monthlyAligned':'annual';
    const f=calc.evaluateSalary({period,amountKr:r[payroll].grossOre/100});
    assert.ok(f[payroll].netOre>=amountKr*100);
  }
  assert.equal(calc.evaluateSalary({direction:'net',amountKr:2000000}).unreachable,true);
  assert.equal(calc.evaluateSalary({amountKr:4166667}).unreachable,true);
});
