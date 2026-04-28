import test from 'node:test';
import assert from 'node:assert/strict';
import { enrichLeadProfile } from './enrich.js';

test('enrichLeadProfile infers niche, language and tone', () => {
  const result = enrichLeadProfile({
    leadId: 'lead-1',
    domain: 'acme-software.es',
    contacts: [
      {
        type: 'email',
        value: 'hello@acme-software.es',
        label: 'Email principal',
        isPrimary: true,
        evidenceUrl: 'https://acme-software.es',
      },
      {
        type: 'phone',
        value: '+34 600 123 123',
        label: 'Telefono',
        isPrimary: false,
        evidenceUrl: 'https://acme-software.es',
      },
    ],
  });

  assert.equal(result.niche, 'software');
  assert.equal(result.language, 'es');
  assert.equal(result.tone, 'consultivo');
});
