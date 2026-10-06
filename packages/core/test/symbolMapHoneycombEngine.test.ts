import { describe, it, expect, vi } from "vitest";
import { mountSymbolMapChart } from "../src";
import type { SymbolMapChartProps } from "../src";
import { WORLD_TILES } from "./fixtures/worldTiles";

const host = () => {
  const el = document.createElement("div");
  document.body.appendChild(el);
  return el;
};
const base = {
  width: 1200,
  height: 700,
  projection: "geoNaturalEarth1" as const,
  projectionConfig: { rotate: [-30, 0, 0] as [number, number, number] },
  positionMode: "honeycomb" as const,
  shape: "hexagon" as const,
  renderer: "svg" as const,
  showLabels: false,
};

type Warning = { type: string; message: string };

// Mounts the chart and returns its context plus every `layout-out-of-order` warning the
// engine reported through onDataWarning.
const mountWith = (extra: Partial<SymbolMapChartProps>) => {
  const onDataWarning = vi.fn();
  const chart = mountSymbolMapChart(host(), {
    ...base,
    ...extra,
    onDataWarning,
  } as SymbolMapChartProps);
  const warnings: Warning[] = onDataWarning.mock.calls.flatMap((c) => c[0] as Warning[]);
  return {
    ctx: chart.getContext()!,
    outOfOrder: warnings.filter((w) => w.type === "layout-out-of-order"),
  };
};

// "... N neighbouring tile pair(s) still read in the wrong order after repair: a/b, c/d."
const pairsNamed = (message: string): number =>
  message
    .slice(message.lastIndexOf(": ") + 2)
    .replace(/\.$/, "")
    .split(", ").length;

describe("SymbolMap honeycomb placement props (engine)", () => {
  it("reports displacedCount and outOfOrderCount in the context", () => {
    const { ctx, outOfOrder } = mountWith({
      honeycomb: { radius: 11, gap: 2, placement: "geographic", reserve: "all" },
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
    });
    const cells = new Set(ctx.symbols.map((s) => `${Math.round(s.x)},${Math.round(s.y)}`));
    expect(cells.size).toBe(ctx.symbols.length);
    expect(ctx.stats.displacedCount).toBeGreaterThan(0);
    // the count in the context is exactly what the warning names (0 when it is not emitted)
    if (outOfOrder.length === 0) {
      expect(ctx.stats.outOfOrderCount).toBe(0);
    } else {
      expect(outOfOrder).toHaveLength(1);
      expect(ctx.stats.outOfOrderCount).toBeGreaterThan(0);
      expect(pairsNamed(outOfOrder[0].message)).toBe(ctx.stats.outOfOrderCount);
      expect(outOfOrder[0].message).toContain(
        `${ctx.stats.outOfOrderCount} neighbouring tile pair(s)`,
      );
    }
  });

  it("reserve: all keeps the same cells when only the values change", () => {
    const at = (values: (i: number) => number | undefined) => {
      const chart = mountSymbolMapChart(host(), {
        ...base,
        honeycomb: { placement: "geographic", reserve: "all" },
        dataSet: WORLD_TILES.map((t, i) => ({ ...t, value: values(i) })),
      });
      return chart
        .getContext()!
        .symbols.map((s) => `${s.id}@${Math.round(s.x)},${Math.round(s.y)}`)
        .sort();
    };
    expect(at((i) => (i % 2 ? 5 : undefined))).toEqual(at((i) => (i % 3 ? undefined : 7)));
  });

  it("defaults keep placement 'first': its out-of-order pairs are measured, not warned about", () => {
    const { ctx, outOfOrder } = mountWith({
      dataSet: WORLD_TILES.map((t) => ({ ...t, value: 1 })),
    });
    expect(ctx.stats.outOfOrderCount).toBeGreaterThan(0);
    expect(outOfOrder).toEqual([]);
  });

  it("measures more out-of-order pairs with 'first' than with 'geographic' on the same data", () => {
    const count = (placement: "first" | "geographic") =>
      mountWith({
        honeycomb: { placement, reserve: "all" },
        dataSet: WORLD_TILES.map((t) => ({ ...t })),
      }).ctx.stats.outOfOrderCount;
    expect(count("first")).toBeGreaterThan(count("geographic"));
  });

  it("warns layout-out-of-order if and only if pairs remain (geographic)", () => {
    const { ctx, outOfOrder } = mountWith({
      honeycomb: { placement: "geographic", reserve: "all" },
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
    });
    expect(outOfOrder.length > 0).toBe(ctx.stats.outOfOrderCount > 0);
  });

  it("never warns layout-out-of-order with placement 'first', even though it measures pairs", () => {
    const { ctx, outOfOrder } = mountWith({
      honeycomb: { placement: "first", reserve: "all" },
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
    });
    expect(ctx.stats.displacedCount).toBeGreaterThan(0);
    expect(ctx.stats.outOfOrderCount).toBeGreaterThan(0);
    expect(outOfOrder).toEqual([]);
  });

  describe("a cluster the repair cannot fully order", () => {
    // Twelve tiles crowded into a few cells, plus two far anchors that fix the dot-only
    // extent (equirectangular, so lng/lat are linear in px). The geographic layout leaves
    // exactly one wrong-order neighbour pair, t02/t06. If the layout ever learns to repair
    // this cluster, swap in another dataset that it cannot: the test is about the wiring.
    const cluster: Array<[string, number, number]> = [
      ["t00", 43.65, 24.04],
      ["t01", 41.5, 24.52],
      ["t02", 41.41, 22.27],
      ["t03", 44.17, 22],
      ["t04", 40.11, 23.4],
      ["t05", 41.04, 22.68],
      ["t06", 40.11, 20.72],
      ["t07", 44.46, 22.31],
      ["t08", 43.62, 21.81],
      ["t09", 41.21, 24.03],
      ["t10", 41.76, 20.18],
      ["t11", 41.89, 20.94],
    ];
    const dataSet = [
      { id: "anchor-a", label: "anchor-a", lng: 0, lat: 0 },
      { id: "anchor-b", label: "anchor-b", lng: 100, lat: 60 },
      ...cluster.map(([id, lng, lat]) => ({ id, label: id, lng, lat })),
    ];
    const crowded = (placement: "first" | "geographic") =>
      mountWith({
        projection: "geoEquirectangular",
        projectionConfig: undefined,
        honeycomb: { placement, reserve: "all" },
        dataSet,
      });

    it("counts the leftover pair and names it in one layout-out-of-order warning", () => {
      const { ctx, outOfOrder } = crowded("geographic");
      expect(ctx.stats.outOfOrderCount).toBe(1);
      expect(outOfOrder).toHaveLength(1);
      expect(outOfOrder[0].message).toBe(
        "SymbolMap honeycomb: 1 neighbouring tile pair(s) still read in the wrong order after repair: t02/t06.",
      );
      expect(pairsNamed(outOfOrder[0].message)).toBe(1);
      const cells = new Set(ctx.symbols.map((s) => `${Math.round(s.x)},${Math.round(s.y)}`));
      expect(cells.size).toBe(ctx.symbols.length);
    });

    it("measures the pairs but stays silent for the same data with placement 'first'", () => {
      const { ctx, outOfOrder } = crowded("first");
      expect(ctx.stats.displacedCount).toBeGreaterThan(0);
      // "first" scrambles this cluster more than the repair leaves it (1 pair)
      expect(ctx.stats.outOfOrderCount).toBeGreaterThan(
        crowded("geographic").ctx.stats.outOfOrderCount,
      );
      expect(outOfOrder).toEqual([]);
    });
  });

  it("reports no displaced or out-of-order tiles outside honeycomb mode", () => {
    const { ctx, outOfOrder } = mountWith({
      positionMode: "precise",
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
    });
    expect(ctx.stats.displacedCount).toBe(0);
    expect(ctx.stats.outOfOrderCount).toBe(0);
    expect(outOfOrder).toEqual([]);
  });
});

