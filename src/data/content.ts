import { Blocks, CalendarCheck, Container, Link2, MessageSquare, PhoneCall, Route, ShieldCheck, Truck, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ImageName } from './images';

export interface FleetUnit {
  id: string; name: string; short: string; equipment: string; image: ImageName;
  description: string; specs: [string, string][]; suits: string;
  /** What the truck is, and what to know before booking it. */
  features: string[]; plan: string[];
}
export const fleet: FleetUnit[] = [
  {
    id: 'step-deck-53', name: '53 FT Step Deck', short: '53 FT', equipment: '53 FT Step Deck', image: 'fleet-step-deck',
    description: 'Our 53-foot step deck pairs a 43-foot lower deck with a 10-foot upper deck and carries up to 47,000 lbs of compatible machinery, construction materials and industrial freight.',
    specs: [['Trailer', '53 FT'], ['Decks', '43 FT + 10 FT'], ['Max weight', '47,000 LBS']],
    suits: 'Suitable for compatible machinery, construction equipment, industrial freight, and oversized cargo where permitted.',
    features: ['Kenworth sleeper tractor with tandem drive axles', '43 FT lower deck for the tall or long pieces', '10 FT upper deck at the front for shorter freight', 'Open deck, so freight can load from the side, the rear or above'],
    plan: ['The lower deck rides closer to the road than a standard flatbed, which leaves more room for tall freight.', 'Loaded height is generally limited to between 13 ft 6 in and 14 ft, depending on the state.', 'Freight wider than 8 ft 6 in needs oversize permits, so tell us the width early.', '47,000 lbs is the maximum. How the weight sits over the axles can lower it for a given load.'],
  },
  {
    id: 'hotshot', name: '50 FT Step Deck Hotshot', short: '50 FT', equipment: '50 FT Step Deck Hotshot', image: 'fleet-hotshot',
    description: 'Powered by a Dodge Ram 5500, our 50-foot step deck hotshot setup features a versatile two-level configuration designed for compatible freight requiring flexible deck space.',
    specs: [['Truck', 'Dodge Ram 5500'], ['Decks', '40 FT + 10 FT'], ['Capacity', '20,000 LBS']],
    suits: 'Suitable for compatible freight up to 20,000 lbs that fits the 40-foot lower deck, the 10-foot upper deck, or both.',
    features: ['Dodge Ram 5500 crew cab with dual rear wheels', 'Gooseneck trailer with a raised upper deck and a long lower deck', 'Tandem trailer axles', 'Headache rack behind the cab and side toolboxes'],
    plan: ['A good match for lighter loads that do not need our 53 FT step deck.', '20,000 lbs is the limit for everything on both decks together.', 'Long pieces ride on the 40 FT lower deck. Short ones can go up front on the 10 FT deck.', 'Width and height limits are the same as for a larger truck: over 8 ft 6 in wide needs permits.'],
  },
  {
    id: 'power-only', name: 'Power Only', short: 'Power', equipment: 'Power Only', image: 'fleet-power-only',
    description: 'Our Power Only transportation service provides dependable hauling solutions for customers requiring a qualified power unit to move their compatible trailers.',
    specs: [['Tractor', 'Kenworth T680'], ['Cab', 'Sleeper'], ['You supply', 'The trailer']],
    suits: 'Suitable for shippers, brokers and carriers with a loaded or empty compatible trailer that needs a tractor.',
    features: ['Kenworth T680 tractor', 'Sleeper cab for longer runs', 'Tandem drive axles', 'Moves your trailer, loaded or empty'],
    plan: ['The trailer needs current registration, a valid annual inspection, and working lights, brakes and tires.', 'Tell us the trailer type, length and loaded weight so we can confirm it is compatible.', 'Have the trailer number, its exact location and any gate or pickup codes ready.', 'Say whether it is a live load or a drop and hook, so we can plan the time on site.'],
  },
];

export interface Service {
  id: string; name: string; truck: ImageName; text: string; send: string[]; fleetId: string; equipment: string;
}
export const services: Service[] = [
  {
    id: 'step-deck', name: 'Step Deck Transportation', truck: 'fleet-step-deck', fleetId: 'step-deck-53', equipment: '53 FT Step Deck',
    text: 'Our 53-foot step deck has a 43-foot lower deck and a 10-foot upper deck, and carries up to 47,000 lbs of machinery, industrial materials, construction equipment and other compatible freight.',
    send: ['Length, width, height and weight of each piece', 'How the freight loads: drive on, forklift or crane', 'Pickup and delivery locations and dates'],
  },
  {
    id: 'hotshot', name: 'Hotshot Step Deck Transportation', truck: 'fleet-hotshot', fleetId: 'hotshot', equipment: '50 FT Step Deck Hotshot',
    text: 'Flexible transportation with our Dodge Ram 5500 and 50-foot two-level step deck configuration, offering 40 feet of lower deck and 10 feet of upper deck space.',
    send: ['Total weight, up to 20,000 lbs', 'Which pieces need the lower deck', 'Pickup and delivery locations and dates'],
  },
  {
    id: 'power-only', name: 'Power Only Transportation', truck: 'fleet-power-only', fleetId: 'power-only', equipment: 'Power Only',
    text: 'Our Kenworth T680 sleeper tractor moves your compatible trailer, loaded or empty.',
    send: ['Trailer type, length and loaded weight', 'Where the trailer is and where it is going', 'Whether the trailer is loaded, empty, or a drop and hook'],
  },
];

export const reasons: { title: string; text: string; icon: LucideIcon }[] = [
  { title: 'Specialized Equipment', text: 'Equipment configured to support a variety of compatible freight requirements.', icon: Container },
  { title: 'Step Deck Experience', text: 'Experience in step deck transportation and specialized freight operations.', icon: Truck },
  { title: 'Flexible Transportation Solutions', text: 'Multiple equipment configurations, including step deck and power only.', icon: Blocks },
  { title: 'Customer-Focused Service', text: 'Professional communication and a commitment to dependable service.', icon: MessageSquare },
  { title: 'Transportation Reliability', text: 'A focus on responsible handling, planning, and timely freight transportation.', icon: CalendarCheck },
];

export const safety: { title: string; text: string; detail: string; icon: LucideIcon }[] = [
  { title: 'Load Securement', icon: Link2, text: 'Freight is secured to suit its weight, shape and position on the deck.', detail: 'Accurate dimensions and weights before pickup make it possible to plan placement and securement before the truck arrives.' },
  { title: 'Equipment Readiness', icon: Wrench, text: 'The right equipment, checked and suited to the load before it rolls.', detail: 'Matching the freight to the deck comes first. If a load does not fit the equipment, we would rather say so up front.' },
  { title: 'Responsible Transportation', icon: Route, text: 'Planning that accounts for the freight, the route and the schedule.', detail: 'Oversized freight only moves where it is legally permitted and operationally suitable for our equipment.' },
  { title: 'Professional Communication', icon: PhoneCall, text: 'Clear contact from the first call through delivery.', detail: 'You can reach us directly by phone. If something about the load changes, tell us early so the plan can change with it.' },
];
export const safetyIcon = ShieldCheck;
