import test from 'node:test';
import assert from 'node:assert/strict';
import { ValidationError, normalizeImportLeadPayload } from './validation.js';

test('normalizes payload from explicit domain', () => {
  const lead = normalizeImportLeadPayload({
    domain: ' Example.COM ',
    source: ' manual:seed ',
    score: '72',
  });

  assert.equal(lead.domain, 'example.com');
  assert.equal(lead.mainUrl, 'https://example.com');
  assert.equal(lead.source, 'manual:seed');
  assert.equal(lead.score, 72);
  assert.equal(lead.status, 'NEW');
});

test('derives domain from URL and rounds score', () => {
  const lead = normalizeImportLeadPayload({
    mainUrl: 'https://Acme.io/contact',
    score: 41.7,
  });

  assert.equal(lead.domain, 'acme.io');
  assert.equal(lead.mainUrl, 'https://acme.io/contact');
  assert.equal(lead.score, 42);
});

test('rejects mismatched domain and URL hostname', () => {
  assert.throws(
    () =>
      normalizeImportLeadPayload({
        domain: 'acme.io',
        mainUrl: 'https://globex.dev',
      }),
    ValidationError,
  );
});

test('rejects invalid score range', () => {
  assert.throws(
    () =>
      normalizeImportLeadPayload({
        domain: 'acme.io',
        score: 101,
      }),
    ValidationError,
  );
});
