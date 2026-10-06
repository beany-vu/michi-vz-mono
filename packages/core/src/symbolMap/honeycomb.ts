// SymbolMap "honeycomb" placement: every symbol becomes an equal-size tile
// snapped onto a hexagonal lattice, so tiles tessellate and never overlap. Value
// is carried by colour (colorScale), not size. This is the "hex tile map" look
// (one tile per country at its centroid) - NOT a hexbin density map and NOT a
// hand-authored tile cartogram: positions still come from lng/lat.
//
// Lattice ("offset coordinates", Red Blob Games naming):
//  - "flat"   tiles -> odd-q: columns are the primary axis, odd COLUMNS are
//              shifted down by half a row. colStep = 1.5r + gap*sqrt3/2,
//              rowStep = sqrt3*r + gap.
//  - "pointy" tiles -> odd-r: rows are primary, odd ROWS are shifted right by
//              half a column. rowStep = 1.5r + gap*sqrt3/2, colStep = sqrt3*r + gap.
// (the gap projects onto the two axes with the same sqrt3/2 factor the hexagon's
// own geometry has, so a uniform gap stays uniform on screen.)
//
// Collision, placement "first" (default): items are processed in dataSet order. A
// reserving tile that lands on an occupied cell walks the hex rings around its cell
// (distance 1, then 2, ... up to `maxRing`) in a fixed direction order and takes the
// first free cell; if none is free it keeps its cell (overlap) and is reported in
// `unresolved` so the engine can emit a DataWarning.
// Placement "geographic": the tile nearest a cell's centre keeps the cell; a displaced
// tile takes the free cell nearest its TRUE position. Then a repair moves tiles (swap with or
// move into a cell up to two steps away, rotate three mutually adjacent tiles, push a
// neighbour into a free cell) while that lowers the number of out-of-order pairs, then the
// total displacement. A pair is out of order when its cells contradict the projected order
// on an axis the points are at least half a step apart on (east-for-west or
// north-for-south). The repair scores tiles in adjacent cells AND tiles whose true positions
// are within 1.5 column steps wherever their cells are, so no tile escapes a bad pair by
// drifting out of its cluster; a tile moved into a free cell may end at most one column
// step further from its true position. Independent of dataSet order. A displaced tile
// searches at most `maxRing` rings for a cell; one that finds none is `unresolved` (the
// engine reports it as `layout-overflow`).
// Both placements measure `outOfOrder`: the pairs of tiles in adjacent cells that read in the
// wrong order (so "first" can be compared with "geographic"); only "geographic" works to
// remove them.
// Non-reserving tiles are placed but never claim a cell (the engine decides who
// reserves: tiles with a value, or every tile with `reserve: "all"`).
// Pure and deterministic: no randomness, no timers.
import type { ProjectedPoint } from "./scales";
import type { SymbolMapLayoutPoint } from "./layout";
import type { HexOrientation } from "./shape";

export interface HoneycombConfig {
  /** Tile circumradius in px. */
  radius: number;
  /** Gap between tile edges in px. */
  gap: number;
  orientation: HexOrientation;
}

const SQRT3 = Math.sqrt(3);
const DEFAULT_MAX_RING = 6;

export function honeycombSpacing(cfg: HoneycombConfig): { colStep: number; rowStep: number } {
  const r = cfg.radius;
  const g = cfg.gap;
  return cfg.orientation === "flat"
    ? { colStep: 1.5 * r + (g * SQRT3) / 2, rowStep: SQRT3 * r + g }
    : { colStep: SQRT3 * r + g, rowStep: 1.5 * r + (g * SQRT3) / 2 };
}

const isOdd = (n: number): boolean => (n & 1) === 1;
// Math.round(-0.3) is -0; as a Map/Set key that would differ from 0 ("-0,0" vs
// "0,0") and split one cell into two - normalise every rounded index.
const idx = (n: number): number => (n === 0 ? 0 : n);

/** Plot-space centre of lattice cell (col, row). */
export function cellCenter(col: number, row: number, cfg: HoneycombConfig): [number, number] {
  const { colStep, rowStep } = honeycombSpacing(cfg);
  if (cfg.orientation === "flat") {
    return [col * colStep, row * rowStep + (isOdd(col) ? rowStep / 2 : 0)];
  }
  return [col * colStep + (isOdd(row) ? colStep / 2 : 0), row * rowStep];
}

