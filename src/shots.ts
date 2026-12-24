// Pictures of the real products, used on the street and on the plain page.
import type { ImageMetadata } from 'astro';
import rooost from './shots/rooost.png';
import embargo from './shots/embargo.jpg';
import smurf from './shots/smurf-full.jpg';
import title from './shots/smurf-title.jpg';
export const shots: Record<string, [ImageMetadata, string]> = { rooost: [rooost, 'A Rooost board with three columns and a timer running on one card'], embargo: [embargo, 'The EmbargoAI website'], smurf: [smurf, 'Smurf’s whole screen: its five steps down the side, a dotted world map, and a box to drop a face photo in'] };
// The whole screen is too fine to read on the small card, so the card shows its middle and opens the whole.
export const small: Record<string, ImageMetadata> = { smurf: title };
