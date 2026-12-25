// ============================================================
// HERO STORY — COLOUR RAMP
// One warm → cool → white ramp. Particles carry a float index into
// it, so colour transitions sweep through neighbouring hues.
// ============================================================

import { clamp } from './util';

const DARK_STOPS = [
  '#fbbf24', // 0 amber    — friction, bottlenecks, leadership
  '#fb7185', // 1 rose
  '#e879f9', // 2 fuchsia
  '#a78bfa', // 3 violet   — brand secondary
  '#818cf8', // 4 indigo   — brand primary
  '#60a5fa', // 5 blue
  '#38bdf8', // 6 sky
  '#22d3ee', // 7 cyan     — future state, clarity
  '#a5f3fc', // 8 ice
  '#f8fafc', // 9 white
];

/** The same roles on a white page: ochre friction resolves into brand blue, highlights turn to ink. */
const LIGHT_STOPS = [
  '#c2832b', // 0 ochre
  '#a8685a', // 1 clay
  '#7b5a82', // 2 plum
  '#5e6c9c', // 3 slate violet
  '#3f5fa8', // 4 indigo
  '#2f62c4', // 5 blue
  '#1b66e6', // 6 sky
  '#0066ff', // 7 brand blue
  '#17408f', // 8 navy
  '#0f172a', // 9 ink
];

/** Everything about the drawing that depends on the page behind it. */
export interface Theme {
  stops: string[];
  blend: GlobalCompositeOperation; // light adds up on black; ink sits on white
  glow: boolean; // glowing sprites, or crisp ink dots
  dot: number; // particle size
  ink: number; // particle strength
  line: number; // stroke strength
  halo: number; // strength of the soft line under each stroke
  behind: number; // how visible particles stay behind the copy
  clearCopy: boolean; // keep line work off the copy as well as particles
  font: string;
  labelSize: number;
  labelWeight: number;
  labelSpacing: number; // em
  labelCaps: boolean;
  labelRadius: number; // px; -1 for a full pill
  labelFill: string; // r,g,b
  labelFillAlpha: number;
  labelEdge: string;
  labelEdgeAlpha: number;
  labelText: string;
}

const DARK: Theme = {
  stops: DARK_STOPS,
  blend: 'lighter',
  glow: true,
  dot: 1,
  ink: 1,
  line: 1,
  halo: 1,
  behind: 0.2,
  clearCopy: false,
  font: 'Outfit, system-ui, sans-serif',
  labelSize: 10,
  labelWeight: 500,
  labelSpacing: 0.16,
  labelCaps: true,
  labelRadius: -1,
  labelFill: '7,10,26',
  labelFillAlpha: 0.82,
  labelEdge: '165,180,252',
  labelEdgeAlpha: 0.26,
  labelText: '226,232,255',
};

const LIGHT: Theme = {
  stops: LIGHT_STOPS,
  blend: 'source-over',
  glow: false,
  dot: 1.3,
  ink: 1.45,
  line: 1.7,
  halo: 0.55,
  behind: 0.1,
  clearCopy: true,
  font: '"Libre Franklin", "Helvetica Neue", Arial, sans-serif',
  labelSize: 12.5,
  labelWeight: 600,
  labelSpacing: 0,
  labelCaps: false,
  labelRadius: 2,
  labelFill: '255,255,255',
  labelFillAlpha: 0.96,
  labelEdge: '15,23,42',
  labelEdgeAlpha: 0.22,
  labelText: '15,23,42',
};

/** The active theme. Dark unless setTheme says otherwise. */
export const theme: Theme = { ...DARK };

export const C = {
  amber: 0,
  rose: 1,
  fuchsia: 2,
  violet: 3,
  indigo: 4,
  blue: 5,
  sky: 6,
  cyan: 7,
  ice: 8,
  white: 9,
} as const;

const STEPS = 4;
const MAX = DARK_STOPS.length - 1;

const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

/** Pre-mixed ramp, STEPS entries between each stop. */
export const RAMP: [number, number, number][] = [];
let RGB: string[] = [];

function mixRamp(): void {
  const { stops } = theme;
  RAMP.length = 0;
  for (let s = 0; s < MAX; s++) {
    const a = hex(stops[s]);
    const b = hex(stops[s + 1]);
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS;
      RAMP.push([
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t),
      ]);
    }
  }
  RAMP.push(hex(stops[MAX]));
  RGB = RAMP.map(([r, g, b]) => `${r},${g},${b}`);
}
mixRamp();

/** Call before creating the Renderer, which bakes the ramp into its sprites. */
export function setTheme(name: 'dark' | 'light'): void {
  Object.assign(theme, name === 'light' ? LIGHT : DARK);
  mixRamp();
}

export const rampIndex = (c: number): number => Math.round(clamp(c, 0, MAX) * STEPS);

export const rgba = (c: number, a: number): string => `rgba(${RGB[rampIndex(c)]},${clamp(a).toFixed(3)})`;
