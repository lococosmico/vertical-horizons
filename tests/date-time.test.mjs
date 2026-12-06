import test from 'node:test';
import assert from 'node:assert/strict';
import { zurichDateInput, zurichDateTimeInput, zurichCalendarMonth, toZurichIso, zurichEndLocal } from '../src/my-progress/date-time.js';

test('Zurich date defaults follow the local calendar day, including UTC boundary',()=>{
  assert.equal(zurichDateInput(new Date('2026-11-24T23:30:00Z')),'2026-11-25');
  assert.equal(zurichDateInput(new Date('2026-01-01T00:30:00Z')),'2026-01-01');
  assert.equal(zurichDateTimeInput(new Date('2026-11-24T23:30:00Z')),'2026-11-25T00:30');
});

test('Zurich local times convert correctly on standard and daylight time',()=>{
  assert.equal(toZurichIso('2026-01-15T12:00'),'2026-01-15T11:00:00.000Z');
  assert.equal(toZurichIso('2026-07-15T12:00'),'2026-07-15T10:00:00.000Z');
});

test('calendar month is derived in Zurich, independent of browser local timezone',()=>{
  const month=zurichCalendarMonth(new Date('2026-11-30T23:30:00Z'));
  assert.equal(month.toISOString(),'2026-12-01T00:00:00.000Z');
});

test('rejects nonexistent and ambiguous wall times at Zurich DST transitions',()=>{
  assert.throws(()=>toZurichIso('2026-03-29T02:30'),{code:'ZURICH_NONEXISTENT_TIME'});
  assert.throws(()=>toZurichIso('2026-10-25T02:30'),{code:'ZURICH_AMBIGUOUS_TIME'});
  assert.throws(()=>toZurichIso('2026-02-30T10:00'),TypeError);
});

test('coach session end is calculated from a clear start time and duration, including midnight',()=>{
  assert.deepEqual(zurichEndLocal('2026-12-06','18:00',60),{local:'2026-12-06T19:00',time:'19:00'});
  assert.deepEqual(zurichEndLocal('2026-12-06','23:30',90),{local:'2026-12-07T01:00',time:'01:00'});
  assert.throws(()=>zurichEndLocal('2026-02-30','18:00',60),TypeError);
  assert.throws(()=>zurichEndLocal('2026-12-06','18:00',0),TypeError);
});
