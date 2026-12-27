import type { ImageName } from './images';

export interface Person { name: string; role: string; photo: ImageName; phone: string; email: string }

/** To change someone's picture, overwrite photos/<photo>.jpg and run `npm run images`. */
export const dispatcher: Person = { name: 'Nathan Williams', role: 'Dispatcher', photo: 'team-nathan', phone: '(918) 301-1223', email: 'nathan.fastlogistics@gmail.com' };
export const drivers: Person[] = [
  { name: 'Andrew Ramsey', role: 'Driver', photo: 'team-andrew', phone: '(971) 239-9910', email: 'adrballin@yahoo.com' },
  { name: 'Nicklas Leishman', role: 'Driver', photo: 'team-nicklas', phone: '(435) 770-9574', email: 'nicklasleishman@gmail.com' },
];
