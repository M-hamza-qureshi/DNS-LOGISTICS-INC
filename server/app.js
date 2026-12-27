import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { quoteSchema } from '../shared/quote.js';

/**
 * @param {{ sendQuote: ((quote: object) => Promise<void>) | null, distDir?: string, trustProxy?: number, quoteLimit?: number }} options
 */
export function createApp({ sendQuote, distDir, trustProxy = 0, quoteLimit = 8 }) {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          frameSrc: ['https://www.google.com', 'https://maps.google.com'],
          // Hosts terminate TLS; forcing upgrades here breaks plain-HTTP previews.
          upgradeInsecureRequests: null,
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(compression());

  app.post(
    '/api/quote',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: quoteLimit,
      standardHeaders: true,
      legacyHeaders: false,
      message: { ok: false, code: 'RATE_LIMITED' },
    }),
    express.json({ limit: '20kb' }),
    async (req, res) => {
      const parsed = quoteSchema.safeParse(req.body);
      if (!parsed.success) {
        const fields = {};
        for (const issue of parsed.error.issues) fields[issue.path[0]] ??= issue.message;
        return res.status(422).json({ ok: false, code: 'INVALID', fields });
      }
      if (parsed.data.website) return res.status(400).json({ ok: false, code: 'REJECTED' });
      if (!sendQuote) return res.status(503).json({ ok: false, code: 'NOT_CONFIGURED' });
      try {
        await sendQuote(parsed.data);
        return res.json({ ok: true });
      } catch (error) {
        console.error('[quote] delivery failed:', error.message);
        return res.status(502).json({ ok: false, code: 'DELIVERY_FAILED' });
      }
    },
  );

  app.use('/api', (_req, res) => res.status(404).json({ ok: false, code: 'NOT_FOUND' }));

  if (distDir) {
    app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use(express.static(distDir, { redirect: false, extensions: ['html'], maxAge: 0 }));
    app.use((req, res) => {
      const notFound = path.join(distDir, '404.html');
      if (req.method !== 'GET' || !existsSync(notFound)) return res.status(404).end();
      return res.status(404).sendFile(notFound);
    });
  }

  app.use((error, _req, res, _next) => {
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ ok: false, code: status < 500 ? 'BAD_REQUEST' : 'SERVER_ERROR' });
  });
  return app;
}
