/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The GATHERING (MIX ▸ GATHERING; user, 2026-12-06: "a meeting room and meeting space 3 presenters audience
 * simulation", "gathering can be anything pupit", "three podium", "drum set", "guitar", "WYSIWYG"): the front of the
 * room under the screen, the audience in rows behind, carpet, the speakers on the front wall and in the back corners.
 * What stands at each position is its own (WHAT on the POSITION: three podiums and chairs to start; a pulpit, a
 * table, a drum set, a guitar …). Seen from the back of the room; turn round in it at will.
 *
 *   where a position stands   across is left … right; at the table it is on the front speakers, and the further
 *                             back the audience sits the more it turns toward the surrounds (the back row half
 *                             there) and the more of the room is heard with it
 *   how tall it stands        how loud (flat = OFF … +10 dB); the lit core up it is its meter
 *
 * Positions 1-3 start as the presenters, 4-16 the audience. The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/gathering) to
 * wbs-gathering-mix. The rack, the faces and the hand are the venue kit (src/modules/venue): this is the place.
 */

import { PlaceView } from '../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../src/modules/venue/set';
import type { Format } from '../../src/modules/venue/client';

/** the room's half width, depth and height, metres; the table's depth from the front wall */
const W = 6, D = 10, H = 3.2, TABLE = 2.0;
/** where the pan's y runs on the floor: 0 behind the table … 1 the back row */
const Z0 = D - 1.2, Z1 = 1.0;
const ROWS: [number, number[]][] = [[0.06, [-0.4, 0, 0.4]], [0.42, [-0.8, -0.4, 0, 0.4, 0.8]], [0.64, [-0.6, -0.2, 0.2, 0.6]], [0.86, [-0.6, -0.2, 0.2, 0.6]]];
/** the speakers: the fronts on the front wall, the surrounds in the back corners */
const SPK: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1]],
  '4.0': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1], ['Ls', -W, 2.6, 0.6, 2], ['Rs', W, 2.6, 0.6, 3]],
  '5.1': [['L', -W * 0.75, 2.6, D, 0], ['R', W * 0.75, 2.6, D, 1], ['C', 0, 2.75, D, 2], ['Ls', -W, 2.6, 0.6, 4], ['Rs', W, 2.6, 0.6, 5]],
};
const zOf = (y: number) => Z0 + y * (Z1 - Z0);

export const GATHERING: Place = {
  key: 'gathering', name: 'GATHERING', camY: 5.2, z0: 6.5, hmax: 2.2, r: 0.3, format0: '2.0',
  fit: [[-W, 0, 0], [W, 0, 0], [-W, H, D], [W, H, D]],
  home: (k) => { for (const [y, xs] of ROWS) { if (k < xs.length) return [xs[k], y]; k -= xs.length; } return [0, 0.5]; },
  clamp: (x, y) => [Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, y))],
  toWorld: (x, y) => [x * W * 0.88, zOf(y)],
  fromWorld: (X, Z) => [X / (W * 0.88), (Z - Z0) / (Z1 - Z0)],
  speakers: (f) => SPK[f],
  // three podiums, the audience on chairs (user: "three podium"); any position can be anything (its WHAT)
  props0: (n) => (n <= 3 ? 'PODIUM' : 'CHAIR'),
  drawFloor: (d: Draw) => {
    const { g, poly, P, c, dpr, font, ppm, eye } = d;
    // the walls the camera is inside of: the front with its screen, the sides
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      poly([[-W * 0.45, 1.1, D], [W * 0.45, 1.1, D], [W * 0.45, 2.9, D], [-W * 0.45, 2.9, D]], c.glass, c.board);
    }
    if (eye[0] > -W) poly([[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], c.edge);
    if (eye[0] < W) poly([[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], c.edge);
    // the carpet, its aisle, the riser the table stands on
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    g.strokeStyle = c.board; g.lineWidth = dpr; g.setLineDash([4 * dpr, 6 * dpr]); g.beginPath();
    { const a = P([0, 0, Z1 - 0.6]), b = P([0, 0, D - TABLE - 0.4]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
    g.stroke(); g.setLineDash([]);
    poly([[-W * 0.7, 0.01, D - TABLE - 0.3], [W * 0.7, 0.01, D - TABLE - 0.3], [W * 0.7, 0.01, D], [-W * 0.7, 0.01, D]], c.board);
    // what stands at each position (podiums, a pulpit, a table, a drum set, chairs …) is the position's own (props.ts)
    if (eye[2] >= D) return;
    const [fx, fy] = P([0, 3.0, D]);
    g.fillStyle = c.ink; g.font = font(0.45 * ppm([0, 3, D] as V3)); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('PRESENTERS', fx, fy);
  },
};

export class GatheringView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, GATHERING, 'M456 GATHERING: a meeting room, 1-3 the presenters, 4-16 the audience; what stands at each is its WHAT. Across is left … right, how far back how much toward the surrounds and the room, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level; drag the room to turn round in it');
  }
}
