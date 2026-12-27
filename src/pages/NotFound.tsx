import { Cta } from '@/components/Cta';

export default function NotFound() {
  return (
    <section className="shell flex min-h-svh flex-col items-start justify-center py-36">
      <h1 className="display text-[clamp(3rem,10vw,9rem)]">Wrong turn.</h1>
      <p className="mt-5 text-lg">This page doesn’t exist. Head back to the main route.</p>
      <Cta to="/" className="mt-8">Back to home</Cta>
    </section>
  );
}