/** Lattice cell whose centre is nearest to (x, y): round the primary axis first,
 * strip that axis' half-step offset, then round the other axis. */
export function nearestCell(x: number, y: number, cfg: HoneycombConfig): [number, number] {
  const { colStep, rowStep } = honeycombSpacing(cfg);
  if (cfg.orientation === "flat") {
    const col = idx(Math.round(x / colStep));
    const row = idx(Math.round((y - (isOdd(col) ? rowStep / 2 : 0)) / rowStep));
    return [col, row];
  }
  const row = idx(Math.round(y / rowStep));
  const col = idx(Math.round((x - (isOdd(row) ? colStep / 2 : 0)) / colStep));
  return [col, row];
}

// ---- cube <-> offset coordinates (for ring walks) ----
type Cube = [number, number, number];

function offsetToCube(col: number, row: number, orientation: HexOrientation): Cube {
  if (orientation === "flat") {
    // odd-q
    const q = col;
    const r = row - (col - (col & 1)) / 2;
    return [q, r, -q - r];
  }
  // odd-r
  const q = col - (row - (row & 1)) / 2;
  const r = row;
  return [q, r, -q - r];
}

function cubeToOffset(c: Cube, orientation: HexOrientation): [number, number] {
  const [q, r] = c;
  if (orientation === "flat") return [q, r + (q - (q & 1)) / 2];
  return [q + (r - (r & 1)) / 2, r];
}

const DIRS: Cube[] = [
  [1, -1, 0],
  [1, 0, -1],
  [0, 1, -1],
  [-1, 1, 0],
  [-1, 0, 1],
  [0, -1, 1],
];

const add = (a: Cube, b: Cube, k = 1): Cube => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** The 6k cells at cube distance k, in a fixed walk order (deterministic). */
function cubeRing(center: Cube, k: number): Cube[] {
  const out: Cube[] = [];
  let cur = add(center, DIRS[4], k);
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < k; j++) {
      out.push(cur);
      cur = add(cur, DIRS[i]);
    }
  }
  return out;
}

const key = (col: number, row: number): string => `${col},${row}`;

export type HoneycombPlacement = "first" | "geographic";

export interface HoneycombLayoutOptions {
  /** How far a displaced tile may walk, in hex rings (default 6). A tile that finds no free
   * cell within `maxRing` rings keeps its cell and is listed in `unresolved` (the engine
   * reports it as a `layout-overflow` warning). */
  maxRing?: number;
  /** "first" (default): dataSet order keeps a cell, later tiles take the first free cell of a
   * fixed ring walk. "geographic": the tile nearest a cell's centre keeps it, a displaced tile
   * takes the free cell nearest its true position, then a repair swaps, moves and rotates
   * tiles (a swap or move reaches up to two steps away; a push moves a neighbour into a free
   * cell next to it) while that lowers the out-of-order pairs (tiles in adjacent cells, and
   * tiles whose true positions are within 1.5 column steps), then the total displacement. A
   * tile moved into a free cell may end at most one column step further from its true
   * position. */
  placement?: HoneycombPlacement;
}

export interface HoneycombResult {
  placed: SymbolMapLayoutPoint[];
  /** Ids of reserving tiles that found no free cell within `maxRing` (they
   * overlap the tile that holds their cell). */
  unresolved: string[];
  /** Reserving tiles that ended in a cell other than their nearest one. */
  displaced: number;
  /** Reserving tiles in ADJACENT cells whose cells contradict their projected order on an
   * axis they are at least half a step apart on, as [idA, idB] with idA < idB, sorted.
   * Measured for every placement; under "geographic" it is what is left after the repair.
   * Tiles in `unresolved` (they overlap another tile) are not counted. */
  outOfOrder: Array<[string, string]>;
}

const MAX_REPAIR_PASSES = 50;
/** "geographic" repair: tiles whose projected points are this many column steps apart or
 * closer have their order scored even when their cells are not adjacent (internal only; the
 * reported `outOfOrder` covers adjacent cells). */
