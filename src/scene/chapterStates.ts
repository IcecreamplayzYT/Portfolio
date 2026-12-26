// One keyframe per chapter. Native scroll progress (0..9) interpolates between them.
export type ChapterState = {
  planetX: number;
  planetY: number;
  scale: number;
  camX: number;
  camY: number;
  camZ: number;
  tilt: number; // ring tilt (radians)
  sunAngle: number; // light azimuth (radians)
  atmo: [number, number, number]; // atmosphere rim colour (0..1)
  surface: [number, number, number]; // lit surface tint
  ring2: number; // opacity of the second ring (anti nuke bot)
};

const hex = (h: number): [number, number, number] => [
  ((h >> 16) & 255) / 255,
  ((h >> 8) & 255) / 255,
  (h & 255) / 255,
];

export const CHAPTERS: ChapterState[] = [
  // 00 intro
  { planetX: 1.35, planetY: 0, scale: 1.0, camX: 0, camY: 0, camZ: 6.0, tilt: 0.42, sunAngle: 2.4, atmo: hex(0xc8d2de), surface: hex(0x9aa4b2), ring2: 0 },
  // 01 antigrav-rpc
  { planetX: 1.55, planetY: 0.1, scale: 1.04, camX: 0.24, camY: -0.05, camZ: 5.7, tilt: 0.22, sunAngle: 2.85, atmo: hex(0x38bdf8), surface: hex(0x3a5a78), ring2: 0 },
  // 02 starlit (standby / offline)
  { planetX: 1.48, planetY: -0.06, scale: 0.94, camX: -0.18, camY: 0.1, camZ: 6.3, tilt: 0.54, sunAngle: 1.85, atmo: hex(0x8e99ab), surface: hex(0x474f5c), ring2: 0 },
  // 03 anti nuke bot
  { planetX: 1.56, planetY: 0, scale: 1.08, camX: 0.2, camY: -0.08, camZ: 5.5, tilt: 0.74, sunAngle: 2.6, atmo: hex(0xb8c4d4), surface: hex(0x5d6675), ring2: 1 },
  // 04 idroid
  { planetX: 1.66, planetY: 0.02, scale: 1.04, camX: -0.22, camY: 0.06, camZ: 5.65, tilt: 0.08, sunAngle: 3.35, atmo: hex(0xd6dbe2), surface: hex(0x8c929b), ring2: 0 },
  // 05 site-416
  { planetX: 1.45, planetY: 0.3, scale: 0.88, camX: 0.12, camY: 0.16, camZ: 6.5, tilt: 0.3, sunAngle: 1.65, atmo: hex(0xc9a46e), surface: hex(0x6b5a44), ring2: 0 },
  // 06 animations
  { planetX: 1.58, planetY: -0.08, scale: 1.02, camX: -0.2, camY: -0.08, camZ: 5.6, tilt: 0.64, sunAngle: 2.15, atmo: hex(0xe4e2dc), surface: hex(0x7c7a74), ring2: 0 },
  // 07 neodesigns panel
  { planetX: 1.5, planetY: -0.04, scale: 1.0, camX: 0.16, camY: 0.02, camZ: 5.95, tilt: 0.48, sunAngle: 3.9, atmo: hex(0xffffff), surface: hex(0x424242), ring2: 0 },
  // 08 about
  { planetX: 1.85, planetY: 0.22, scale: 0.74, camX: -0.1, camY: 0.1, camZ: 7.0, tilt: 0.38, sunAngle: 2.2, atmo: hex(0xe6e0d4), surface: hex(0x8f8a80), ring2: 0 },
  // 09 contact
  { planetX: 0.6, planetY: -1.55, scale: 0.9, camX: 0, camY: -0.12, camZ: 6.4, tilt: 0.15, sunAngle: 1.5, atmo: hex(0xaab0ba), surface: hex(0x585e68), ring2: 0 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export function sampleChapter(p: number): ChapterState {
  const max = CHAPTERS.length - 1;
  const c = Math.min(Math.max(p, 0), max);
  const i = Math.min(Math.floor(c), max - 1);
  const t = ease(c - i);
  const a = CHAPTERS[i];
  const b = CHAPTERS[i + 1];
  const l3 = (x: [number, number, number], y: [number, number, number]): [number, number, number] => [
    lerp(x[0], y[0], t),
    lerp(x[1], y[1], t),
    lerp(x[2], y[2], t),
  ];
  return {
    planetX: lerp(a.planetX, b.planetX, t),
    planetY: lerp(a.planetY, b.planetY, t),
    scale: lerp(a.scale, b.scale, t),
    camX: lerp(a.camX, b.camX, t),
    camY: lerp(a.camY, b.camY, t),
    camZ: lerp(a.camZ, b.camZ, t),
    tilt: lerp(a.tilt, b.tilt, t),
    sunAngle: lerp(a.sunAngle, b.sunAngle, t),
    atmo: l3(a.atmo, b.atmo),
    surface: l3(a.surface, b.surface),
    ring2: lerp(a.ring2, b.ring2, t),
  };
}
