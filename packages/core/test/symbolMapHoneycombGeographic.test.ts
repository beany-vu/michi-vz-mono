import { describe, it, expect } from "vitest";
import { layoutHoneycomb, honeycombSpacing } from "../src/symbolMap/honeycomb";
import type { ProjectedPoint } from "../src/symbolMap/scales";
import type { SymbolMapNode } from "../src/symbolMap/data";
import { WORLD_TILES, worldPoints } from "./fixtures/worldTiles";

const cfg = { radius: 11, gap: 2, orientation: "flat" as const };
const all = (): boolean => true;
const geo = { placement: "geographic" as const };

const byId = (points: ProjectedPoint[], res: ReturnType<typeof layoutHoneycomb>) => {
  const m = new Map<string, { x: number; y: number }>();
  res.placed.forEach((p, i) => m.set(points[i].node.id, { x: p.x, y: p.y }));
  return m;
};
const cellKey = (p: { x: number; y: number }) => `${Math.round(p.x * 10)},${Math.round(p.y * 10)}`;

describe("layoutHoneycomb placement: geographic (world fixture)", () => {
  const points = worldPoints();
  const res = layoutHoneycomb(points, cfg, all, geo);
  const pos = byId(points, res);

  it("puts every tile in its own cell", () => {
    const cells = new Set(res.placed.map(cellKey));
    expect(res.unresolved).toEqual([]);
    expect(cells.size).toBe(points.length);
  });

  it("leaves no neighbouring pair in the wrong order", () => {
    expect(res.outOfOrder).toEqual([]);
  });

  it("keeps tiles close to their true position (median within 0.6 of a cell, none beyond 3 cells)", () => {
    const { colStep } = honeycombSpacing(cfg);
    const d = res.placed
      .map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y) / colStep)
      .sort((a, b) => a - b);
    expect(d[Math.floor(d.length / 2)]).toBeLessThanOrEqual(0.6);
    expect(d[d.length - 1]).toBeLessThanOrEqual(3);
  });

  it("does not depend on dataSet order", () => {
    const shuffled = [...points].reverse();
    const again = byId(shuffled, layoutHoneycomb(shuffled, cfg, all, geo));
    for (const [id, p] of pos) expect(again.get(id)).toEqual(p);
  });

  it("keeps the named regressions from the investment dashboard in order", () => {
    const at = (id: string) => pos.get(id)!;
    expect(at("poland").x).toBeGreaterThan(at("germany").x);
    expect(at("denmark").y).toBeLessThan(at("germany").y);
    expect(at("hungary").x).toBeGreaterThan(at("austria").x);
    expect(at("hungary").x).toBeLessThan(at("romania").x);
    expect(at("belarus").y).toBeGreaterThan(at("lithuania").y);
    expect(at("ghana").x).toBeLessThan(at("benin").x);
    expect(at("togo").x).toBeLessThan(at("nigeria").x);
    expect(at("benin").x).toBeLessThan(at("nigeria").x);
  });

  it("counts tiles moved off their nearest cell", () => {
    expect(res.displaced).toBeGreaterThan(0);
    expect(res.displaced).toBeLessThan(points.length / 2);
  });

  it("works with pointy tiles too", () => {
    const p = { ...cfg, orientation: "pointy" as const };
    const r = layoutHoneycomb(points, p, all, geo);
    expect(new Set(r.placed.map(cellKey)).size).toBe(points.length);
    expect(r.outOfOrder).toEqual([]);
  });
});

describe("layoutHoneycomb reserve semantics with geographic placement", () => {
  it("keeps every tile in the same cell when only the values change", () => {
    const a = worldPoints(WORLD_TILES, (id) => id.length % 2 === 0);
    const b = worldPoints(WORLD_TILES, (id) => id.length % 3 === 0);
    const ra = layoutHoneycomb(a, cfg, all, geo).placed.map(cellKey);
    const rb = layoutHoneycomb(b, cfg, all, geo).placed.map(cellKey);
    expect(rb).toEqual(ra);
  });
});