const NEAR_PAIR = 1.5;
const byId = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export function layoutHoneycomb(
  points: ProjectedPoint[],
  cfg: HoneycombConfig,
  reserves: (point: ProjectedPoint) => boolean,
  options: number | HoneycombLayoutOptions = DEFAULT_MAX_RING,
): HoneycombResult {
  const opts: HoneycombLayoutOptions = typeof options === "number" ? { maxRing: options } : options;
  const maxRing = opts.maxRing ?? DEFAULT_MAX_RING;
  return opts.placement === "geographic"
    ? layoutGeographic(points, cfg, reserves, maxRing)
    : layoutFirst(points, cfg, reserves, maxRing);
}

type Delta = [number, number];

// Offset-coordinate deltas of the cells 1..k steps from a cell, in cubeRing walk order. The
// pattern depends only on the parity of the primary axis (column for "flat", row for "pointy").
function ringDeltas(orientation: HexOrientation, k: number): [Delta[], Delta[]] {
  const forParity = (p: number): Delta[] => {
    const [c0, r0] = orientation === "flat" ? [p, 0] : [0, p];
    const centre = offsetToCube(c0, r0, orientation);
    const out: Delta[] = [];
    for (let i = 1; i <= k; i++) {
      for (const cube of cubeRing(centre, i)) {
        const [c, r] = cubeToOffset(cube, orientation);
        out.push([c - c0, r - r0]);
      }
    }
    return out;
  };
  return [forParity(0), forParity(1)];
}

// numeric cell key: col * 2^20 + row. Unique while |row| < 2^19 (and |col| < 2^33, the safe-integer
// limit), far beyond any lattice a plot can hold. Map keys use SameValueZero, so -0 and 0 are the
// same cell.
const ckey = (col: number, row: number): number => col * 1048576 + row;

/** What the out-of-order scan reads from a tile that holds a cell. */
interface PairTile {
  id: string;
  /** Input index, the last tie-break (only matters for duplicate ids). */
  order: number;
  point: ProjectedPoint;
  col: number;
  row: number;
  /** Centre of the tile's cell. */
  cx: number;
  cy: number;
}

const cmpTiles = (a: PairTile, b: PairTile): number => byId(a.id, b.id) || a.order - b.order;

/** True when the cells of `a` and `b` contradict their projected order on an axis the points
 * are at least half a step apart on: east-for-west or north-for-south. */
function isInverted(a: PairTile, b: PairTile, colStep: number, rowStep: number): boolean {
  const pdx = b.point.x - a.point.x;
  const pdy = b.point.y - a.point.y;
  const cdx = b.cx - a.cx;
  const cdy = b.cy - a.cy;
  const ew =
    Math.abs(pdx) >= colStep / 2 && Math.abs(cdx) > 1e-6 && Math.sign(pdx) !== Math.sign(cdx);
  const ns =
    Math.abs(pdy) >= rowStep / 2 && Math.abs(cdy) > 1e-6 && Math.sign(pdy) !== Math.sign(cdy);
  return ew || ns;
}

/** The out-of-order pairs among tiles in ADJACENT cells, as [idA, idB] with idA < idB, sorted.
 * `live` are the tiles that hold a cell (an unresolved tile that overlaps another is not one);
 * `occupantAt` returns the tile holding a cell. Shared by both placements, so a "first" layout
 * can be compared with a "geographic" one. */
function adjacentOutOfOrder(
  live: readonly PairTile[],
  occupantAt: (col: number, row: number) => PairTile | undefined,
  cfg: HoneycombConfig,
): Array<[string, string]> {
  const { colStep, rowStep } = honeycombSpacing(cfg);
  const ring1 = ringDeltas(cfg.orientation, 1);
  const flat = cfg.orientation === "flat";
  const out: Array<[string, string]> = [];
  for (const t of live) {
    for (const [dc, dr] of ring1[(flat ? t.col : t.row) & 1]) {
      const o = occupantAt(t.col + dc, t.row + dr);
      if (!o || cmpTiles(t, o) > 0) continue; // each pair once, from its smaller member
      if (isInverted(t, o, colStep, rowStep)) out.push([t.id, o.id]);
    }
  }
  return out.sort((x, y) => byId(x[0], y[0]) || byId(x[1], y[1]));
}

