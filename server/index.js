import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createQuoteMailer, missingMailConfig } from './mailer.js';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT || 4310);
const missing = missingMailConfig();

createApp({ sendQuote: createQuoteMailer(), distDir, trustProxy: Number(process.env.TRUST_PROXY || 0) }).listen(port, (error) => {
  if (error) {
    console.error(error.code === "EADDRINUSE" ? `Port ${port} is already in use. Set PORT in .env to a free port.` : error);
    process.exit(1);
  }
  console.log(`DNS Logistics server: http://localhost:${port}`);
  if (missing.length) console.warn(`Quote email is NOT configured. Missing: ${missing.join(', ')}. See README.md.`);
});
