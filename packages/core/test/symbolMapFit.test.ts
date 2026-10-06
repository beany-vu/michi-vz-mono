import { describe, it, expect, vi, afterEach } from "vitest";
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
    expect(svg.getAttribute("width")).toBe("100%");
    expect(svg.hasAttribute("height")).toBe(false);
    expect(svg.style.maxWidth).toBe("600px");
    expect(svg.style.height).toBe("auto");
    expect(svg.style.display).toBe("block");

    chart.destroy();
    host.remove();
  });

  it("fit none leaves a consumer's own inline svg styles alone across re-renders", () => {
    const props = { width: 600, height: 300, dataSet, renderer: "svg" as const };
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, props);
    const svg = host.querySelector("svg")!;
    svg.style.display = "inline";
    svg.style.maxWidth = "50%";
    svg.style.height = "10px";

    chart.update({ ...props, fit: "none" });
    expect(svg.style.display).toBe("inline");
    expect(svg.style.maxWidth).toBe("50%");
    expect(svg.style.height).toBe("10px");
    expect(svg.getAttribute("width")).toBe("600");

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
    expect(mount1.chart.getContext()!.symbols).toHaveLength(2);
    expect(mount2.chart.getContext()!.symbols).toHaveLength(2);
    expect(pos(mount2)).toEqual(pos(mount1));
    mount1.chart.destroy();
    mount1.host.remove();
    mount2.chart.destroy();
    mount2.host.remove();
  });
});

