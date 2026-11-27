// Gobble Getaway: every tuning number in one place, so the feel of a run can be changed without
// touching the simulation or the drawing code.

export const VIEW = { w: 960, h: 540, ground: 446 };

export const FONT = '"Trebuchet MS", "DejaVu Sans", Verdana, sans-serif';

// One metre of run equals this many pixels of scroll.
export const PX_PER_M = 40;
export const GOAL_M = 1200;
export const STEP = 1 / 60;

// The three stages of the escape, each harder than the last: faster scroll, a farmer who closes in,
// knives thrown more often, and new hazards.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    tagline: 'Hop the hay, dodge the farmer',
    from: 0,
    speed: 8.4,
    gapDrift: 0.45,
    knifeEvery: 4.4,
    knifeFrom: 90,
    doubleKnife: 0,
    obstacles: ['bale', 'fence', 'bale', 'pumpkin'],
    hide: 'cornshock',
    gapMin: 1.05,
    gapMax: 1.7,
  },
  {
    id: 'barn',
    name: 'The Big Red Barn',
    tagline: 'Duck the lantern beams!',
    from: 400,
    speed: 9.8,
    gapDrift: 0.2,
    knifeEvery: 3.2,
    knifeFrom: 0,
    doubleKnife: 0.15,
    obstacles: ['bale', 'beam', 'pumpkin', 'beam', 'crate'],
    hide: 'haypile',
    gapMin: 0.95,
    gapMax: 1.5,
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    tagline: 'Hot ovens. Sharp knives. Run!',
    from: 800,
    speed: 10.8,
    gapDrift: 0.05,
    knifeEvery: 2.8,
    knifeFrom: 0,
    doubleKnife: 0.25,
    obstacles: ['oven', 'pots', 'oven', 'pots', 'crate'],
    hide: 'table',
    gapMin: 0.9,
    gapMax: 1.35,
  },
];

export const TURKEY = {
  x: 360,
  gravity: 2700,
  glideGravity: 760,
  maxGlideFall: 230,
  jumpV: 930,
  flapV: 640,
  w: 46,
  standH: 64,
  duckH: 34,
  invuln: 1.4,
};

export const FARMER = {
  startGap: 14,
  maxGap: 30,
  hitPenalty: 6,
  hideGain: 1.9,
  duckDrag: 0.5,
  searchLinger: 1.1,
  pxPerGapM: 8.5,
  windup: 0.62,
};

export const DASH = { time: 0.55, cooldown: 4.2, speedMul: 1.55, gapGain: 7.5 };

export const LIVES = 3;

export const SCORE = {
  perMeter: 1,
  corn: 25,
  goldenCorn: 100,
  hide: 50,
  nearMiss: 30,
  escape: 1000,
  lifeLeft: 250,
};

// Hazard shapes in pixels. `overhead` hazards hang from above: only a ducking turkey slips under.
export const HAZARDS = {
  bale: { w: 66, h: 46 },
  fence: { w: 58, h: 56 },
  pumpkin: { w: 52, h: 42 },
  crate: { w: 56, h: 52 },
  beam: { w: 60, clearance: 44, overhead: true },
  pots: { w: 84, clearance: 44, overhead: true },
  oven: { w: 92, h: 76, flameH: 66, onTime: 0.8, offTime: 1.4, warnTime: 0.45 },
};

export const HIDES = {
  cornshock: { w: 104, h: 112 },
  haypile: { w: 130, h: 84 },
  table: { w: 140, h: 78 },
};

export const PALETTE = {
  ink: '#2b1a12',
  cream: '#fff4dc',
  pumpkin: '#e8772e',
  gold: '#f4c13d',
  cranberry: '#b8283a',
  sage: '#7f9a54',
  brown: '#6b3b22',
  dusk: '#5a2e3a',
};
