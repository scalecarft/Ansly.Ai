export interface SpriteBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SpriteKey = 'm1' | 's1' | 'm2' | 's2' | 'm3' | 's3';

export interface ToyVariant {
  id: string;
  bg: string;
  name: string;
  spec: string;
  main: SpriteKey;
  sidekick: SpriteKey;
}

export const SHEET_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_014449_c6946b1d-3184-471e-b032-68e7d79b0e18.png&w=3504&q=85';

export const SHEET_WIDTH = 3504;
export const SHEET_HEIGHT = 2336;

export const SPRITE_BOXES: Record<SpriteKey, SpriteBox> = {
  m1: { x: 180, y: 121, w: 920, h: 1214 },
  s1: { x: 373, y: 1453, w: 531, h: 789 },
  m2: { x: 1218, y: 197, w: 1046, h: 1138 },
  s2: { x: 1451, y: 1532, w: 579, h: 695 },
  m3: { x: 2409, y: 96, w: 901, h: 1239 },
  s3: { x: 2550, y: 1473, w: 581, h: 766 },
};

export const VARIANTS: ToyVariant[] = [
  {
    id: 'sunny-gloop',
    bg: '#CC6E8F',
    name: 'Sunny Gloop',
    spec: 'Soft vinyl + Hand painted + 1 of 500',
    main: 'm1',
    sidekick: 's1',
  },
  {
    id: 'peachy-fuzz',
    bg: '#8C78C9',
    name: 'Peachy Fuzz',
    spec: 'Soft vinyl + Pearl gloss + 1 of 300',
    main: 'm2',
    sidekick: 's2',
  },
  {
    id: 'cloud-puff',
    bg: '#E0915E',
    name: 'Cloud Puff',
    spec: 'Soft vinyl + Cream glaze + 1 of 250',
    main: 'm3',
    sidekick: 's3',
  },
];

export const UNIT_PRICE = '$89.00';
export const DESCRIPTION_TEXT =
  'Cheerful little monsters with big hearts and even bigger imaginations. Each one and its sidekick bring joy, colour and a little bit of chaos to every shelf.';
export const DEFAULT_HOLD_MS = 2300;
export const MIN_QTY = 1;
export const MAX_QTY = 9;
export const INITIAL_QTY = 2;
