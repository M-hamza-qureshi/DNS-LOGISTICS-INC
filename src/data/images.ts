import manifest from './image-manifest.json';

export type ImageName = keyof typeof manifest;
export const imageInfo = manifest;

/**
 * Alt text for each picture. `banner`, `owner`, `team-*` and `fleet-*` were supplied by the company. The rest are REPRESENTATIVE.
 * To swap one: overwrite photos/<name>.jpg, run `npm run images`, and update its alt text here.
 */
export const imageAlt: Record<ImageName, string> = {
  banner: 'White Ram flatbed truck with a step deck trailer parked beside two white Kenworth sleeper tractors',
  owner: 'McCade Leishman, owner of DNS Logistics Inc',
  'team-nathan': 'Nathan Williams, dispatcher',
  'team-andrew': 'Andrew Ramsey, driver',
  'team-nicklas': 'Nicklas Leishman, driver',
  'fleet-step-deck': 'White Kenworth sleeper tractor with a step deck trailer carrying yellow drilling equipment and bulk bags',
  'fleet-hotshot': 'White Ram 5500 crew cab truck pulling a black gooseneck step deck trailer',
  'fleet-power-only': 'White Kenworth T680 sleeper tractor without a trailer',
  hero: 'Black semi truck hauling an orange excavator on a step deck trailer',
  grille: 'Low-angle view of a black semi truck with a polished chrome grille',
  'step-deck-53': 'Side view of a semi truck pulling a step deck trailer loaded with industrial machinery',
  hotshot: 'Ram flatbed truck pulling a two-level step deck hotshot trailer with a skid steer',
  'power-only': 'Semi tractor connected to a plain white trailer',
  securement: 'Transport chain and ratchet binder securing equipment to a trailer deck',
  'on-the-road': 'Wheel loader on a step deck trailer heading down a two-lane highway',
  'excavator-detail': 'Excavator loaded on the lower deck of a step deck trailer',
  'skid-steer-detail': 'Skid steer chained down on a hotshot trailer deck',
  'tractor-detail': 'Semi tractor with chrome bumper and marker lights',
};
