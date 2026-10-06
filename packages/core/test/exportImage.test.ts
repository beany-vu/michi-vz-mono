import { describe, it, expect, vi } from "vitest";
import { chartToStyledSvgString, chartToStyledSvgDataUri } from "../src/export/image";
import { mountRangeChart } from "../src/engine/rangeChart";
import type { RangeChartProps, RangeDataItem } from "../src/types";
import { mountGaugeChart } from "../src/engine/gaugeChart";
import { mountSymbolMapChart } from "../src/engine/symbolMapChart";

// NOTE: chartToPngDataUrl is NOT unit-tested here - jsdom lacks a real Image loader and
// canvas.toDataURL rasterizer, so the PNG path is verified live (Playwright) in the
// consumer. These tests cover the deterministic SVG-string serialization, which is the
// actual adoptedStyleSheets bug fix.

const dataSet: RangeDataItem[] = [
  {
    label: "Region A",
    color: "#f00",
    series: [
      { date: 2016, valueMin: 5, valueMax: 12, certainty: true },
      { date: 2017, valueMin: 8, valueMax: 16, certainty: true },
    ],
  },
];

function mount() {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const chart = mountRangeChart(host, {
    dataSet,
    title: "Demo",
    width: 600,
    height: 300,
    xAxisDataType: "date_annual",
  } as RangeChartProps);
  return { host, chart };
}

describe("chartToStyledSvgString", () => {
  it("inlines CORE_CSS so adopted-stylesheet rules survive serialization", () => {
    const { host, chart } = mount();
    const svg = chartToStyledSvgString(host);
    // CORE_CSS is inlined as a <style> in the SVG (the whole point - these rules live
    // in document.adoptedStyleSheets and are otherwise invisible to XMLSerializer).
    expect(svg).toContain("<style");
    expect(svg).toContain(".mv-grid");
    expect(svg).toContain(".mv-axis-label");
    chart.destroy();
    host.remove();
  });

  it("makes the <svg> root the .michi-vz ancestor and a standalone document", () => {
    const { host, chart } = mount();
    const svg = chartToStyledSvgString(host);
    // Root must carry .michi-vz (CORE_CSS uses descendant selectors) + the chart-type class.
    expect(svg).toMatch(/<svg[^>]*class="[^"]*michi-vz[^"]*"/);
    expect(svg).toContain("michi-vz-range-chart");
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    // Carries the actual marks (range bands render path.area).
    expect(svg).toContain("data-label-safe");
    chart.destroy();
    host.remove();
  });

  it("returns '' when the host has no <svg> yet", () => {
    const empty = document.createElement("div");
    expect(chartToStyledSvgString(empty)).toBe("");
    expect(chartToStyledSvgDataUri(empty)).toBe("");
  });
});

