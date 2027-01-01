import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  GET_PLAYBOOK,
  SEARCH_SAMPLE_LEADS,
  callPartnerTool,
  getPlaybook,
  searchSampleLeads,
} from '../partners.mjs';

test('getPlaybook returns the clinic commission models', () => {
  const result = getPlaybook({ vertical: 'clinic' });
  assert.equal(result.playbook.vertical, 'clinic');
  assert.ok(result.playbook.commissionModels.length >= 1);
});

test('getPlaybook rejects an unknown vertical', () => {
  const result = getPlaybook({ vertical: 'bank' });
  assert.match(result.error, /vertical must be one of/);
});

test('searchSampleLeads finds the Austin clinic', () => {
  const result = searchSampleLeads({ query: 'austin clinic' });
  assert.equal(result.leads.length, 1);
  assert.equal(result.leads[0].id, 'northstar-clinic');
});

test('callPartnerTool lists verticals', () => {
  const result = callPartnerTool('list_verticals');
  assert.deepEqual(
    result.verticals.map((item) => item.id),
    ['clinic', 'developer', 'platform'],
  );
});

test('callPartnerTool reports an unknown tool', () => {
  const result = callPartnerTool('delete_lead');
  assert.match(result.error, /Unknown tool/);
});

test('tool names stay stable for the chat labels', () => {
  assert.equal(GET_PLAYBOOK, 'get_playbook');
  assert.equal(SEARCH_SAMPLE_LEADS, 'search_sample_leads');
});
