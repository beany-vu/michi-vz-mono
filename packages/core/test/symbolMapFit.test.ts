import { describe, it, expect } from "vitest";
import { mountSymbolMapChart } from "../src/engine/symbolMapChart";

const dataSet = [
  { id: "a", label: "A", lng: -10, lat: 0, value: 10 },
  { id: "b", label: "B", lng: 20, lat: 10, value: 20 },
];
const mount = (extra: Record<string, unknown> = {}) => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const chart = mountSymbolMapChart(host, {
    width: 600,
    height: 300,
    dataSet,
    renderer: "svg",
    ...extra,
  });
  return { host, chart, svg: host.querySelector("svg")! };
};

describe("SymbolMap fit", () => {
  it("default (none): fixed pixel svg, no viewBox", () => {
    const { host, chart, svg } = mount();
    expect(svg.getAttribute("width")).toBe("600");
    expect(svg.getAttribute("height")).toBe("300");
    expect(svg.hasAttribute("viewBox")).toBe(false);
    expect(svg.style.maxWidth).toBe("");
    chart.destroy();
    host.remove();
  });

  it("width: viewBox at the design size, 100% wide, capped at the design width", () => {
    const { host, chart, svg } = mount({ fit: "width" });
    expect(svg.getAttribute("viewBox")).toBe("0 0 600 300");
    expect(svg.getAttribute("width")).toBe("100%");
    expect(svg.hasAttribute("height")).toBe(false);
    expect(svg.style.maxWidth).toBe("600px");
    expect(svg.style.height).toBe("auto");
    expect(svg.style.display).toBe("block");
    chart.destroy();
    host.remove();
  });

  it("toggling fit restores the attributes both ways", () => {
    const props = {
      width: 600,
      height: 300,
      dataSet,
      renderer: "svg" as const,
      fit: "width" as const,
    };
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, props);
    const svg = host.querySelector("svg")!;

    expect(svg.getAttribute("viewBox")).toBe("0 0 600 300");

    chart.update({ ...props, fit: "none" });
    expect(svg.hasAttribute("viewBox")).toBe(false);
    expect(svg.getAttribute("width")).toBe("600");
    expect(svg.getAttribute("height")).toBe("300");
    expect(svg.style.maxWidth).toBe("");
    expect(svg.style.height).toBe("");
    expect(svg.style.display).toBe("");

    chart.update({ ...props, fit: "width" });
    expect(svg.getAttribute("viewBox")).toBe("0 0 600 300");

    chart.destroy();
    host.remove();
  });

  it("does not change the layout: tile positions are identical with and without fit", () => {
    const base = { positionMode: "honeycomb" as const, shape: "hexagon" as const };
    const mount1 = mount(base);
    const mount2 = mount({ ...base, fit: "width" });
    const pos = (c: typeof mount1) =>
      c.chart
        .getContext()!
        .symbols.map((s: { id: string; x: number; y: number }) => `${s.id}:${s.x},${s.y}`);
    expect(pos(mount2)).toEqual(pos(mount1));
    mount1.chart.destroy();
    mount1.host.remove();
    mount2.chart.destroy();
    mount2.host.remove();
  });
});