describe("chartToStyledSvgDataUri", () => {
  it("wraps the styled SVG in an image/svg+xml data URI", () => {
    const { host, chart } = mount();
    const uri = chartToStyledSvgDataUri(host);
    expect(uri.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
    expect(decodeURIComponent(uri)).toContain(".mv-grid");
    chart.destroy();
    host.remove();
  });
});

describe("chartToStyledSvgString folds overlay svgs in", () => {
  const props = {
    dataSet: [{ label: "Greece", value: 7.6, color: "#0d5eaf" }],
    min: 3.3,
    max: 16,
    startAngle: -90,
    sweepAngle: 180,
    valueMarker: true as const,
    ticks: [{ value: 7.27, label: "AVG" }],
    width: 300,
    height: 200,
  };

  it("carries the gauge annotations from the canvas-mode overlay into the export", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountGaugeChart(host, { ...props, renderer: "canvas" });
    const out = chartToStyledSvgString(host);
    expect(out).toContain('class="mv-gauge-marker"');
    expect(out).toContain(">AVG<");
    // One root only: overlay CHILDREN are folded in, never a nested <svg>.
    expect(out.match(/<svg/g)).toHaveLength(1);
    chart.destroy();
    host.remove();
  });

  it("svg-mode annotations were already inside the exported svg", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountGaugeChart(host, { ...props, renderer: "svg" });
    expect(chartToStyledSvgString(host)).toContain('class="gauge-annotations"');
    chart.destroy();
    host.remove();
  });

  it("overlays: 'skip' leaves the overlay out and 'only' exports nothing but the overlay", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountGaugeChart(host, { ...props, renderer: "canvas" });
    const base = chartToStyledSvgString(host, { overlays: "skip" });
    // The ELEMENT is gone; the inlined CORE_CSS still carries its `.mv-gauge-marker`
    // rule (every variant is standalone-styled), so assert on the markup.
    expect(base).not.toContain('class="mv-gauge-marker"');
    expect(base).toContain("michi-vz-gauge-chart"); // still the styled, classed root
    const only = chartToStyledSvgString(host, { overlays: "only" });
    expect(only).toContain('class="mv-gauge-marker"');
    expect(only).not.toContain("gauge-track");
    expect(only.match(/<svg/g)).toHaveLength(1);
    expect(only).toContain("<style"); // CSS inlined so the standalone overlay is styled
    chart.destroy();
    host.remove();
  });

  it("svg mode folds annotations exactly once", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountGaugeChart(host, { ...props, renderer: "svg" });
    const out = chartToStyledSvgString(host);
    expect(out.match(/class="gauge-annotations"/g)).toHaveLength(1);
    chart.destroy();
    host.remove();
  });
});

describe("chartToStyledSvgString measures a SymbolMap fit chart", () => {
  const fitProps = {
    width: 600,
    height: 300,
    renderer: "svg" as const,
    dataSet: [
      { id: "a", label: "A", lng: -10, lat: 0, value: 10 },
      { id: "b", label: "B", lng: 20, lat: 10, value: 20 },
    ],
  };
  const rect = (w: number, h: number) =>
    ({
      left: 0,
      top: 0,
      right: w,
      bottom: h,
      width: w,
      height: h,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  // The root tag's attributes by name. A regex, not a DOMParser: jsdom's XMLSerializer
  // writes xmlns twice on the root (the browser does not), which is not parseable XML.
  const rootOf = (xml: string) => {
    const tag = /^<svg\b[^>]*>/.exec(xml)?.[0] ?? "";
    return {
      getAttribute: (name: string): string | null =>
        new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? null,
      hasAttribute: (name: string): boolean => new RegExp(`\\s${name}=`).test(tag),
    };
  };

  it('fit "width": exports at the on-screen size, viewBox kept (not 100 px wide)', () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, { ...fitProps, fit: "width" });
    const svg = host.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("100%");
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue(rect(600, 370));
    const root = rootOf(chartToStyledSvgString(host));
    expect(root.getAttribute("width")).toBe("600");
    expect(root.getAttribute("height")).toBe("370");
    expect(root.getAttribute("viewBox")).toBe("0 0 600 300");
    chart.destroy();
    host.remove();
  });

  it('fit "width" with an empty (hidden) bounding box falls back to the viewBox size', () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, { ...fitProps, fit: "width" });
    const svg = host.querySelector("svg")!;
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue(rect(0, 0));
    const root = rootOf(chartToStyledSvgString(host));
    expect(root.getAttribute("width")).toBe("600");
    expect(root.getAttribute("height")).toBe("300");
    expect(root.getAttribute("viewBox")).toBe("0 0 600 300");
    chart.destroy();
    host.remove();
  });

  it('fit "none": still exports from the numeric width/height attributes', () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, fitProps);
    const svg = host.querySelector("svg")!;
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue(rect(123, 45));
    const root = rootOf(chartToStyledSvgString(host));
    expect(root.getAttribute("width")).toBe("600");
    expect(root.getAttribute("height")).toBe("300");
    expect(root.hasAttribute("viewBox")).toBe(false);
    chart.destroy();
    host.remove();
  });
});