describe("SymbolMap marker on a displaced tile (engine)", () => {
  it("draws the pin tip on the tile's final cell, by id then label", () => {
    const el = host();
    const chart = mountSymbolMapChart(el, {
      ...base,
      honeycomb: { placement: "geographic", reserve: "all" },
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
      markers: [
        { lng: 0, lat: 0, tile: "poland", label: "by id" },
        { lng: 0, lat: 0, tile: "Germany", label: "by label" },
        { lng: 10, lat: 52, tile: "nowhere", label: "fallback" },
      ],
    });
    const ctx = chart.getContext()!;
    const sym = (id: string) => ctx.symbols.find((s) => s.id === id)!;
    const tip = (label: string) => {
      const p = el.querySelector(`path.symbol-map-marker[data-label="${label}"]`)!;
      const [, tx, ty] = /translate\(([-\d.]+),\s*([-\d.]+)\)/
        .exec(p.getAttribute("transform")!)!
        .map(Number);
      return [tx + 12, ty + 24];
    };
    expect(tip("by id")[0]).toBeCloseTo(sym("poland").x, 1);
    expect(tip("by id")[1]).toBeCloseTo(sym("poland").y, 1);
    expect(tip("by label")[0]).toBeCloseTo(sym("germany").x, 1);
    expect(ctx.markers.map((m) => m.label)).toEqual(["by id", "by label", "fallback"]);
  });

  it("falls back to lng/lat when the named tile is filtered out", () => {
    const el = host();
    mountSymbolMapChart(el, {
      ...base,
      honeycomb: { placement: "geographic", reserve: "all" },
      dataSet: WORLD_TILES.map((t) => ({ ...t })),
      disabledItems: ["Poland"],
      markers: [{ lng: 19, lat: 52, tile: "poland", label: "hidden tile" }],
    });
    expect(el.querySelector('path.symbol-map-marker[data-label="hidden tile"]')).not.toBeNull();
  });
});
