import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionLeadStatus } from './status.js';

test('allows valid transitions', () => {
  assert.equal(canTransitionLeadStatus('NEW', 'SCRAPED'), true);
  assert.equal(canTransitionLeadStatus('ENRICHED', 'READY_TO_SEND'), true);
  assert.equal(canTransitionLeadStatus('MANUAL', 'WON'), true);
});

test('rejects invalid transitions', () => {
  assert.equal(canTransitionLeadStatus('NEW', 'WON'), false);
  assert.equal(canTransitionLeadStatus('LOST', 'NEW'), false);
  assert.equal(canTransitionLeadStatus('EMAIL_SENT', 'SCRAPED'), false);
});