describe("layoutHoneycomb edge cases (geographic)", () => {
  const node = (id: string): SymbolMapNode =>
    ({
      id,
      label: id,
      lng: 0,
      lat: 0,
      value: 1,
      valueSecond: null,
      hasValue: true,
    }) as SymbolMapNode;
  const at = (id: string, x: number, y: number): ProjectedPoint => ({ node: node(id), x, y });
  const small = { radius: 10, gap: 0, orientation: "flat" as const };

  it("reports a tile with no free cell within maxRing and keeps its home cell", () => {
    const pts = [
      at("a", 0, 0),
      at("b", 0, 0),
      at("c", 0, 0),
      at("d", 0, 0),
      at("e", 0, 0),
      at("f", 0, 0),
      at("g", 0, 0),
      at("h", 0, 0),
    ];
    const r = layoutHoneycomb(pts, small, all, { placement: "geographic", maxRing: 1 });
    expect(r.unresolved).toEqual(["h"]);
  });

  it("is deterministic with duplicate ids", () => {
    const pts = [at("x", 0, 0), at("x", 1, 0), at("y", 30, 0)];
    const r1 = layoutHoneycomb(pts, small, all, geo).placed.map(cellKey);
    const r2 = layoutHoneycomb(pts, small, all, geo).placed.map(cellKey);
    expect(r2).toEqual(r1);
  });

  it("puts the tile nearest a cell's centre in that cell", () => {
    // both land in cell (0,0); "far" is 6 px off centre, "near" 1 px; input order puts "far" first
    const r = layoutHoneycomb([at("far", 6, 0), at("near", 1, 0)], small, all, geo);
    expect([r.placed[1].x, r.placed[1].y]).toEqual([0, 0]);
  });

  it("moves a displaced tile toward its true position, not along a fixed walk", () => {
    // "b" sits just right of centre; the free cell to its right is nearest
    const r = layoutHoneycomb([at("a", 0, 0), at("b", 4, 0)], small, all, geo);
    expect(r.placed[1].x).toBeGreaterThan(0);
  });
});

describe("layoutHoneycomb placement: first (default) measures out-of-order pairs", () => {
  it("reports the scrambled neighbours (not [] any more) and still counts displaced tiles", () => {
    const points = worldPoints();
    const r = layoutHoneycomb(points, cfg, (p) => p.node.hasValue);
    // "first" resolves collisions in dataSet order, which scrambles crowded regions such as
    // Europe: those pairs are measured, in the same sorted [idA, idB] (idA < idB) format.
    expect(r.outOfOrder.length).toBeGreaterThan(0);
    for (const [a, b] of r.outOfOrder) expect(a < b).toBe(true);
    const sorted = [...r.outOfOrder].sort((x, y) =>
      x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] < y[1] ? -1 : 1,
    );
    expect(r.outOfOrder).toEqual(sorted);
    expect(r.displaced).toBeGreaterThan(0);
    // the geographic placement of the same tiles leaves fewer (here none)
    expect(
      layoutHoneycomb(points, cfg, (p) => p.node.hasValue, geo).outOfOrder.length,
    ).toBeLessThan(r.outOfOrder.length);
  });

  describe("on a hand-made pair", () => {
    const node = (id: string): SymbolMapNode =>
      ({
        id,
        label: id,
        lng: 0,
        lat: 0,
        value: 1,
        valueSecond: null,
        hasValue: true,
      }) as SymbolMapNode;
    const at = (id: string, x: number, y: number): ProjectedPoint => ({ node: node(id), x, y });
    const small = { radius: 10, gap: 0, orientation: "flat" as const };

    it("flags a tile pushed west of a neighbour it lies east of, and leaves a kept order alone", () => {
      // both fall in cell (0,0); the second one takes the first free cell of the ring walk (west)
      const flipped = layoutHoneycomb([at("a", -7, 0), at("b", 7, 0)], small, all);
      expect(flipped.outOfOrder).toEqual([["a", "b"]]);
      expect(layoutHoneycomb([at("b", 7, 0), at("a", -7, 0)], small, all).outOfOrder).toEqual([]);
    });

    it("does not change the placement: only the geographic placement removes the pair", () => {
      const pts = [at("a", -7, 0), at("b", 7, 0)];
      const first = layoutHoneycomb(pts, small, all);
      expect(first.displaced).toBe(1);
      expect(first.unresolved).toEqual([]);
      expect(layoutHoneycomb(pts, small, all, geo).outOfOrder).toEqual([]);
    });
  });
});