function layoutFirst(
  points: ProjectedPoint[],
  cfg: HoneycombConfig,
  reserves: (point: ProjectedPoint) => boolean,
  maxRing: number,
): HoneycombResult {
  const placed: SymbolMapLayoutPoint[] = [];
  const unresolved: string[] = [];
  const occupied = new Set<string>();
  // tiles that hold a cell, for the out-of-order scan (an unresolved tile overlaps its holder)
  const holders: PairTile[] = [];
  let displaced = 0;

  points.forEach((point, order) => {
    const [homeCol, homeRow] = nearestCell(point.x, point.y, cfg);
    let col = homeCol;
    let row = homeRow;
    let holds = false;
    if (reserves(point)) {
      holds = true;
      if (occupied.has(key(col, row))) {
        let found = false;
        const center = offsetToCube(col, row, cfg.orientation);
        for (let k = 1; k <= maxRing && !found; k++) {
          for (const c of cubeRing(center, k)) {
            const [cc, rr] = cubeToOffset(c, cfg.orientation);
            if (!occupied.has(key(cc, rr))) {
              col = cc;
              row = rr;
              found = true;
              break;
            }
          }
        }
        if (!found) {
          unresolved.push(point.node.id);
          holds = false;
        }
      }
      occupied.add(key(col, row));
      if (col !== homeCol || row !== homeRow) displaced++;
    }
    const [x, y] = cellCenter(col, row, cfg);
    placed.push({ point, radius: cfg.radius, x, y });
    if (holds) holders.push({ point, id: point.node.id, order, col, row, cx: x, cy: y });
  });

  const cells = new Map<number, PairTile>();
  for (const t of holders) cells.set(ckey(t.col, t.row), t);
  const outOfOrder = adjacentOutOfOrder(holders, (c, r) => cells.get(ckey(c, r)), cfg);
  return { placed, unresolved, displaced, outOfOrder };
}

interface Tile extends PairTile {
  /** Index in the reserving-tile list (bookkeeping only, never a tie-break). */
  idx: number;
  homeCol: number;
  homeRow: number;
}

