import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, m } from 'framer-motion';
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { cloneElement, useEffect, useRef, useState, type ReactElement } from 'react';
import { useForm, type FieldPath, type UseFormRegisterReturn } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { EQUIPMENT, STATES, quoteSchema, type QuoteRequest } from '@shared/quote.js';
import { company } from '@/data/company';
import { submitQuote } from '@/services/quote';
import { SlideArrow, ctaClass } from './Cta';
import { Cutout, type CutoutName } from './Cutout';

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

const failure: Record<string, string> = {
  INVALID: 'Some details need another look. Check the highlighted fields and send again.',
  RATE_LIMITED: 'Several requests came from this connection in a short time. Wait 15 minutes, or call us.',
  NETWORK: 'We couldn’t reach the server. Check your connection and try again, or call us.',
};
const defaultFailure = 'Your request was not sent. Online quotes are unavailable right now, so please call us.';

interface FieldProps { name: FieldPath<QuoteRequest>; label: string; optional?: boolean; error?: string; className?: string; children: ReactElement<Record<string, unknown>> }
function Field({ name, label, optional, error, className = '', children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 flex justify-between text-sm font-semibold text-ink">{label}{optional && <span className="font-normal text-mute">Optional</span>}</label>
      {cloneElement(children, { id: name, className: 'field', 'aria-invalid': !!error, 'aria-required': !optional, 'aria-describedby': error ? `${name}-error` : undefined })}
      {error && <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-[#b3261e]">{error}</p>}
    </div>
  );
}

const NEEDED = ['fullName', 'email', 'phone', 'pickupCity', 'pickupState', 'deliveryCity', 'deliveryState', 'pickupDate', 'freightType', 'equipment', 'weight'] as const;
const pictures: Partial<Record<string, CutoutName>> = { '53 FT Step Deck': 'fleet-step-deck', '50 FT Step Deck Hotshot': 'fleet-hotshot', 'Power Only': 'fleet-power-only' };

/** The lane being quoted, filled in as it is typed. The truck moves on with every required field completed. */
function RouteBar({ from, to, done }: { from: string; to: string; done: number }) {
  const p = done / NEEDED.length;
  return (
    <div className="border-b border-line px-5 pt-6 pb-5 sm:px-10">
      <div className="flex justify-between gap-6 font-head text-base font-semibold text-ink sm:text-lg" aria-hidden><span className="min-w-0 truncate">{from || 'Pickup'}</span><span className="min-w-0 truncate text-right">{to || 'Delivery'}</span></div>
      <div className="relative mt-3 h-11" aria-hidden>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-line" /><span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-orange transition-transform duration-700 ease-out-heavy" style={{ transform: `scaleX(${Math.max(p, 0.02)})` }} />
        <span className="absolute bottom-0.5 w-32 transition-[left,translate] duration-700 ease-out-heavy sm:w-40" style={{ left: `${p * 100}%`, translate: `-${p * 100}% 0` }}><Cutout name="fleet-hotshot" decorative priority sizes="10rem" /></span>
      </div>
      <p className="mt-3 text-sm text-mute" aria-live="polite">{done === NEEDED.length ? 'Ready to send' : `${done} of ${NEEDED.length} required details`}</p>
    </div>
  );
}

function EquipmentPicker({ field, error }: { field: UseFormRegisterReturn; error?: string }) {
  return (
    <div id="equipment" role="radiogroup" aria-labelledby="equipment-label" aria-required aria-invalid={!!error} aria-describedby={error ? 'equipment-error' : undefined} className="sm:col-span-6">
      <p id="equipment-label" className="mb-2 text-sm font-semibold text-ink">Equipment required</p>
      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {EQUIPMENT.map((e) => (
          <label key={e} className={`group relative flex min-h-34 cursor-pointer flex-col justify-between gap-3 border-b-2 bg-warm p-3 transition-colors duration-300 hover:bg-concrete has-checked:border-ink has-checked:bg-orange has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-burnt ${error ? 'border-[#b3261e]' : 'border-[#85857f]'}`}>
            <input type="radio" value={e} {...field} className="absolute inset-0 cursor-pointer opacity-0" />
            <span className="flex h-16 items-end">{pictures[e] ? <Cutout name={pictures[e]} decorative sizes="11rem" className="!h-full object-contain object-bottom transition-transform duration-500 ease-out-heavy group-hover:scale-105" /> : <span aria-hidden className="industrial text-6xl">?</span>}</span>
            <span className="font-head text-[0.92rem] leading-tight font-semibold text-ink">{e}</span>
          </label>
        ))}
      </div>
      {error && <p id="equipment-error" className="mt-1.5 text-sm font-medium text-[#b3261e]">{error}</p>}
    </div>
  );
}

export function QuoteForm() {
  const [params] = useSearchParams();
  const requested = EQUIPMENT.find((e) => e === params.get('equipment'));
  const [error, setErrorMessage] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const notice = useRef<HTMLDivElement>(null);
  const { register, handleSubmit, setError, setValue, reset, watch, formState: { errors, isSubmitting } } = useForm<QuoteRequest>({
    resolver: zodResolver(quoteSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '', company: '', email: '', phone: '', pickupCity: '', pickupState: '' as never, deliveryCity: '', deliveryState: '' as never,
      pickupDate: '', freightType: '', equipment: requested ?? ('' as never), weight: '', dimensions: '', details: '', website: '',
    },
  });
  useEffect(() => { if (requested) setValue('equipment', requested); }, [requested, setValue]);
  useEffect(() => { if (sent || error) notice.current?.focus(); }, [sent, error]);

  const onSubmit = async (data: QuoteRequest) => {
    setErrorMessage(null);
    const result = await submitQuote(data);
    if (result.ok) { reset(); setSent(true); return; }
    for (const [name, message] of Object.entries(result.fields ?? {})) setError(name as FieldPath<QuoteRequest>, { message });
    setErrorMessage(failure[result.code] ?? defaultFailure);
  };

  const values = watch();
  const done = NEEDED.filter((k) => String(values[k] ?? '').trim() && !errors[k]).length;
  const place = (city: string, state: string) => [city.trim(), state].filter(Boolean).join(', ');

  if (sent) {
    return (
      <m.div ref={notice} tabIndex={-1} role="status" className="bg-white p-8 outline-none sm:p-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <CircleCheck aria-hidden strokeWidth={1.5} className="size-14 text-orange" />
        <h3 className="industrial mt-6 text-6xl sm:text-8xl">Request sent.</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed">Our team will review your transportation requirements. If the load is urgent, call <a href={company.phoneHref} className="text-burnt-text underline underline-offset-4">{company.phone}</a>.</p>
        <button type="button" onClick={() => setSent(false)} className={`${ctaClass('outline')} mt-8 sm:!w-auto`}>Send another request</button>
      </m.div>
    );
  }

  const err = (name: FieldPath<QuoteRequest>) => errors[name]?.message;
  const legend = 'heading mb-6 text-xl';
  const stateOptions = <><option value="">Select</option>{STATES.map((s) => <option key={s}>{s}</option>)}</>;
  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative bg-white">
      <RouteBar from={place(values.pickupCity, values.pickupState)} to={place(values.deliveryCity, values.deliveryState)} done={done} />
      <div className="p-5 pt-8 sm:p-10">
      <fieldset disabled={isSubmitting}>
        <legend className={legend}>Contact information</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="fullName" label="Full name" error={err('fullName')}><input autoComplete="name" {...register('fullName')} /></Field>
          <Field name="company" label="Company name" optional error={err('company')}><input autoComplete="organization" {...register('company')} /></Field>
          <Field name="email" label="Email address" error={err('email')}><input type="email" inputMode="email" autoComplete="email" {...register('email')} /></Field>
          <Field name="phone" label="Phone number" error={err('phone')}><input type="tel" autoComplete="tel" {...register('phone')} /></Field>
        </div>
      </fieldset>
      <fieldset disabled={isSubmitting} className="mt-10 border-t border-line pt-9">
        <legend className={`${legend} float-left w-full`}>Shipment details</legend>
        <div className="clear-both grid gap-5 sm:grid-cols-6">
          <Field name="pickupCity" label="Pickup city" className="sm:col-span-4" error={err('pickupCity')}><input {...register('pickupCity')} /></Field>
          <Field name="pickupState" label="Pickup state" className="sm:col-span-2" error={err('pickupState')}><select {...register('pickupState')}>{stateOptions}</select></Field>
          <Field name="deliveryCity" label="Delivery city" className="sm:col-span-4" error={err('deliveryCity')}><input {...register('deliveryCity')} /></Field>
          <Field name="deliveryState" label="Delivery state" className="sm:col-span-2" error={err('deliveryState')}><select {...register('deliveryState')}>{stateOptions}</select></Field>
          <Field name="pickupDate" label="Pickup date" className="sm:col-span-2" error={err('pickupDate')}><input type="date" min={today()} {...register('pickupDate')} /></Field>
          <Field name="freightType" label="Freight type" className="sm:col-span-4" error={err('freightType')}><input placeholder="e.g. compact excavator, steel beams" {...register('freightType')} /></Field>
          <EquipmentPicker field={register('equipment')} error={err('equipment')} />
          <Field name="weight" label="Estimated weight (lbs)" className="sm:col-span-3" error={err('weight')}><input inputMode="numeric" {...register('weight')} /></Field>
          <Field name="dimensions" label="Cargo dimensions" optional className="sm:col-span-3" error={err('dimensions')}><input placeholder="Length x width x height" {...register('dimensions')} /></Field>
          <Field name="details" label="Additional details" optional className="sm:col-span-6" error={err('details')}><textarea rows={4} {...register('details')} /></Field>
        </div>
      </fieldset>
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" {...register('website')} /></label></div>

      <AnimatePresence>
        {error && (
          <m.div ref={notice} tabIndex={-1} role="alert" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8 flex gap-4 border border-[#b3261e] bg-[#fdf3f2] p-5 outline-none">
            <CircleAlert aria-hidden className="size-6 shrink-0 text-[#b3261e]" />
            <p className="leading-relaxed text-ink">{error} <a href={company.phoneHref} className="font-semibold whitespace-nowrap text-burnt-text underline underline-offset-4">{company.phone}</a></p>
          </m.div>
        )}
      </AnimatePresence>
      <button type="submit" disabled={isSubmitting} className={`${ctaClass('solid')} mt-8 !min-h-15 disabled:cursor-wait disabled:opacity-70 !text-lg`}>
        {isSubmitting ? <><LoaderCircle aria-hidden className="size-5 animate-spin" />Sending request</> : <>Request Freight Quote<SlideArrow /></>}
      </button>
      </div>
    </form>
  );
}
