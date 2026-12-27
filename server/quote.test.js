import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';
import { buildQuoteEmail, createQuoteMailer } from './mailer.js';

const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const valid = {
  fullName: 'Test Shipper', company: '', email: 'shipper@example.com', phone: '(801) 555-0123',
  pickupCity: 'Logan', pickupState: 'UT', deliveryCity: 'Boise', deliveryState: 'ID', pickupDate: tomorrow,
  freightType: 'Skid steer', equipment: '50 FT Step Deck Hotshot', weight: '8,500', dimensions: '', details: '<b>hi</b>', website: '',
};

async function post(options, body) {
  const server = createApp(options).listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/quote`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  } finally { server.close(); server.closeAllConnections(); }
}

test('sends a valid quote and only then reports success', async () => {
  const sent = [];
  const res = await post({ sendQuote: async (q) => { sent.push(q); } }, valid);
  assert.deepEqual(res, { status: 200, body: { ok: true } });
  assert.equal(sent[0].pickupCity, 'Logan');
});
test('never reports success when email is not configured', async () => {
  const res = await post({ sendQuote: null }, valid);
  assert.equal(res.status, 503);
  assert.equal(res.body.ok, false);
});
test('reports delivery failures', async () => {
  const res = await post({ sendQuote: async () => { throw new Error('smtp down'); } }, valid);
  assert.equal(res.status, 502);
});
test('rejects invalid fields with messages', async () => {
  const res = await post({ sendQuote: async () => assert.fail('must not send') },
    { ...valid, email: 'nope', phone: '123', weight: '-4', pickupDate: '2020-01-01', pickupState: 'ZZ', equipment: 'Reefer' });
  assert.equal(res.status, 422);
  assert.deepEqual(Object.keys(res.body.fields).sort(), ['email', 'equipment', 'phone', 'pickupDate', 'pickupState', 'weight']);
});
test('rejects honeypot hits and malformed JSON', async () => {
  assert.equal((await post({ sendQuote: async () => assert.fail() }, { ...valid, website: 'spam' })).status, 400);
  assert.equal((await post({ sendQuote: null }, '{bad')).status, 400);
});
test('email escapes HTML and strips header line breaks', () => {
  const mail = buildQuoteEmail({ ...valid, pickupCity: 'Logan\r\nBcc: x@y.z' }, { QUOTE_TO: 'a@b.c', QUOTE_FROM: 'd@e.f' });
  assert.ok(!/[\r\n]/.test(mail.subject));
  assert.ok(mail.html.includes('&lt;b&gt;hi&lt;/b&gt;'));
});
test('mailer is disabled until fully configured', () => assert.equal(createQuoteMailer({ SMTP_HOST: 'x' }), null));
