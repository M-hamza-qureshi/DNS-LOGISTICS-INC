import nodemailer from 'nodemailer';

const REQUIRED = ['QUOTE_TO', 'QUOTE_FROM', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'];

export const missingMailConfig = (env = process.env) => REQUIRED.filter((key) => !env[key]);

/** Returns a function that emails a quote, or null when delivery is not configured. */
export function createQuoteMailer(env = process.env) {
  if (missingMailConfig(env).length) return null;
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: env.SMTP_SECURE === 'true',
    // Never send credentials in the clear. Local test servers are the only exception.
    requireTLS: env.SMTP_SECURE !== 'true' && !['localhost', '127.0.0.1'].includes(env.SMTP_HOST),
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return async (quote) => {
    const info = await transport.sendMail(buildQuoteEmail(quote, env));
    if (!info.accepted?.length) throw new Error('Mail server accepted no recipients');
  };
}

const oneLine = (value) => value.replace(/[\r\n]+/g, ' ');
const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function buildQuoteEmail(q, env = process.env) {
  const rows = [
    ['Name', q.fullName],
    ['Company', q.company || 'Not provided'],
    ['Email', q.email],
    ['Phone', q.phone],
    ['Pickup', `${q.pickupCity}, ${q.pickupState}`],
    ['Delivery', `${q.deliveryCity}, ${q.deliveryState}`],
    ['Pickup date', q.pickupDate],
    ['Freight', q.freightType],
    ['Equipment', q.equipment],
    ['Est. weight', `${q.weight} lbs`],
    ['Dimensions', q.dimensions || 'Not provided'],
    ['Details', q.details || 'None'],
  ];
  return {
    from: env.QUOTE_FROM,
    to: env.QUOTE_TO,
    replyTo: { name: oneLine(q.fullName), address: q.email },
    subject: oneLine(`Freight quote: ${q.pickupCity}, ${q.pickupState} to ${q.deliveryCity}, ${q.deliveryState} (${q.equipment})`),
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<h2 style="font-family:Arial,sans-serif">New freight quote request</h2><table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows
      .map(([k, v]) => `<tr><th align="left" valign="top" style="border-bottom:1px solid #ddd">${k}</th><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
      .join('')}</table>`,
  };
}