describe("SymbolMap fit on painted renderers", () => {
  const margin = { top: 40, right: 20, bottom: 20, left: 60 };
  const fixedRect = (w: number, h: number) =>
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
  const svgProto = SVGElement.prototype as unknown as { getBoundingClientRect: () => DOMRect };

  // A real class: the engine calls `new ResizeObserver(...)`, and an arrow-function
  // vi.fn() is not constructible. Undone by the afterEach (vi.unstubAllGlobals).
  const installFakeResizeObserver = (): Array<{
    cb: ResizeObserverCallback;
    disconnected: boolean;
  }> => {
    const observers: Array<{ cb: ResizeObserverCallback; disconnected: boolean }> = [];
    class FakeResizeObserver {
      private readonly entry: { cb: ResizeObserverCallback; disconnected: boolean };
      constructor(cb: ResizeObserverCallback) {
        this.entry = { cb, disconnected: false };
        observers.push(this.entry);
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {
        this.entry.disconnected = true;
      }
    }
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    return observers;
  };

  // jsdom's <canvas> has no 2D context, so setupCanvas (which writes the layer's
  // style.width/height on a fresh mount) silently no-ops. Fake just enough of one
  // for drawSymbolMapCanvas to run; restored by the afterEach (vi.restoreAllMocks).
  const stubCanvas2d = (): void => {
    const fake = new Proxy({} as Record<string, unknown>, {
      get: (t, k) => (k in t ? t[k as string] : vi.fn()),
      set: (t, k, v) => ((t[k as string] = v), true),
    }) as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => fake);
  };

  // Every spy/stub installed below is undone here, even when an assertion throws.
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("maps the pointer back to design coordinates at half display size (canvas)", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const highlighted: string[][] = [];
    const chart = mountSymbolMapChart(host, {
      width: 600,
      height: 300,
      margin,
      renderer: "canvas",
      fit: "width",
      positionMode: "precise",
      dataSet,
      onHighlightItem: (l) => highlighted.push(l),
    });
    const svg = host.querySelector("svg")!;
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue(fixedRect(300, 150)); // shown at k = 0.5
    const a = chart.getContext()!.symbols.find((s: { id: string }) => s.id === "a")!;
    // screen point = (design point + margin) * k
    host.dispatchEvent(
      new MouseEvent("mousemove", {
        clientX: (a.x + margin.left) * 0.5,
        clientY: (a.y + margin.top) * 0.5,
        bubbles: true,
      }),
    );
    expect(highlighted.some((h) => h.includes("A"))).toBe(true);
    chart.destroy();
    host.remove();
  });

  it("places the layer canvas in displayed pixels", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    vi.spyOn(svgProto, "getBoundingClientRect").mockReturnValue(fixedRect(300, 150));
    const chart = mountSymbolMapChart(host, {
      width: 600,
      height: 300,
      margin,
      renderer: "canvas",
      fit: "width",
      dataSet,
    });
    const canvas = host.querySelector("canvas.symbol-map-canvas") as HTMLCanvasElement;
    expect(canvas.style.left).toBe("30px"); // 60 * 0.5
    expect(canvas.style.top).toBe("20px"); // 40 * 0.5
    expect(canvas.style.width).toBe("260px"); // (600 - 60 - 20) * 0.5
    expect(canvas.style.height).toBe("120px"); // (300 - 40 - 20) * 0.5
    chart.destroy();
    host.remove();
  });

  it("places the webgpu layer canvas in displayed pixels too", () => {
    // resolve() downgrades "webgpu" to "canvas" unless navigator.gpu exists.
    Object.defineProperty(navigator, "gpu", { value: {}, configurable: true });
    const host = document.createElement("div");
    document.body.appendChild(host);
    try {
      vi.spyOn(svgProto, "getBoundingClientRect").mockReturnValue(fixedRect(300, 150));
      const chart = mountSymbolMapChart(host, {
        width: 600,
        height: 300,
        margin,
        renderer: "webgpu",
        fit: "width",
        dataSet,
      });
      const layer = host.querySelector("canvas.symbol-map-webgpu-canvas") as HTMLCanvasElement;
      expect(layer.style.left).toBe("30px");
      expect(layer.style.top).toBe("20px");
      expect(layer.style.width).toBe("260px");
      expect(layer.style.height).toBe("120px");
      chart.destroy();
    } finally {
      delete (navigator as unknown as { gpu?: unknown }).gpu;
      host.remove();
    }
  });

  it("re-places the canvas on resize and stops observing after destroy", () => {
    const observers = installFakeResizeObserver();
    const host = document.createElement("div");
    document.body.appendChild(host);
    const spy = vi.spyOn(svgProto, "getBoundingClientRect").mockReturnValue(fixedRect(600, 300));
    const chart = mountSymbolMapChart(host, {
      width: 600,
      height: 300,
      margin,
      renderer: "canvas",
      fit: "width",
      dataSet,
    });
    const canvas = host.querySelector("canvas.symbol-map-canvas") as HTMLCanvasElement;
    expect(canvas.style.left).toBe("60px");
    spy.mockReturnValue(fixedRect(300, 150));
    observers.forEach((o) => o.cb([], {} as ResizeObserver));
    expect(canvas.style.left).toBe("30px");
    expect(observers.length).toBe(1);
    chart.destroy();
    expect(observers.every((o) => o.disconnected)).toBe(true);
    host.remove();
  });

  it("toggling fit width -> none restores the layer canvas as a fresh fit none mount (canvas)", () => {
    stubCanvas2d();
    const observers = installFakeResizeObserver();
    const props = {
      width: 600,
      height: 300,
      margin,
      renderer: "canvas" as const,
      dataSet,
    };
    const layerOf = (h: HTMLElement) =>
      h.querySelector("canvas.symbol-map-canvas") as HTMLCanvasElement;
    const placement = (c: HTMLCanvasElement) => ({
      left: c.style.left,
      top: c.style.top,
      width: c.style.width,
      height: c.style.height,
    });

    // Reference: a fresh fit "none" mount (nothing observed, nothing scaled).
    const refHost = document.createElement("div");
    document.body.appendChild(refHost);
    const ref = mountSymbolMapChart(refHost, props);
    const expected = placement(layerOf(refHost));
    expect(expected).toEqual({ left: "60px", top: "40px", width: "520px", height: "240px" });
    expect(observers.length).toBe(0);

    vi.spyOn(svgProto, "getBoundingClientRect").mockReturnValue(fixedRect(300, 150));
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, { ...props, fit: "width" });
    const canvas = layerOf(host);
    expect(placement(canvas)).toEqual({
      left: "30px",
      top: "20px",
      width: "260px",
      height: "120px",
    });
    expect(observers.length).toBe(1);
    expect(observers[0].disconnected).toBe(false);

    chart.update({ ...props, fit: "none" });
    expect(layerOf(host)).toBe(canvas); // same layer, restored in place
    expect(placement(canvas)).toEqual(expected);
    expect(observers[0].disconnected).toBe(true);

    chart.destroy();
    ref.destroy();
    host.remove();
    refHost.remove();
  });

  it("fit none on canvas keeps today's pixel placement", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const chart = mountSymbolMapChart(host, {
      width: 600,
      height: 300,
      margin,
      renderer: "canvas",
      dataSet,
    });
    const canvas = host.querySelector("canvas.symbol-map-canvas") as HTMLCanvasElement;
    expect(canvas.style.left).toBe("60px");
    expect(canvas.style.top).toBe("40px");
    chart.destroy();
    host.remove();
  });
});
