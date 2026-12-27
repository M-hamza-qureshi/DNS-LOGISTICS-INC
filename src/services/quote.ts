import type { QuoteRequest } from '@shared/quote.js';

export type QuoteResult =
  | { ok: true }
  | { ok: false; code: string; fields?: Partial<Record<keyof QuoteRequest, string>> };

export async function submitQuote(data: QuoteRequest): Promise<QuoteResult> {
  try {
    const res = await fetch('/api/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(45_000),
    });
    const body = await res.json().catch(() => null);
    // Success needs an explicit confirmation from our API, not just a 200 from some static host.
    if (res.ok && body?.ok === true) return { ok: true };
    return { ok: false, code: body?.code ?? 'UNAVAILABLE', fields: body?.fields };
  } catch {
    return { ok: false, code: 'NETWORK' };
  }
}