function layoutGeographic(
  points: ProjectedPoint[],
  cfg: HoneycombConfig,
  reserves: (point: ProjectedPoint) => boolean,
  maxRing: number,
): HoneycombResult {
  const { colStep, rowStep } = honeycombSpacing(cfg);
  const flat = cfg.orientation === "flat";
  const tiles: Tile[] = [];
  points.forEach((point, order) => {
    if (!reserves(point)) return;
    const [c, r] = nearestCell(point.x, point.y, cfg);
    const [cx, cy] = cellCenter(c, r, cfg);
    tiles.push({
      point,
      id: point.node.id,
      order,
      idx: tiles.length,
      homeCol: c,
      homeRow: r,
      col: c,
      row: r,
      cx,
      cy,
    });
  });
  const dist = (t: Tile, c: number, r: number): number => {
    const [x, y] = cellCenter(c, r, cfg);
    return Math.hypot(x - t.point.x, y - t.point.y);
  };
  const disp = (t: Tile): number => Math.hypot(t.cx - t.point.x, t.cy - t.point.y);
  const occupied = new Map<number, Tile>();
  const place = (t: Tile, c: number, r: number): void => {
    t.col = c;
    t.row = r;
    [t.cx, t.cy] = cellCenter(c, r, cfg);
    occupied.set(ckey(c, r), t);
  };

  // 1. Claim: the tile nearest its cell's centre goes first; a tile whose cell is taken takes
  //    the free cell nearest its TRUE position among the first ring that has one and the next.
  const unresolved: string[] = [];
  const claimOrder = [...tiles].sort((a, b) => disp(a) - disp(b) || cmpTiles(a, b));
  for (const t of claimOrder) {
    if (!occupied.has(ckey(t.homeCol, t.homeRow))) {
      occupied.set(ckey(t.homeCol, t.homeRow), t);
      continue;
    }
    const home = offsetToCube(t.homeCol, t.homeRow, cfg.orientation);
    let best: { c: number; r: number; d: number } | null = null;
    let firstRing = 0;
    for (let k = 1; k <= maxRing; k++) {
      if (firstRing && k > firstRing + 1) break;
      for (const cube of cubeRing(home, k)) {
        const [c, r] = cubeToOffset(cube, cfg.orientation);
        if (occupied.has(ckey(c, r))) continue;
        if (!firstRing) firstRing = k;
        const d = dist(t, c, r);
        if (!best || d < best.d - 1e-9) best = { c, r, d };
      }
    }
    if (best) place(t, best.c, best.r);
    else unresolved.push(t.id); // keeps its home cell and overlaps the tile that holds it
  }
  // tiles that hold a cell; unresolved tiles never take part in the repair
  const live = tiles.filter((t) => occupied.get(ckey(t.col, t.row)) === t).sort(cmpTiles);
  const isLive = new Uint8Array(tiles.length);
  for (const t of live) isLive[t.idx] = 1;

  // 2. Repair. A pair is out of order when the cells contradict the projected order on an
  //    axis the points are at least half a step apart on (east-for-west or north-for-south).
  //    The repair scores two kinds of pair: tiles in adjacent cells, and "order partners",
  //    tiles whose TRUE positions are within NEAR_PAIR column steps wherever their cells are.
  //    The partners stop a tile from escaping a bad pair by drifting out of its cluster.
  const inverted = (a: Tile, b: Tile): boolean => isInverted(a, b, colStep, rowStep);
  const RING1 = ringDeltas(cfg.orientation, 1);
  const RING2 = ringDeltas(cfg.orientation, 2);
  const RING3 = ringDeltas(cfg.orientation, 3);
  const parity = (c: number, r: number): number => (flat ? c : r) & 1;
  const occupantAt = (c: number, r: number): Tile | undefined => occupied.get(ckey(c, r));

  // order partners, found once through a bucket grid of NEAR_PAIR column steps
  const reach = NEAR_PAIR * colStep;
  const partners: Tile[][] = tiles.map(() => []);
  const buckets = new Map<number, Tile[]>();
  const bucketOf = (t: Tile): [number, number] => [
    Math.floor(t.point.x / reach),
    Math.floor(t.point.y / reach),
  ];
  for (const t of live) {
    const [bx, by] = bucketOf(t);
    const k = ckey(bx, by);
    const list = buckets.get(k);
    if (list) list.push(t);
    else buckets.set(k, [t]);
  }
  for (const t of live) {
    const [bx, by] = bucketOf(t);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const o of buckets.get(ckey(bx + dx, by + dy)) ?? []) {
          if (o !== t && Math.hypot(o.point.x - t.point.x, o.point.y - t.point.y) <= reach)
            partners[t.idx].push(o);
        }
      }
    }
  }

  // out-of-order pairs touching any tile of `group`, each unordered pair counted once
  const mark = new Uint32Array(tiles.length);
  let stamp = 0;
  const badAround = (group: Tile[]): number => {
    let n = 0;
    for (let gi = 0; gi < group.length; gi++) {
      const t = group[gi];
      stamp++;
      // a pair inside the group is counted from its earlier member only
      for (let gj = 0; gj <= gi; gj++) mark[group[gj].idx] = stamp;
      for (const o of partners[t.idx]) {
        if (mark[o.idx] === stamp) continue;
        mark[o.idx] = stamp;
        if (inverted(t, o)) n++;
      }
      for (const [dc, dr] of RING1[parity(t.col, t.row)]) {
        const o = occupantAt(t.col + dc, t.row + dr);
        if (!o || mark[o.idx] === stamp) continue;
        mark[o.idx] = stamp;
        if (inverted(t, o)) n++;
      }
    }
    return n;
  };

  // Try moving each tile of `group` to the cell at the same index of `cells` (the group's own
  // cells permuted, or free cells). Keep it when it lowers (out-of-order pairs, then total
  // displacement) and no tile that lands on a FREE cell ends more than one column step further
  // from its true position than it was; otherwise undo.
  let movedFrom: Delta[] = [];
  const attempt = (group: Tile[], cells: Delta[]): boolean => {
    const before = badAround(group);
    let dBefore = 0;
    const from: Delta[] = [];
    const prev: number[] = [];
    for (const t of group) {
      const d = disp(t);
      dBefore += d;
      prev.push(d);
      from.push([t.col, t.row]);
    }
    for (const t of group) occupied.delete(ckey(t.col, t.row));
    group.forEach((t, i) => place(t, cells[i][0], cells[i][1]));
    let dAfter = 0;
    let escapeOk = true;
    group.forEach((t, i) => {
      const d = disp(t);
      dAfter += d;
      const ownCell = from.some(([c, r]) => c === t.col && r === t.row);
      if (!ownCell && d > prev[i] + colStep) escapeOk = false;
    });
    if (escapeOk) {
      const after = badAround(group);
      if (after < before || (after === before && dAfter < dBefore - 1e-6)) {
        movedFrom = from;
        return true;
      }
    }
    for (const t of group) occupied.delete(ckey(t.col, t.row));
    group.forEach((t, i) => place(t, from[i][0], from[i][1]));
    return false;
  };

  const tryTile = (t: Tile): Tile[] | null => {
    const here: Delta = [t.col, t.row];
    // swap with, or move into, any cell up to two steps away
    for (const [dc, dr] of RING2[parity(t.col, t.row)]) {
      const cell: Delta = [t.col + dc, t.row + dr];
      const o = occupantAt(cell[0], cell[1]);
      if (o ? attempt([t, o], [cell, here]) : attempt([t], [cell])) return o ? [t, o] : [t];
    }
    // three-tile moves around t: rotate t with two mutually adjacent neighbours, or push a
    // neighbour into a free cell next to it and take its cell
    for (const [dc, dr] of RING1[parity(t.col, t.row)]) {
      const a: Delta = [t.col + dc, t.row + dr];
      const oa = occupantAt(a[0], a[1]);
      if (!oa) continue;
      for (const [ec, er] of RING1[parity(a[0], a[1])]) {
        const b: Delta = [a[0] + ec, a[1] + er];
        if (b[0] === t.col && b[1] === t.row) continue;
        const ob = occupantAt(b[0], b[1]);
        if (!ob) {
          if (attempt([t, oa], [a, b])) return [t, oa];
          continue;
        }
        const adjacent = RING1[parity(t.col, t.row)].some(
          ([fc, fr]) => t.col + fc === b[0] && t.row + fr === b[1],
        );
        if (adjacent && attempt([t, oa, ob], [a, b, here])) return [t, oa, ob];
      }
    }
    return null;
  };

  // Every live tile is tried in id order, pass after pass, until a whole pass changes nothing.
  // A tile is skipped while nothing it reads has changed since it was last tried and kept its
  // cell (it would fail again): what tryTile reads is the cells up to three steps around it
  // and the order partners of the tiles up to two steps around it.
  const dirty = new Uint8Array(tiles.length).fill(1);
  const dirtyAround = (c: number, r: number, ring: [Delta[], Delta[]]): void => {
    const o = occupantAt(c, r);
    if (o) dirty[o.idx] = 1;
    for (const [dc, dr] of ring[parity(c, r)]) {
      const n = occupantAt(c + dc, r + dr);
      if (n) dirty[n.idx] = 1;
    }
  };
  for (let pass = 0; pass < MAX_REPAIR_PASSES; pass++) {
    let changed = false;
    for (const t of live) {
      if (!dirty[t.idx]) continue;
      dirty[t.idx] = 0;
      const moved = tryTile(t);
      if (!moved) continue;
      changed = true;
      moved.forEach((x, i) => {
        dirtyAround(movedFrom[i][0], movedFrom[i][1], RING3);
        dirtyAround(x.col, x.row, RING3);
        for (const p of partners[x.idx]) dirtyAround(p.col, p.row, RING2);
      });
    }
    if (!changed) break;
  }

  // 3. Report (adjacent cells only) and emit in input order.
  const outOfOrder = adjacentOutOfOrder(live, occupantAt, cfg);

  const tileOf = new Map(tiles.map((t) => [t.point, t] as const));
  const placed = points.map((point) => {
    const t = tileOf.get(point);
    const [c, r] = t ? [t.col, t.row] : nearestCell(point.x, point.y, cfg);
    const [x, y] = cellCenter(c, r, cfg);
    return { point, radius: cfg.radius, x, y };
  });
  const displaced = tiles.filter((t) => t.col !== t.homeCol || t.row !== t.homeRow).length;
  return { placed, unresolved: unresolved.sort(byId), displaced, outOfOrder };
}
