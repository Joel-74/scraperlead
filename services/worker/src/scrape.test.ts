import test from 'node:test';
import assert from 'node:assert/strict';
import { scrapeLeadContacts } from './scrape.js';

test('scrapeLeadContacts extracts email and phone from html page', async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () =>
    new Response(
      '<html><body>Contacta en sales@example.com o +34 600 123 456 para mas info.</body></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    )) as typeof fetch;

  const result = await scrapeLeadContacts('https://example.com');
  assert.equal(result.contacts.some((contact) => contact.type === 'email' && contact.value === 'sales@example.com'), true);
  assert.equal(result.contacts.some((contact) => contact.type === 'phone'), true);

  globalThis.fetch = originalFetch;
});
