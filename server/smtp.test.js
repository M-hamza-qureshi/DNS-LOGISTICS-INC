import { test } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { createQuoteMailer } from './mailer.js';

/** Minimal SMTP server that records what it receives. */
function fakeSmtp() {
  const mail = [];
  const server = net.createServer((socket) => {
    let data = null; let buffer = '';
    const say = (line) => socket.write(`${line}\r\n`);
    socket.on('error', () => {});
    say('220 test');
    socket.on('data', (chunk) => {
      buffer += chunk;
      let end;
      while ((end = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
        if (data !== null) {
          if (line === '.') { mail.push(data); data = null; say('250 queued'); } else data += `${line}\n`;
        } else if (/^EHLO/i.test(line)) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
        else if (/^AUTH/i.test(line)) say('235 ok');
        else if (/^DATA/i.test(line)) { data = ''; say('354 go'); }
        else if (/^QUIT/i.test(line)) { say('221 bye'); socket.end(); }
        else say('250 ok');
      }
    });
  });
  return { server, mail };
}

test('a quote is actually delivered over SMTP', async () => {
  const { server, mail } = fakeSmtp();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const send = createQuoteMailer({ SMTP_HOST: '127.0.0.1', SMTP_PORT: String(server.address().port), SMTP_USER: 'u', SMTP_PASS: 'p', QUOTE_TO: 'owner@example.com', QUOTE_FROM: 'site@example.com' });
  await send({ fullName: 'Test Shipper', company: '', email: 'shipper@example.com', phone: '8015550123', pickupCity: 'Logan', pickupState: 'UT', deliveryCity: 'Boise', deliveryState: 'ID', pickupDate: '2030-01-01', freightType: 'Skid steer', equipment: 'Power Only', weight: '8500', dimensions: '', details: '' });
  server.close();
  assert.equal(mail.length, 1);
  assert.match(mail[0], /To: owner@example\.com/);
  assert.match(mail[0], /Reply-To: .*shipper@example\.com/);
  assert.match(mail[0], /Skid steer/);
});
