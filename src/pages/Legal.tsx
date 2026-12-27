import type { ReactNode } from 'react';
import { company } from '@/data/company';

const Phone = () => <a href={company.phoneHref} className="text-burnt-text underline underline-offset-4">{company.phone}</a>;

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="shell pt-36 pb-24 lg:pt-52">
      <h1 className="display text-[clamp(2.4rem,7vw,6.5rem)]">{title}</h1>
      <div className="mt-10 max-w-2xl space-y-4 text-lg leading-relaxed [&_h2]:heading [&_h2]:pt-7 [&_h2]:text-2xl">{children}</div>
    </article>
  );
}

export const Privacy = () => (
  <LegalPage title="Privacy Policy">
    <p>This policy covers information you share with {company.name} through this website.</p>
    <h2>What we collect</h2>
    <p>When you request a quote, we receive what you type into the form: your name, company, email address, phone number and shipment details. We do not ask for payment information on this site.</p>
    <h2>How we use it</h2>
    <p>We use it to review your request, reply to you and arrange transportation if you decide to go ahead. We do not sell it.</p>
    <h2>Who handles it</h2>
    <p>Quote requests are delivered to us by email, so they pass through our website hosting and email providers. We may share shipment details with others involved in moving your freight, or where the law requires it.</p>
    <h2>Technical data</h2>
    <p>Our server uses your IP address briefly to limit repeated form submissions. This site does not set advertising or analytics cookies. The contact page includes a Google map, and Google may collect data under its own privacy policy when that map loads.</p>
    <h2>Your choices</h2>
    <p>To ask what we hold about you, correct it or have it deleted, call <Phone /> or write to {company.street}, {company.cityLine}.</p>
  </LegalPage>
);

export const Terms = () => (
  <LegalPage title="Terms & Conditions">
    <p>By using this website you agree to these terms.</p>
    <h2>Information on this site</h2>
    <p>This site describes our equipment and services in general terms. Some equipment images are representative, and photos may not show the exact unit used for your load. Availability, suitability and permitted dimensions depend on the specific shipment.</p>
    <h2>Quote requests</h2>
    <p>Sending a quote request does not book a load or create a transportation contract. A shipment is arranged only when both sides have agreed to its terms separately.</p>
    <h2>Your information</h2>
    <p>Please provide accurate weights, dimensions and freight descriptions. We rely on them to assess whether a load can be moved safely and legally.</p>
    <h2>Outside links</h2>
    <p>This site links to Google Maps. We do not control outside websites and are not responsible for their content.</p>
    <h2>Contact</h2>
    <p>Questions about these terms: call <Phone />.</p>
  </LegalPage>
);
