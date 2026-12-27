/** Verified company facts. Every page reads from here, so edit once. */
export const company = {
  name: 'DNS Logistics Inc',
  owner: 'McCade Leishman',
  ownerEmail: 'lesihmanlogistics@gmail.com',
  mc: '1502572',
  dot: '3999216',
  phone: '(801) 866-9968',
  phoneHref: 'tel:+18018669968',
  street: '2794 W Highway 101',
  cityLine: 'Wellsville, UT 84339-9806',
  tagline: 'Specialized Step Deck and Power Only Transportation Solutions.',
};
const mapQuery = encodeURIComponent('2794 W Highway 101, Wellsville, UT 84339');
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
export const mapEmbed = `https://www.google.com/maps?q=${mapQuery}&z=12&output=embed`;

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/fleet', label: 'Our Fleet' },
  { to: '/services', label: 'Services' },
  { to: '/safety', label: 'Safety' },
  { to: '/team', label: 'Our Team' },
  { to: '/contact', label: 'Contact' },
];
export const quoteLink = (equipment?: string) =>
  `/contact${equipment ? `?equipment=${encodeURIComponent(equipment)}` : ''}#quote`;
