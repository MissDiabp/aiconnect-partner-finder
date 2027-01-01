import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { detectVertical, formatAssessment, qualifyOffline } from '../offline.mjs';

test('clinic sample maps to the clinic vertical', async () => {
  const text = await readFile(new URL('../examples/clinic.txt', import.meta.url), 'utf8');
  assert.equal(detectVertical(text).vertical, 'clinic');
});

test('developer sample maps to the developer vertical', async () => {
  const text = await readFile(new URL('../examples/developer.txt', import.meta.url), 'utf8');
  assert.equal(detectVertical(text).vertical, 'developer');
});

test('platform sample maps to the platform vertical', async () => {
  const text = await readFile(new URL('../examples/platform.txt', import.meta.url), 'utf8');
  assert.equal(detectVertical(text).vertical, 'platform');
});

test('offline assessment is labeled as a mock and has the required fields', async () => {
  const text = await readFile(new URL('../examples/clinic.txt', import.meta.url), 'utf8');
  const { assessment } = qualifyOffline(text);
  assert.equal(assessment.mode, 'offline-mock');
  assert.match(assessment.banner, /OFFLINE MOCK/);
  assert.equal(typeof assessment.fitScore, 'number');
  assert.ok(assessment.fitScore >= 0 && assessment.fitScore <= 100);
  assert.ok(assessment.valueProposition.length > 20);
  assert.ok(assessment.commissionModel.name);
  assert.match(assessment.outreachDraft, /Hello/);
  const printed = formatAssessment(assessment);
  assert.match(printed, /Fit score:/);
  assert.doesNotMatch(printed, /\u2014/);
});

test('empty description is rejected', () => {
  const result = qualifyOffline('   ');
  assert.equal(result.error, 'A company description is required.');
});
