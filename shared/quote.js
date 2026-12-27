import { z } from 'zod';

/** Single source of truth for the quote form: used by the browser AND the API. */

export const EQUIPMENT = /** @type {const} */ ([
  '53 FT Step Deck',
  '50 FT Step Deck Hotshot',
  'Power Only',
  'Not Sure / Need Assistance',
]);

export const STATES = /** @type {const} */ ([
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD',
  'TN','TX','UT','VT','VA','WA','WV','WI','WY',
]);

/** @param {string} label @param {number} [max] */
const required = (label, max = 100) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`);

/** @param {number} max */
const optional = (max) => z.string().trim().max(max, `Keep this under ${max} characters`);

/** @param {string} v */
const digits = (v) => v.replace(/\D/g, '');

/** Yesterday in UTC, so "today" is accepted in every US time zone. */
const earliestDate = () => new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const quoteSchema = z.object({
  fullName: required('your full name'),
  company: optional(120),
  email: z.string().trim().min(1, 'Enter your email address').max(200).pipe(z.email('Enter a valid email, like name@company.com')),
  phone: required('your phone number', 30).refine((v) => {
    const d = digits(v);
    return /^[\d\s().+-]+$/.test(v) && (/^[2-9]\d{9}$/.test(d) || /^1[2-9]\d{9}$/.test(d));
  }, 'Enter a 10-digit US phone number'),
  pickupCity: required('the pickup city'),
  pickupState: z.enum(STATES, 'Select the pickup state'),
  deliveryCity: required('the delivery city'),
  deliveryState: z.enum(STATES, 'Select the delivery state'),
  pickupDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a pickup date')
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Choose a valid date')
    .refine((v) => v >= earliestDate(), 'Pickup date can’t be in the past'),
  freightType: required('what you’re shipping', 160),
  equipment: z.enum(EQUIPMENT, 'Select the equipment you need'),
  weight: z
    .string()
    .trim()
    .min(1, 'Enter an estimated weight')
    .refine((v) => /^\d{1,3}(,?\d{3})*$/.test(v) && Number(v.replace(/,/g, '')) > 0, 'Enter the weight in pounds, numbers only')
    .refine((v) => Number(v.replace(/,/g, '')) <= 500000, 'Check this weight. It should be in pounds'),
  dimensions: optional(200),
  details: optional(2000),
  /** Honeypot. People never see it; bots fill it in. */
  website: z.string().max(200),
});

/** @typedef {z.infer<typeof quoteSchema>} QuoteRequest */
