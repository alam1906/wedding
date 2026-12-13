import { curl, DEG } from './motif.js';

// Enggang (rhinoceros hornbill) head in the Dayak carving convention, facing left with the eye near
// the origin: a long decurved bill and the casque rolled up into a fern-curl spiral. ~80 x 40 units.
export const HORNBILL_HEAD =
	'M18 4 C18 -6 10 -11 2 -10 C-6 -9 -10 -4 -10 2 C-10 7 -5 10 2 10 C10 10 18 9 18 4 Z';
export const HORNBILL_BILL = 'M-8 -3 C-24 -4 -42 0 -57 12 C-44 8 -26 7 -8 6 Z';
/** The casque, drawn as a thick stroke. */
export const HORNBILL_CASQUE = curl([-3, -8], -31, -18, 7.5, 1.3, 90 * DEG, 1, 0.45);
