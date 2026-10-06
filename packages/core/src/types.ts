// Public, framework-agnostic types for the engine.

export type XaxisDataType = "date_annual" | "date_monthly" | "number" | "band";
export type Shape = "circle" | "square" | "triangle";
/**
 * Rendering backend. "svg" (default) and "canvas" are supported by every chart.
 * "webgpu" is EXPERIMENTAL and currently opt-in for ScatterChart only; it is
 * capability-gated and falls back to "canvas" when WebGPU is unavailable.
 */
export type Renderer = "svg" | "canvas" | "webgpu";

export interface Margin {
  /** Top inner padding in px between the SVG edge and the plot area (also reserves room for the title) */
  top: number;
  /** Right inner padding in px between the SVG edge and the plot area */
  right: number;
  /** Bottom inner padding in px reserved for the x-axis */
  bottom: number;
  /** Left inner padding in px reserved for the y-axis labels */
  left: number;
}

export interface Filter {
  /** Keep only the top-N rows after sorting by `criteria` */
  limit: number;
  /** Restrict to rows matching this `date` value before sorting (omit/empty to use all rows) */
  date: number | string;
  /** Name of the numeric field to sort rows by before applying `limit` */
  criteria: string;
  /** Sort direction applied before `limit`: "desc" (largest first) or "asc" (smallest first) */
  sortingDir: "asc" | "desc";
}

/** "Play through years" playback config (charts whose rows carry a `date`).
 *  The chart snapshots one period at a time; the timeline steps across the
 *  distinct `date` values found in the data. */
export interface TimelinePeriodConfig {
  /** Milliseconds per period step while playing (default 800) */
  speedMs?: number;
  /** Wrap to the first period after the last instead of stopping (default false) */
  loop?: boolean;
  /** Start playing on mount (default false; the user presses play) */
  autoplay?: boolean;
  /** Render the built-in play button + period scrubber under the chart (default true) */
  showControl?: boolean;
  /** Tween values between periods instead of a hard cut (default true; ignored under prefers-reduced-motion) */
  interpolate?: boolean;
  /** Duration of the between-period tween in ms (default: speedMs) */
  tweenMs?: number;
  /** Easing for the between-period tween ("easeInOutCubic" default) */
  easing?: import("./animation/easing").EasingName | import("./animation/easing").EasingFn;
  /** Called after each step with the active period and its index */
  onStep?: (period: number | string, index: number) => void;
  /** Formats the current period for the built-in control's label */
  formatPeriod?: (period: number | string) => string;
  /** LineChart only: label riding the growing line's tip while the timeline
   * plays (same shape as progressiveDraw's tipLabel). Ignored by other charts. */
  tipLabel?: boolean | ProgressiveDrawTipLabelConfig;
}

export interface ShapeMapping {
  /** Color for the value1 marker when colorMode is "shape" */
  value1?: string;
  /** Color for the value2 marker when colorMode is "shape" */
  value2?: string;
  /** Color for the connecting gap bar when colorMode is "shape" */
  gap?: string;
}

// ---- GapChart ----

export interface GapDataItem {
  /** Row name; drives the y-axis label, the per-label color, and the data-label CSS hook */
  label: string;
  /** Optional stable identifier carried through to the context (e.g. an ISO/country code), not displayed */
  code?: string;
  /** First endpoint value plotted as the value1 marker on the row */
  value1: number;
  /** Second endpoint value plotted as the value2 marker on the row */
  value2: number;
  // difference is value1 - value2 by default; used for sorting when `filter` set.
  /** Optional precomputed gap magnitude; defaults to value1 - value2 and is the field sorted on when `filter` is set */
  difference?: number;
  /** Optional period tag used to select rows when `filter.date` is provided */
  date?: string;
}

export interface GapChartProps {
  /** Array of rows, one horizontal value1->value2 gap bar per item */
  dataSet: GapDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Whether marks are colored per row label ("label", default) or per role/shape via shapeColorsMapping ("shape") */
  colorMode?: "label" | "shape";
  /** When colorMode is "shape", the colors for the value1, value2, and gap parts */
  shapeColorsMapping?: ShapeMapping;
  /** Optional display labels for the value1/value2/gap roles (e.g. legend captions) */
  shapesLabelsMapping?: ShapeMapping;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Top-N / sort filter applied to the data before rendering */
  filter?: Filter;
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. The user's `filter` still applies within each period. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Marker shape for the value1 endpoint: "circle" (default), "square", or "triangle" */
  shapeValue1?: Shape;
  /** Marker shape for the value2 endpoint: "circle" (default), "square", or "triangle" */
  shapeValue2?: Shape;
  /** How x values are parsed and formatted: yearly dates, monthly dates, or plain numbers */
  xAxisDataType?: XaxisDataType;
  /** Fix the value-axis range as [min, max] instead of the derived zero-baseline domain
   * (e.g. zoom a life-expectancy story into its 35-90 band) */
  xAxisDomain?: [number, number];
  /** Make the row labels interactive: hovering or focusing a label draws a leader
   * line to its row's marks, highlights the row, and shows its tooltip; clicking
   * pins the tooltip. Labels become keyboard-focusable. Default false. */
  interactiveRowLabels?: boolean;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** When false, ignore `tickValues` for tick placement and GapChart's mark-scale
   * domain, letting the chart use its data-derived domain and generated ticks. */
  enableExplicitTickValues?: boolean;
  /** Width in px of the HTML y-axis label box, which ellipsizes longer labels (default 100) */
  tickHtmlWidth?: number;
  /** Corner radius in px for square markers (default 2) */
  squareRadius?: number;
  /** Draw a solid vertical line at x=0 on the value axis (diverging charts). Default false. */
  showZeroLineForXAxis?: boolean;
  /** Cap each row's thickness (px). When few rows would otherwise balloon the bandwidth
   * (a scaleBand stretched over the full plot height), the band range shrinks to yield
   * exactly this thickness and is centred in the plot (symmetric whitespace), so a 1-2
   * row chart reads tidily instead of a single row floating mid-plot. No-op for dense
   * charts whose natural bandwidth is already below the cap. Mirrors ComparableBarChart's
   * `maxBarHeight`. */
  maxBarHeight?: number;
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to "transparent" and the chart
   * does not emit onColorMappingGenerated. Mark colours then come from consumer
   * CSS via the data-label-safe color contract. */
  skipColorMappingDispatch?: boolean;
  /** Whether to render a legend */
  showLegend?: boolean;
  /** Horizontal alignment of the legend: "left", "center", or "right" */
  legendAlign?: "left" | "center" | "right";
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: GapDataItem) => string;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on the data; default = empty data. */
  isNodata?: boolean | ((dataSet: GapDataItem[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (item: GapDataItem | null) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

// ---- Renderer-agnostic semantic context (LLM / a11y / agent) ----

export interface GapSeriesContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  value1: number;
  value2: number;
  difference: number;
  gap: number;
}

/** Chart-agnostic semantic table for the a11y mirror + DOM-scraping/LLM tools.
 * Every chart's buildContext fills this so the mirror renders without knowing
 * the chart's series shape. */
export interface ChartA11yTable {
  headers: string[];
  rows: Array<Array<string | number>>;
}

/** Fields every chart context shares. The a11y mirror and any generic tooling
 * depend ONLY on this base; per-chart specifics live on the union members below.
 * `chartType` is `string` here but a literal on each member, so the union
 * narrows on it (see TS discriminated-union rules). */
/**
 * Flat legend row carried on every ChartContext as `legendData`. This is the
 * consumer colour-contract payload (label + sanitized data-label-safe + order +
 * disabled), distinct from the richer per-series `series`/`legend` shapes. A
 * consumer that drives its own colour authority off `onChartDataProcessed`
 * (e.g. thd MonitorV2) reads `legendData[].{label,dataLabelSafe,color,disabled}`
 * to emit per-label CSS - so `dataLabelSafe` MUST equal sanitizeForClassName(label).
 */
export interface LegendItem {
  label: string;
  /** Resolved colour; a consumer colour authority may overwrite this. */
  color: string;
  /** Appearance order (legend slot). */
  order: number;
  /** True when the label is currently hidden/disabled by the consumer. */
  disabled?: boolean;
  /** sanitizeForClassName(label) - the CSS hook the canvas probe matches. */
  dataLabelSafe?: string;
  /** Pale companion colour for split (pale/solid) encodings - the OPAQUE
   * equivalent of the white-veiled remainder, so a legend can pair each label's
   * pale and solid swatch exactly as rendered. */
  paleColor?: string;
}

export interface BaseChartContext {
  chartType: string;
  /** Optional chart title rendered above the plot */
  title?: string;
  /** The EFFECTIVE renderer that painted ("webgpu" only on ScatterChart, and only when available; otherwise downgraded). getContext() is identical regardless. */
  renderer: Renderer;
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping: Record<string, string>;
  /**
   * Flat per-label legend rows for the consumer colour contract. Optional while
   * charts are migrated to populate it; consumers should treat absence as [].
   */
  legendData?: LegendItem[];
  /** Deterministic, rule-based natural-language summary. No model required;
   * doubles as accessibility alt text. */
  summary: string;
  a11yTable: ChartA11yTable;
  /**
   * Codes of the series/rows actually drawn, in rendered order (post
   * disabledItems filter, post Top/Bottom `filter` sort+slice). The uniform
   * "what's on screen right now" contract for consumers that narrow a
   * selection UI to a ranked chart (e.g. thd MonitorV2's Top/Bottom chip
   * sync). Items without a stable code are omitted, so a dataset mixing coded
   * and codeless series yields a partial list; absent when the chart type has
   * no per-item code concept.
   */
  renderedRankedIds?: string[];
}

export interface GapChartContext extends BaseChartContext {
  chartType: "gap-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] };
  yAxis: { labels: string[] };
  series: GapSeriesContext[];
  stats: {
    count: number;
    maxGap: { label: string; value: number } | null;
    minGap: { label: string; value: number } | null;
    meanGap: number;
    totalValue1: number;
    totalValue2: number;
  };
  /** Legacy-parity (useGapChartMetadata): the rendered rows keyed by label
   * ({ [label]: [item] }). thd's TradeSimulationSnapshot reads this off
   * onChartDataProcessed(ctx) to compute its x-axis tick values. */
  renderedData: Record<string, GapDataItem[]>;
}

// ---- LineChart ----

export type CurveType = "curveBumpX" | "curveLinear" | "curveMonotoneX";

export interface DataPoint {
  /** Numeric value, year, or date string - parsed per xAxisDataType. */
  date: number | string;
  /** Y value of the point */
  value: number;
  /** Optional per-point label */
  label?: string;
  /** The segment INTO this point is solid (true) or dashed/uncertain (false). */
  certainty: boolean;
  /**
   * Explicit provenance: `true` = forecast/projection, `false` = observed/actual.
   * Optional; when omitted it derives from `certainty === false`. Prefer this over
   * `certainty` to mark forecasts, since `certainty` is also flipped by detectGaps.
   */
  predicted?: boolean;
  /** Optional stable identifier carried into the context, not displayed */
  code?: string;
}

export interface LineDataItem {
  /** Series name; drives the legend, the per-series color, and the data-label CSS hook */
  label: string;
  /** Optional explicit line color overriding the generated palette color for this series */
  color?: string;
  /** Optional data-point marker shape for this series: "circle", "square", or "triangle" */
  shape?: Shape;
  /** Optional per-series interpolation overriding the chart-level `curve` */
  curve?: CurveType;
  /** Ordered array of points making up this line */
  series: DataPoint[];
}

/** Guide line drawn for single-point series (a lone point has no line to read). */
export interface SinglePointLineConfig {
  /** Stroke color of the horizontal guide line drawn for single-point series */
  stroke?: string;
  /** Stroke width in px of the single-point guide line */
  strokeWidth?: number;
  /** SVG dash pattern for the single-point guide line (e.g. "4,4") */
  strokeDasharray?: string;
}

/** Gradient fill under each line (LineChart `areaFill`). */
export interface LineAreaFillConfig {
  /** Fill opacity at the TOP of the plot (default 0.5). The gradient spans the
   * plot box, not each series' own extent, so series of different heights fade
   * at the same rate and read as one family. */
  topOpacity?: number;
  /** Fill opacity at the baseline (default 0 = fades out completely). */
  bottomOpacity?: number;
  /** Value the area is filled down to (default 0). A baseline outside the
   * y-domain (or 0 on a log axis) fills to the nearest plot edge. */
  baseline?: number;
}

/** Value label on each series' latest point (LineChart `lastPointLabel`). */
export interface LineLastPointLabelConfig {
  /** Label text for the latest point; return "" to skip a series. Default: the
   * value through the locale number formatter (NOT yAxisFormat, which usually
   * abbreviates). */
  formatter?: (d: DataPoint, item: LineDataItem) => string;
  /** Text colour (default the --michi-vz-ink CSS var). Series colours are not
   * used by default: a label in the line colour over its own fill is hard to read. */
  color?: string;
  /** Font size in px (default 12). */
  fontSize?: number;
}

/** Drag-to-zoom on the x-axis (LineChart `zoom`). */
export interface LineZoomConfig {
  /** Zoomable axis; only "x" is supported for now (default "x"). */
  axis?: "x";
  /** Smallest selectable x-span in axis units (epoch ms on date axes); a drag
   *  narrower than this is ignored instead of zooming (default 0). */
  minRange?: number;
  /** Show the built-in "Reset zoom" button while zoomed (default true). */
  resetButton?: boolean;
  /** Label for the built-in reset button (default "Reset zoom"). */
  resetLabel?: string;
}

/** Vertical hover crosshair (mouse line) styling and behavior. */
export interface MouseLineConfig {
  /** Stroke color (default #a9a9a9 via --michi-vz-crosshair) */
  stroke?: string;
  /** Stroke width in px (default 1) */
  strokeWidth?: number;
  /** SVG dash pattern, e.g. "4,2" (default solid) */
  strokeDasharray?: string;
  /** Snap the line to the nearest data point x (default true); false tracks the raw cursor */
  snap?: boolean;
}

/** Tip label following each line's end while progressiveDraw reveals the chart. */
export interface ProgressiveDrawTipLabelConfig {
  /** What the tip label shows: the series name, the current value, or "both" (default) */
  content?: "name" | "value" | "both";
  /** Custom tip label text; receives the value and series label at the reveal position */
  format?: (value: number, label: string) => string;
}

/** Reveal animation drawing each line left to right (LineChart `progressiveDraw`). */
export interface ProgressiveDrawConfig {
  /** Total draw duration across the full x-range, in ms (default 1200) */
  durationMs?: number;
  /** Easing name ("linear", "easeOutQuad", "easeInOutCubic" - the default) or a custom (t) => t function */
  easing?: import("./animation/easing").EasingName | import("./animation/easing").EasingFn;
  /** Show a label following each line's tip while drawing: true or a config object (default off) */
  tipLabel?: boolean | ProgressiveDrawTipLabelConfig;
  /** Start the reveal automatically on mount (default true); false renders fully drawn until replay() */
  autoplay?: boolean;
  /** Re-run the reveal on every data/prop update, not just on mount (default false) */
  replayOnUpdate?: boolean;
}

export interface LineChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of line series, each with its own points */
  dataSet: LineDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Fix the y-axis range as [min, max] instead of deriving it from the data.
   * Either bound may be null to keep just that bound data-derived — e.g.
   * [0, null] pins the baseline at 0 while the maximum keeps following the
   * visible (post legend-toggle, post top-N) series. */
  yAxisDomain?: [number | null, number | null];
  /** Y-axis scale: "linear" (default) or a base-10 "log" scale. In "log" mode, a
   * non-positive value (<= 0) can't be plotted, so those points are dropped as missing
   * (reported via `onDataWarning`); a dataSet with no positive values at all renders
   * the no-data state instead. */
  yAxisScale?: "linear" | "log";
  /** How x values are parsed and formatted: yearly dates, monthly dates, or plain numbers */
  xAxisDataType?: XaxisDataType;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Approximate number of x-axis ticks to generate */
  ticks?: number;
  /** Number of y-axis ticks (default 10, matching the legacy denser value axis). */
  yTicks?: number;
  /** Draw horizontal dashed grid lines at each y tick (default true). */
  showGridLines?: boolean;
  /** Draw vertical dashed grid lines at each x tick (default false - the legacy chart drew none). */
  showVerticalGridLines?: boolean;
  /** Emphasise the y=0 grid line with a darker solid stroke (default true). */
  highlightZeroLine?: boolean;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** Draw a tick for EVERY period across the axis range (every month/year), not just the
   * periods present in the data. Periods with no value render faded and show
   * `noDataTickTooltip` on hover. Opt-in; default false. */
  fillPeriodTicks?: boolean;
  /** Tooltip content (plain text or sanitized HTML) for a faded no-data tick; receives the
   * tick's epoch-ms value. Used only with `fillPeriodTicks`. Default: a localized "Data not available". */
  noDataTickTooltip?: (date: number) => string;
  /** Colour for faded no-data tick labels; sets the `--michi-vz-tick-nodata` CSS var on the host.
   * Used only with `fillPeriodTicks`. */
  noDataTickColor?: string;
  /** Default interpolation for every series (per-series `curve` wins). */
  curve?: CurveType;
  /** Auto-derive `certainty` from missing periods (dashes the gap segment). */
  detectGaps?: boolean;
  /** Expected cadence in axis units; REQUIRED for xAxisDataType "number". */
  expectedStep?: number;
  /** Whether to draw a marker at each data point (default false) */
  showDataPoints?: boolean;
  /** Solid vertical crosshair line snapped to the nearest data point x on hover; pass a config object to style it (default true) */
  enableMouseLine?: boolean | MouseLineConfig;
  /** Opt-in x-axis drag-to-zoom: drag a horizontal range inside the plot to zoom
   * into it (a selection rectangle previews the range). Marks clip to the plot
   * box; axis ticks, crosshair snapping, and tooltips all follow the zoomed
   * domain. The y-domain stays FULL (derived from all data, not the visible
   * slice). While zoomed, a built-in "Reset zoom" button restores the full
   * domain; `resetZoom()` / `setZoomDomain()` on the instance drive it
   * programmatically. Off by default. */
  zoom?: boolean | LineZoomConfig;
  /** Called when the zoom domain changes: the zoomed [min, max] in axis units
   * (epoch ms on date axes), or null when reset to the full domain. */
  onZoomChange?: (domain: [number, number] | null) => void;
  /** true / config draws a horizontal guide line for single-point series. */
  singlePointLine?: boolean | SinglePointLineConfig;
  /** Fill the area under each line with a vertical gradient in the series'
   * colour (true, or a config for the opacities/baseline). The fill spans the
   * whole series, gaps included, and never takes the pointer. Drawn in svg and
   * canvas; a "webgpu" request renders as canvas while it is on. Off by default. */
  areaFill?: boolean | LineAreaFillConfig;
  /** Label each series' latest visible point with its value (true, or a config
   * with a formatter/colour/font size). Centred above the point and kept
   * inside the chart width. Disabled series get none; dimmed series dim it.
   * Rendered as SVG text in every renderer mode, so PNG/SVG export includes it. Off by default. */
  lastPointLabel?: boolean | LineLastPointLabelConfig;
  /** Font family for axis/title/tooltip text (SVG + canvas). Sets the --michi-vz-font-family CSS var so both renderers resolve it. */
  fontFamily?: string;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Top-N / sort filter applied to the data before rendering */
  filter?: Filter;
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Animate each line drawing itself left to right on mount (progressive reveal).
   * `true` uses defaults; pass a config to tune duration, easing, tip labels, and autoplay.
   * Off by default, so existing charts are unchanged. Respects prefers-reduced-motion:
   * the chart then renders fully drawn instantly. Ignored by the webgpu renderer. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on dataSet; default = empty/all-empty-series. */
  isNodata?: boolean | ((dataSet: LineDataItem[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: DataPoint, series: DataPoint[], dataSet: LineDataItem[]) => string;
  /** When true, hovering anywhere in the plot shows ONE tooltip listing every series'
   *  value at the nearest x (year) - the "shared"/crosshair tooltip - instead of the
   *  single nearest series. Pairs with the crosshair (enableMouseLine, on by default). */
  sharedTooltip?: boolean;
  /** Custom HTML for the shared tooltip. `entries` is one row per series that has a
   *  point at the hovered x, in dataSet order, each with its resolved colour. */
  sharedTooltipFormatter?: (input: {
    x: number | string;
    xLabel: string;
    entries: Array<{ label: string; value: number; color: string; d: DataPoint }>;
  }) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
  /** Pre-serialised SVG markup injected as direct <svg> children (axis-title text,
   * reference lines). The React wrapper fills this from `children`; mirrors the
   * legacy <LineChart>'s `{children}` slot. */
  svgChildren?: string;
}

export interface LineSeriesContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  pointCount: number;
  first: { x: number | string; y: number } | null;
  last: { x: number | string; y: number } | null;
  min: number;
  max: number;
  mean: number;
  /** last.y - first.y. */
  change: number;
  /** percent change vs first value, or null when first is 0/absent. */
  changePct: number | null;
  trend: "up" | "down" | "flat";
  /** count of uncertain (dashed / gap) segments. */
  gaps: number;
  /** count of observed/actual points (provenance: predicted falsy). */
  actualCount: number;
  /** count of forecast/predicted points. */
  predictedCount: number;
  /** x of the first predicted point (forecast boundary), or null when none. */
  forecastStart: number | string | null;
}

export interface LineChartContext extends BaseChartContext {
  chartType: "line-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] };
  yAxis: { domain: [number, number] };
  series: LineSeriesContext[];
  stats: {
    seriesCount: number;
    pointCount: number;
    largestMover: { label: string; change: number } | null;
    valueRange: [number, number];
  };
  /** Legacy-parity (useLineChartMetadataExpose): labels currently rendered - not
   * disabled AND carrying ≥1 point. Consumers read it off onChartDataProcessed. */
  visibleItems: string[];
}

// ---- AreaChart (stacked) ----

/** One row: an x (`date`) plus one numeric value per stacked key. */
export interface AreaDataRow {
  /** X position of the row: a number, year, or date string parsed per xAxisDataType */
  date: number | string;
  /**
   * Marks this whole row (date) as a forecast/projection rather than observed data.
   * Row-level because a stacked area shares one x across every key. Surfaces in the
   * context as `stats.predictedRows` / `stats.forecastStart`.
   */
  predicted?: boolean;
  [key: string]: number | string | boolean | undefined;
}

export interface AreaChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of rows, each carrying an x (`date`) plus one numeric value per stacked key */
  series: AreaDataRow[];
  /** Category keys to stack (bottom-to-top); disabledItems removes from the stack. */
  keys: string[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** How x values are parsed and formatted: yearly dates, monthly dates, or plain numbers */
  xAxisDataType?: XaxisDataType;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Fix the y-axis range as [min, max] instead of deriving it from the data */
  yAxisDomain?: [number, number];
  /** Fix the y-axis to [0,100] regardless of data (display only; data not normalized). */
  forcePercentageScale?: boolean;
  /** Stacking normalization, named after d3-shape's own `stackOffsetExpand`. `"none"`
   * (default) stacks absolute values, unchanged. `"expand"` NORMALIZES each x-slice so
   * its band heights sum to 1 (a true 100%-stacked chart, unlike the display-only
   * `forcePercentageScale`): the y domain becomes [0,1] and y-axis ticks render as
   * percentages unless an explicit `yAxisFormat` is given. A slice whose keys are all
   * zero/null renders as an empty (zero-height) band rather than `NaN`. */
  stackOffset?: "none" | "expand";
  /** `false` draws the areas OVERLAPPING instead of stacked, for series that do not add up
   * (shares, rates, indices) where a stacked total means nothing. Default `true` (stacked,
   * unchanged). Each active key's area then runs from zero to its own value as a
   * translucent fill (fill-opacity 0.2) with a 1.5px line in the series colour along its
   * top edge. The y domain becomes the largest single value (niced, no floor at 100; an
   * explicit `yAxisDomain` / `forcePercentageScale` still wins); larger areas draw first so
   * smaller ones stay visible (legend order and colours unchanged); hover picks the key
   * whose top edge is nearest the cursor. `stackOffset: "expand"` is ignored with it (an
   * `ignored-option` data warning). */
  stacked?: boolean;
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** Draw a tick for EVERY period across the axis range (every month/year), not just the
   * periods present in the data. Periods with no value render faded and show
   * `noDataTickTooltip` on hover. Opt-in; default false. */
  fillPeriodTicks?: boolean;
  /** Tooltip content (plain text or sanitized HTML) for a faded no-data tick; receives the
   * tick's epoch-ms value. Used only with `fillPeriodTicks`. Default: a localized "Data not available". */
  noDataTickTooltip?: (date: number) => string;
  /** Colour for faded no-data tick labels; sets the `--michi-vz-tick-nodata` CSS var on the host.
   * Used only with `fillPeriodTicks`. */
  noDataTickColor?: string;
  /** Line interpolation: curveLinear, curveMonotoneX, or curveBumpX */
  curve?: CurveType;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (row: AreaDataRow, series: AreaDataRow[], key: string) => string;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on the data; default = empty data. */
  isNodata?: boolean | ((dataSet: AreaDataRow[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface AreaSeriesContext {
  key: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** sum of this key across all rows. */
  total: number;
  min: number;
  max: number;
  mean: number;
}

export interface AreaChartContext extends BaseChartContext {
  chartType: "area-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] };
  yAxis: { domain: [number, number] };
  keys: string[];
  series: AreaSeriesContext[];
  stats: {
    keyCount: number;
    rowCount: number;
    grandTotal: number;
    largestKey: { key: string; total: number } | null;
    /** count of observed/actual rows (dates). */
    actualRows: number;
    /** count of forecast/predicted rows (dates). */
    predictedRows: number;
    /** date of the first predicted row (forecast boundary), or null when none. */
    forecastStart: number | string | null;
  };
}

// ---- ScatterPlotChart ----

export interface ScatterDataPoint {
  /** X coordinate of the point */
  x: number;
  /** Y coordinate of the point */
  y: number;
  /** Point name; drives the per-point color and the data-label CSS hook */
  label: string;
  /** Optional explicit color overriding the generated palette color for this point */
  color?: string;
  /** Size value (drives the radius via the size scale). Omit for a fixed radius. */
  d?: number;
  /** Optional marker shape: "circle", "square", or "triangle" */
  shape?: Shape;
  /** Optional stable identifier carried into the context, not displayed */
  code?: string;
  /** Optional period tag used to select points when `filter.date` is provided */
  date?: string;
  /** Optional secondary label surfaced only by a consumer tooltipFormatter; no engine semantics. */
  label2?: string;
}

/**
 * Config for `ScatterChartProps["pointLabels"]`. See that prop's JSDoc for the
 * full placement contract + the legacy-parity caveat.
 */
export interface ScatterPointLabelsConfig {
  /** Formats the visible label text for a point; default: the point's `label`.
   * Return "" (or any falsy value) to suppress a specific point's label. */
  formatter?: (d: ScatterDataPoint) => string;
}

export interface ScatterChartProps {
  /** Array of points to plot in the cloud */
  dataSet: ScatterDataPoint[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** number / date / band (categorical) for x. y is always linear. */
  xAxisDataType?: XaxisDataType;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Fix the x-axis range ([min,max]); for band x, the ordered category labels (string[]). */
  xAxisDomain?: [number, number] | string[];
  /** Fix the y-axis range as [min, max] instead of deriving it from the data */
  yAxisDomain?: [number, number];
  /** [minRadius, maxRadius] px for the size scale (default [4, 20]). */
  sizeRange?: [number, number];
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Top-N / sort filter applied to the data before rendering */
  filter?: Filter;
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. The user's `filter` still applies within each period. */
  timeline?: boolean | TimelinePeriodConfig;
  /**
   * Render as inline SVG (default), to a canvas (faster for large datasets), or
   * to WebGPU ("webgpu", EXPERIMENTAL - opt-in, capability-gated, falls back to
   * canvas when WebGPU is unavailable). getContext() is identical either way.
   */
  renderer?: Renderer;
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: ScatterDataPoint) => string;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on the data; default = empty data. */
  isNodata?: boolean | ((dataSet: ScatterDataPoint[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
  /** Show a crosshair overlay tracking the hovered point. Default false. */
  showCrosshair?: boolean;
  /** Render axis-badge value readouts at the crosshair intersection. Default false. */
  crosshairLabels?: boolean;
  /** "dashed" → both hover+pinned dashed; "solid" → both solid; undefined → hover dashed. */
  crosshairLineStyle?: "solid" | "dashed";
  /** "full" → both crosshair lines span the whole plot; "half" → an L-shaped arm from the bubble to the two axes. Default "full". */
  crosshairSpan?: "full" | "half";
  /** "auto" → collision-flip badges; "fixed" → anchor to bottom-left. Default "auto". */
  crosshairLabelPlacement?: "auto" | "fixed";
  /** Bubble-size reference legend (half-arc trio + domain labels). Array title = explicit lines, stacked upward. */
  dScaleLegend?: { title?: string | string[]; valueFormatter?: (d: number) => string };
  /** Override the y-axis tick count (scale.ticks(n)); falls back to `ticks`. */
  yTicksQty?: number;
  /** Grid lines per axis: boolean → both; { x?, y? } → per-axis (each defaults true). Default both on. */
  showGrid?: boolean | { x?: boolean; y?: boolean };
  /** Pass false to suppress the sticky-tooltip pin icon. Default: shown (no-op until an icon exists). */
  pinIcon?: boolean;
  /**
   * Per-point text label (the point's `label` by default). Omitted, or
   * `false`, is a byte-for-byte no-op - zero `.mv-point-label` DOM, default off.
   *
   * Placement is a SIMPLIFIED right-of-point + overlap-hide strategy: each
   * label anchors just to the right of its point (at the current z/draw-order
   * position - see `drawOrder`), and a label is skipped entirely if its
   * estimated bounding box would overlap an already-placed label's box (points
   * processed in that same draw order, so the result never depends on
   * unordered iteration). This intentionally diverges from the legacy
   * sdg-trade Scatterplot (`components/Charts/Scatterplot/Chart.js`), which
   * used d3-voronoi to pick a non-colliding label DIRECTION (right/left/top/
   * bottom, from the point toward its voronoi cell's centroid) and hid a label
   * only when its voronoi cell's polygon area was <= 10000px². No d3-voronoi
   * dependency was added for this port (none allowed) - the parity bar accepts
   * a cosmetically different placement; the requirement is that labels exist
   * and don't visually collide.
   *
   * Painted on the SVG scaffold layer unconditionally (same treatment as the
   * title/axes and ComparableBar's `deltaIndicator`), so labels look identical
   * whichever `renderer` painted the points themselves.
   */
  pointLabels?: boolean | ScatterPointLabelsConfig;
  /**
   * Draw-order for overlapping bubbles. Two values, no "off" state - the
   * chart always draws bubbles in SOME order, so the default just names the
   * pre-existing one instead of pretending there's no ordering at all.
   *
   * - `"sizeDescending"` (default, omitted resolves here): today's existing,
   *   zero-diff behaviour. `buildScatterRenderModel` has, since before this
   *   prop existed, unconditionally sorted points largest-first whenever
   *   radii vary, so smaller bubbles paint over larger ones (readability:
   *   small bubbles don't get hidden behind big ones).
   * - `"sizeAscending"`: a genuine opt-in that flips the comparator so the
   *   LARGEST bubble draws LAST / on top instead. This reproduces the actual
   *   legacy sdg-trade z-order, confirmed by reading
   *   `sdg-trade/.../Scatterplot/Scatterplot.js` (`data.sort((a,b) =>
   *   a[rValueKey]-b[rValueKey])` - ascending by raw size) and
   *   `.../Scatterplot/Chart.js` (draws circles via `data.map` in that array
   *   order; later SVG siblings paint over earlier ones) - net effect: the
   *   LARGEST bubble is drawn last and ends up on top there, the opposite of
   *   this chart's own default. Use `"sizeAscending"` for true legacy parity.
   */
  drawOrder?: "sizeDescending" | "sizeAscending";
  /** Pre-serialised SVG markup injected as direct <svg> children (the React wrapper fills this from `children`). */
  svgChildren?: string;
}

/** Per-label summary on the scatter context (mirrors LineSeriesContext's label/code/last
 * trio) so consumers can rank legends by "value at the newest period" without the raw
 * points. Built from the PRE-disable dataSet, so a disabled label keeps its value. */
export interface ScatterSeriesContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** The label's newest point (max x, last occurrence on ties), or null with no points. */
  last: { x: number; y: number } | null;
}

export interface ScatterChartContext extends BaseChartContext {
  chartType: "scatter-plot-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] | string[] };
  yAxis: { domain: [number, number] };
  pointCount: number;
  series?: ScatterSeriesContext[];
  stats: {
    xMean: number;
    yMean: number;
    /** Pearson correlation of x,y across points, or null when undefined. */
    correlation: number | null;
  };
}

// ---- VerticalStackBarChart ----

export interface VerticalStackBarDataPoint {
  /** The band category for this row (the x-axis tick); may be null. Accepts a
   * number too - thd consumers pass `date: +year`; the engine String()-coerces it. */
  date: string | number | null;
  /** Numeric segment values keyed by name (string|number); "code" is reserved
   * and excluded from stack keys. */
  [key: string]: string | number | null | undefined;
}

export interface VerticalStackBarDataSet {
  /** Identifier for this group/series; surfaces in the rect provenance and tooltip */
  seriesKey: string;
  /** Short label for the group, shown alongside the key in the default tooltip */
  seriesKeyAbbreviation: string;
  /** The group's rows, one per date, each holding the numeric segment values to stack */
  series: VerticalStackBarDataPoint[];
  /** Optional human-readable name for the group */
  label?: string;
}

/** One stacked segment rect (geometry + provenance). */
export interface StackRectData {
  key: string;
  /** Chart height in pixels */
  height: number;
  /** Chart width in pixels */
  width: number;
  y: number;
  x: number;
  data: VerticalStackBarDataPoint;
  fill: string;
  seriesKey: string;
  seriesKeyAbbreviation: string;
  value: number | null;
  date: string | number | null;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** true only for missing-data marker stubs (the hasOwnProperty guard path). */
  isMissing?: boolean;
}

/** Argument passed to VerticalStackBar `tooltipFormatter` - the legacy contract
 * (consumers read `data.item[data.key]` and `data.series`). NOT the flat rect. */
export interface StackTooltipData {
  /** The full data row under the cursor. */
  item: VerticalStackBarDataPoint;
  /** The hovered stack segment key (e.g. "Land"). */
  key: string;
  /** The DataSet group this rect belongs to. */
  seriesKey: string;
  /** The hovered segment's rows across dates (same seriesKey), as {label,value,date,code}. */
  series: Array<{
    label: string;
    value: number | null;
    date: string | number | null;
    code?: string;
  }>;
  /** true for a missing-data marker stub. */
  isMissing?: boolean;
}

export interface StackLegendItem {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  order: number;
  disabled?: boolean;
  dataLabelSafe?: string;
}

export interface VerticalStackBarChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of grouped series; each entry contributes its own bar slot per date and stacks its segment keys vertically */
  dataSet: VerticalStackBarDataSet[];
  /** Explicit stack order; present keys first (in this order), natural keys appended. */
  keys?: string[];
  /** Where keys[0] sits in the stack: "topToBottom" (default) puts keys[0] at the top, "bottomToTop" anchors keys[0] at the bottom */
  keysOrder?: "topToBottom" | "bottomToTop";
  /** Bar orientation. "vertical" (default): columns over a band x-axis - the classic
   * chart, unchanged. "horizontal": rows over a band y-axis with values growing
   * rightward; long category labels render via the shared HTML y-band labels
   * (ellipsized, hoverable). In horizontal mode `keysOrder: "topToBottom"` puts
   * keys[0] nearest the axis (leftmost segment); series-abbreviation labels,
   * `xAxisMode`, and `timeline` apply to the vertical layout only. The category
   * axis keeps the `xAxis*` props and the value axis the `yAxis*` props in BOTH
   * orientations (the "inverted axes" convention), so flipping layout is one prop. */
  layout?: "vertical" | "horizontal";
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Min gap (px) a horizontal x-axis label needs before it tilts -45°. Raise it to give
   * crowded date labels more breathing room (they rotate sooner instead of sitting flush).
   * Default 8 (legacy parity). */
  xAxisLabelPadding?: number;
  /** "auto" (default) tilts crowded date labels -45°; "horizontal" keeps them flat
   * (thinning instead), so no rotated-label bottom margin is reserved. */
  xAxisMode?: "auto" | "horizontal";
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Explicit ordered list of date band categories; overrides the auto-collected, sorted set of dates from the data */
  xAxisDomain?: string[];
  /** Fix the y-axis range as [min, max] instead of deriving it from the data */
  yAxisDomain?: [number, number];
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Minimum width in px for each bar slot, floored when bands get narrow (default 5) */
  minBarWidth?: number;
  /** Minimum height in px for a non-zero segment so thin values stay visible (default 15) */
  minBarHeight?: number;
  /** Height in px drawn for an explicit zero-value segment (default 0, i.e. nothing) */
  minBarHeightZero?: number;
  /** Opt-in thin stub on the zero line for explicitly-missing (null/NaN) owned keys. */
  missingDataMarker?: { height: number };
  /** Keep only the top-N dates ranked by grand total across all series and keys: limit caps the count, sortingDir picks highest (desc) or lowest (asc), optional date is the reference date; chronological order is preserved in output */
  filter?: { limit: number; sortingDir: "asc" | "desc"; date?: string };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Show the loading overlay and skip the no-data check. */
  isLoading?: boolean;
  /** No-data override: boolean or predicate; default = empty / all-empty-series. */
  isNodata?: boolean | ((dataSet: VerticalStackBarDataSet[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay. */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node. */
  suppressDefaultOverlay?: boolean;
  /** Font family for axis/label text (SVG + canvas) via --michi-vz-font-family. */
  fontFamily?: string;
  /** Number of y-axis ticks (default 10). */
  yTicks?: number;
  /** Draw horizontal dashed y grid lines (default true). */
  showGridLines?: boolean;
  /** Emphasise the y=0 line with a solid stroke (default true). */
  highlightZeroLine?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: StackTooltipData) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the computed legend items (label, color, order, disabled, dataLabelSafe) whenever the legend changes */
  onLegendDataChange?: (legendData: StackLegendItem[]) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface StackSeriesContext {
  key: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** Stable id for this key (from the DataSet rows' `code`), when provided */
  code?: string;
  total: number;
  byDate: Array<{ date: string; value: number | null; isMissing: boolean }>;
}

export interface VerticalStackBarChartContext extends BaseChartContext {
  chartType: "vertical-stack-bar-chart";
  xAxis: { type: "band"; domain: string[] };
  yAxis: { domain: [number, number] };
  keys: string[];
  visibleItems: string[];
  series: StackSeriesContext[];
  legend: StackLegendItem[];
  stats: {
    seriesCount: number;
    dateCount: number;
    grandTotal: number;
    perDateTotals: Array<{ date: string; total: number }>;
    largestSegment: { key: string; date: string; value: number } | null;
  };
}

// ---- ComparableHorizontalBarChart ----

export interface ComparableBarDataPoint {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Row label, shown on the y-axis and used as the color key */
  label: string;
  /** Optional per-row bar color; overrides the generated color mapping for this label */
  color?: string;
  /** The baseline/reference value, drawn as the rear sub-bar */
  valueBased: number;
  /** The comparison value, drawn as the front sub-bar */
  valueCompared: number;
  /** Optional stable id for this row (e.g. a country/sector code), surfaced on
   * the context (`series[i].code`, `renderedRankedIds`) for consumers that map
   * rendered rows back to their domain entities. Not used for drawing. */
  code?: string | number;
}

/**
 * Shared, reusable row-level change indicator: an arrow glyph + formatted
 * difference label showing how `valueCompared` differs from `valueBased`
 * (`diff = valueCompared - valueBased`; `valueCompared` is treated as the
 * "current"/latest value, `valueBased` as the reference it moved from - this
 * matches `ComparableBarSeriesContext.difference`, already computed the same
 * way for the a11y table/summary).
 *
 * This is the REFERENCE implementation (first landed on
 * ComparableHorizontalBarChart); the upcoming ComparableVerticalBarChart
 * mirrors this exact contract for consumer parity with the legacy sdg-trade
 * `BarchartVertical` red/green change arrow.
 *
 * Ported decision logic from legacy sdg-trade `BarchartVertical/Chart.js`
 * (`diffStatus`/`diffColorLabel`): sign of `diff` picks the arrow direction and
 * good/bad color via two independent boolean twiddles. One deliberate
 * divergence from the legacy chart: the legacy `positiveChangeGood` flag maps
 * a positive diff to RED (and negative to GREEN) - inverted from what the name
 * suggests, consistently across `Chart.js` and `Legend.js`. This config's
 * `positiveIsGood` uses the semantically correct (non-inverted) mapping
 * instead, since it is a brand-new, sanely-named contract, not a byte-for-byte
 * port of that quirk. The arrow-direction twiddle (`positiveIsUp`) mirrors the
 * legacy `positiveChangeUpward` exactly.
 *
 * Colors are fixed defaults (not independently configurable - YAGNI), read
 * from the legacy sdg-trade `constants/style.js`: good = `colors.GREEN`
 * (`teal['500']` = #009688), bad = `colors.RED` (`pink['500']` = #e91e63). A
 * zero diff always renders neutral gray (legacy `colors.BLACK_300` = #B2B2B2)
 * with a flat/straight glyph, regardless of `positiveIsGood`/`positiveIsUp`.
 *
 * Presentational-only: this does NOT feed the renderer-agnostic ChartContext
 * (`series[].difference` already exists there independently) - a11y/context
 * reflection of the indicator itself is deliberately deferred to
 * ComparableVerticalBarChart, which owns the real consumer use case.
 *
 * Absent prop, or `show: false`, is a byte-for-byte no-op: zero geometry is
 * computed and zero `.mv-delta` DOM nodes are ever created.
 */
export interface DeltaIndicatorConfig {
  /** Master switch; false (or the prop being omitted) is a provable no-op. */
  show: boolean;
  /**
   * Positive diff renders "good" (green); default true. NOTE: legacy
   * sdg-trade `positiveChangeGood` had the INVERSE visual effect (its `true`
   * painted a positive diff red) - to replicate a legacy chart's output,
   * pass the logical NEGATION of its `positiveChangeGood` value here.
   */
  positiveIsGood?: boolean;
  /** Positive diff's arrow points up (else down); default true. */
  positiveIsUp?: boolean;
  /**
   * Formats the label. Called with the SIGNED diff (`valueCompared -
   * valueBased`, no automatic +/- prefix) and the row's datum - full control.
   * Default: a `+`/`-`-prefixed absolute value via `xAxisFormat` when set,
   * else a locale (`Intl.NumberFormat`) number formatter.
   */
  formatter?: (diff: number, d: ComparableBarDataPoint) => string;
}

export interface ComparableBarChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of horizontal-bar rows; each renders two overlaid sub-bars (valueBased behind, valueCompared in front) for one label */
  dataSet: ComparableBarDataPoint[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Fix the x-axis range instead of deriving it from the data */
  xAxisDomain?: [number, number];
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Width in px reserved for each y-axis (label) tick's HTML (default 100) */
  tickHtmlWidth?: number;
  /** Optional label -> colour map for the value-based sub-bar ONLY (falls back to the row
   * colour). Pair an opaque light tint here with valueBasedOpacity 1 to make before vs
   * after unmistakable in both themes (legacy michi-vz parity). */
  colorsBasedMapping?: Record<string, string>;
  /** Make the row labels interactive: hovering or focusing a label draws a leader
   * line to its row's marks, highlights the row, and shows its tooltip; clicking
   * pins the tooltip. Labels become keyboard-focusable. Default false. */
  interactiveRowLabels?: boolean;
  /** Fill opacity of the two sub-bars (historical look: 0.45 / 0.9). */
  valueBasedOpacity?: number;
  /** Fill opacity of the front valueCompared sub-bar (default 0.9) */
  valueComparedOpacity?: number;
  /** Legacy alias for xAxisDomain (consumers pass [min,max]); wins over xAxisDomain when length===2 */
  xAxisPredefinedDomain?: number[];
  /** Per-label image source (data-URI, e.g. createHatchPattern) used to FILL the value-based
   * sub-bar - the canvas tiles it via ctx.createPattern, an SVG renderer via <pattern>/<image> */
  patternsMapping?: Record<string, string>;
  /** Draw a solid vertical line at x=0 on the value axis (diverging charts) */
  showZeroLineForXAxis?: boolean;
  /** Draw vertical gridlines on the value axis (default false, legacy parity) */
  showGrid?: boolean;
  /** Hide the y-axis category labels (consumers control them via the legend column) */
  hideTickLabels?: boolean;
  /** Floor for a sub-bar's pixel width so near-zero values stay visible (default 5) */
  minBarWidth?: number;
  /** Extra plot-area inset (px); padding.left opens a left column for the y-axis label chips
   * without moving the labels themselves (which stay anchored to margin.left) */
  padding?: { top: number; right: number; bottom: number; left: number };
  /** Offset (px) applied to the y-axis category labels so they align with the legend column */
  horizontalTickPosition?: { x: number; y: number };
  /** Cap each bar's thickness (px). When few rows would otherwise balloon the bandwidth,
   * the band range shrinks to yield exactly this thickness and is centred in the plot.
   * No-op for dense charts whose natural bandwidth is already below the cap. */
  maxBarHeight?: number;
  /** Corner radius of every bar, in px (default 5, the historical look). `0` draws
   * square corners. The drawn radius never exceeds half the bar's width or height, so
   * a bar only 10px thick (a `layout: "grouped"` half-band on a phone, say) turns into
   * a pill at the default 5 - lower it (2-4) for square-ish corners there. Applies to
   * the svg and canvas renderers alike; the experimental webgpu renderer draws square
   * corners regardless. Negative values draw square corners; NaN falls back to 5. */
  barRadius?: number;
  /** Force a symmetric x-domain [-M, M], M = max(|min|, |max|) of the data, so 0 sits
   * centred and the negative/positive sides mirror (e.g. ± growth %). Wins over
   * xAxisDomain / xAxisPredefinedDomain. */
  symmetricXDomain?: boolean;
  /** How the two sub-bars (valueBased, valueCompared) share a row's band. "overlay"
   * (default): both draw at the full band thickness, one in front of the other -
   * today's behaviour, byte-identical when this prop is omitted. "grouped": the band
   * splits in half - valueBased occupies the top half, valueCompared the bottom half,
   * with no overlap (legacy sdg-trade BarchartHorizontal look). Everything else
   * (scales, colours, patternsMapping, tooltips, maxBarHeight, symmetricXDomain) is
   * identical between modes. */
  layout?: "overlay" | "grouped";
  /** Row-level change indicator (arrow + formatted diff label) comparing
   * valueCompared to valueBased. Omitted, or `{ show: false }`, is a provable
   * no-op (zero geometry, zero `.mv-delta` DOM). See DeltaIndicatorConfig JSDoc
   * for the full decision-logic contract. */
  deltaIndicator?: DeltaIndicatorConfig;
  /** Loading overlay (stale bars hidden while true) */
  isLoading?: boolean;
  /** No-data predicate/flag; default = empty dataSet */
  isNodata?: boolean | ((dataSet: ComparableBarDataPoint[] | null | undefined) => boolean);
  /** Text for the built-in no-data overlay */
  noDataLabel?: string;
  /** Set by a framework wrapper passing its own overlay node - suppresses the default overlay */
  suppressDefaultOverlay?: boolean;
  /** Keep only the top-N labels ranked by the chosen field: limit caps the count, criteria selects "valueBased" or "valueCompared", sortingDir picks highest (desc) or lowest (asc) */
  filter?: {
    limit: number;
    criteria: "valueBased" | "valueCompared";
    sortingDir: "asc" | "desc";
  };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted).
   * `type` is the hovered sub-bar ("based" | "compared"); `dataSet` is all rows. */
  tooltipFormatter?: (
    d: ComparableBarDataPoint,
    dataSet?: ComparableBarDataPoint[],
    type?: "based" | "compared",
  ) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface ComparableBarSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** Stable id for this row (from the DataSet point's `code`), when provided */
  code?: string | number;
  valueBased: number;
  valueCompared: number;
  /** valueCompared - valueBased. */
  difference: number;
}

export interface ComparableBarChartContext extends BaseChartContext {
  chartType: "comparable-horizontal-bar-chart";
  xAxis: { domain: [number, number] };
  yAxis: { labels: string[] };
  series: ComparableBarSeriesContext[];
  stats: {
    count: number;
    totalBased: number;
    totalCompared: number;
    largestMover: { label: string; difference: number } | null;
  };
}

// ---- ComparableVerticalBarChart ----
//
// Per-category comparison COLUMNS: two FULL-BANDWIDTH overlapping bars per label
// (band x = categories, linear y = values, diverging from 0), the vertical
// sibling of ComparableHorizontalBarChart - and the direct migration target for
// legacy sdg-trade `BarchartVertical`. Reuses `ComparableBarDataPoint` and
// `DeltaIndicatorConfig` verbatim (same fields, same diff convention) so a
// dataset can be dropped into either chart unchanged.
//
// Geometry ported from legacy sdg-trade BarchartVertical/Chart.js: BOTH
// sub-bars sit at the SAME x and the FULL column bandwidth (no half-band
// split, unlike ComparableHorizontalBarChart's optional "grouped" layout -
// this chart is overlay-only). Z-order is FIXED (not width-dependent like the
// horizontal chart): `valueBased` (the rear/reference value) is always drawn
// BEHIND, `valueCompared` (the front/current value) always drawn IN FRONT -
// mirroring the legacy chart's `BarCompare` (hatched, painted first) vs `Bar`
// (solid, painted second, opacity toggles on hover).

export interface ComparableVerticalBarChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of column categories; each renders two overlaid sub-bars (valueBased behind, valueCompared in front), full column bandwidth, diverging from y=0 */
  dataSet: ComparableBarDataPoint[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Optional label -> colour map for the value-based sub-bar ONLY (falls back to the row
   * colour). Pair an opaque light tint here with valueBasedOpacity 1 for the crispest
   * before/after contrast (legacy michi-vz parity). */
  colorsBasedMapping?: Record<string, string>;
  /** Formats a category (x tick) label */
  xAxisFormat?: (d: string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Fix the y-axis (value) range instead of deriving it from the data */
  yAxisDomain?: [number, number];
  /** Force a symmetric y-domain [-M, M], M = max(|min|, |max|) of the data, so 0 sits
   * centred and the negative/positive sides mirror. Wins over yAxisDomain. */
  symmetricYDomain?: boolean;
  /** Approximate number of y-axis (value) ticks */
  ticks?: number;
  /** Min gap (px) a column label needs before it tilts -45° (chooseAxisMode). Default 8. */
  xAxisLabelPadding?: number;
  /** "auto" (default) tilts crowded column labels -45°, else thins; "horizontal" keeps
   * them flat (thinning instead), so no rotated-label bottom margin is reserved. */
  xAxisMode?: "auto" | "horizontal";
  /** Per-label image source (data-URI, e.g. createHatchPattern) used to FILL the value-based
   * sub-bar - the canvas tiles it via ctx.createPattern, the SVG renderer via a real
   * `<pattern>`/`<image>` def (same contract as ComparableHorizontalBarChart). */
  patternsMapping?: Record<string, string>;
  /** Fill opacity of the rear valueBased sub-bar (historical look: 0.45) */
  valueBasedOpacity?: number;
  /** Fill opacity of the front valueCompared sub-bar (default 0.9) */
  valueComparedOpacity?: number;
  /** Draw a solid horizontal line at y=0 on the value axis (diverging charts) */
  showZeroLineForYAxis?: boolean;
  /** Draw horizontal gridlines on the value axis (default false, legacy parity) */
  showGrid?: boolean;
  /** Hide the x-axis category labels */
  hideTickLabels?: boolean;
  /** Floor for a sub-bar's pixel height so near-zero values stay visible (default 5) */
  minBarHeight?: number;
  /** Cap each column's thickness (px). When few categories would otherwise balloon the
   * bandwidth, the band range shrinks to yield exactly this thickness and is centred in
   * the plot. No-op for dense charts whose natural bandwidth is already below the cap. */
  maxBarWidth?: number;
  /** Corner radius of every column, in px (default 5, the historical look). `0` draws
   * square corners. The drawn radius never exceeds half the column's width or height, so
   * a narrow column (many categories on a phone, say) turns into a pill at the default
   * 5 - lower it (2-4) for square-ish corners there. Applies to the svg and canvas
   * renderers alike; the experimental webgpu renderer draws square corners regardless.
   * Negative values draw square corners; NaN falls back to 5. */
  barRadius?: number;
  /** Row-level change indicator (arrow + formatted diff label) comparing valueCompared to
   * valueBased, drawn above each column pair. Omitted, or `{ show: false }`, is a provable no-op (zero geometry, zero
   * `.mv-delta` DOM). Unlike ComparableHorizontalBarChart, THIS chart's context DOES
   * reflect the indicator (per-series direction/color/label) - see DeltaIndicatorConfig
   * JSDoc for the full decision-logic contract. */
  deltaIndicator?: DeltaIndicatorConfig;
  /** Loading overlay (stale bars hidden while true) */
  isLoading?: boolean;
  /** No-data predicate/flag; default = empty dataSet */
  isNodata?: boolean | ((dataSet: ComparableBarDataPoint[] | null | undefined) => boolean);
  /** Text for the built-in no-data overlay */
  noDataLabel?: string;
  /** Set by a framework wrapper passing its own overlay node - suppresses the default overlay */
  suppressDefaultOverlay?: boolean;
  /** Keep only the top-N labels ranked by the chosen field: limit caps the count, criteria selects "valueBased" or "valueCompared", sortingDir picks highest (desc) or lowest (asc) */
  filter?: {
    limit: number;
    criteria: "valueBased" | "valueCompared";
    sortingDir: "asc" | "desc";
  };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted).
   * `type` is the hovered sub-bar ("based" | "compared"); `dataSet` is all rows. */
  tooltipFormatter?: (
    d: ComparableBarDataPoint,
    dataSet?: ComparableBarDataPoint[],
    type?: "based" | "compared",
  ) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface ComparableVerticalBarSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** Stable id for this row (from the DataSet point's `code`), when provided */
  code?: string | number;
  valueBased: number;
  valueCompared: number;
  /** valueCompared - valueBased. */
  difference: number;
  /** Only present when `deltaIndicator.show` was true for this render. */
  deltaDirection?: "up" | "down" | "flat";
  deltaColor?: string;
  deltaLabel?: string;
}

export interface ComparableVerticalBarChartContext extends BaseChartContext {
  chartType: "comparable-vertical-bar-chart";
  xAxis: { labels: string[] };
  yAxis: { domain: [number, number] };
  series: ComparableVerticalBarSeriesContext[];
  stats: {
    count: number;
    totalBased: number;
    totalCompared: number;
    largestMover: { label: string; difference: number } | null;
    /** Purely data-derived (independent of deltaIndicator): count of rows whose
     * valueCompared grew / shrank / stayed exactly equal vs valueBased. */
    grew: number;
    shrank: number;
    unchanged: number;
    /** Only meaningful when deltaIndicator was active for this render (else both 0);
     * counts rows whose resolved delta colour was "good" vs "bad" per positiveIsGood. */
    improved: number;
    worsened: number;
  };
}

// ---- DualHorizontalBarChart (diverging / tornado) ----

export interface DualBarDataPoint {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Row label, shown on the y-axis and used as the color key */
  label: string;
  /** Optional per-row bar color; overrides the generated color mapping for this label */
  color?: string;
  /** Magnitude of the right-extending bar */
  value1: number;
  /** Magnitude of the left-extending bar */
  value2: number;
}

export interface DualBarChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of diverging (tornado) rows; each row draws value1 as a bar extending right and value2 as a bar extending left from a shared center */
  dataSet: DualBarDataPoint[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Fix the x-axis range instead of deriving it from the data */
  xAxisDomain?: [number, number];
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Width in px reserved for each y-axis (label) tick's HTML (default 100) */
  tickHtmlWidth?: number;
  /** Where the row labels sit: "center" (default, legacy: on the shared centre line,
   * over the left-extending bars) or "left" (in the left margin, clear of the plot -
   * the classic population-pyramid look). */
  yAxisPosition?: "center" | "left";
  /** Make the row labels interactive: hovering or focusing a label draws a leader
   * line to its row's marks, highlights the row, and shows its tooltip; clicking
   * pins the tooltip. Labels become keyboard-focusable. Default false. */
  interactiveRowLabels?: boolean;
  /** value1 (right) / value2 (left) fill opacities. */
  value1Opacity?: number;
  /** Fill opacity of the left-extending value2 bar (default 0.55) */
  value2Opacity?: number;
  /** Keep only the top-N labels ranked by the chosen field: limit caps the count, criteria selects "value1" or "value2", sortingDir picks highest (desc) or lowest (asc) */
  filter?: {
    limit: number;
    criteria: "value1" | "value2";
    sortingDir: "asc" | "desc";
  };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: DualBarDataPoint) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface DualBarSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  value1: number;
  value2: number;
}

export interface DualBarChartContext extends BaseChartContext {
  chartType: "dual-horizontal-bar-chart";
  xAxis: { domain: [number, number] };
  yAxis: { labels: string[] };
  series: DualBarSeriesContext[];
  stats: {
    count: number;
    total1: number;
    total2: number;
    /** Row leaning hardest to one side (difference = value1 - value2). */
    largestImbalance: { label: string; value1: number; value2: number; difference: number } | null;
  };
}

// ---- BarBellChart (cumulative horizontal bar + end-cap circles) ----

export interface BarBellDataRow {
  /** Optional period tag (e.g. "2021") for the opt-in `timeline` playback. Named
   * `period` (not `date`) because this chart already uses `date` for another
   * meaning. Ignored when `timeline` is unset. */
  period?: number | string;
  /** The row's category, placed on the band y-axis */
  date: string | number;
  [key: string]: number | string | undefined;
}

export interface BarBellChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the
   * period tags in the data, with a headless controller (`chart.timeline()`)
   * plus the built-in play button + scrubber. Values tween between periods
   * unless `interpolate: false`. Off by default; wins over `progressiveDraw`
   * when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of rows (one per date/y-band); within each row the keys are laid out cumulatively along x as thin bars capped by end-cap circles */
  dataSet: BarBellDataRow[];
  /** Ordered segment keys to draw per row; their values accumulate left-to-right and each gets a colored bar plus end-cap circle */
  keys: string[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Explicit [min, max] for the cumulative value (x) axis; overrides the auto domain of [0, max cumulative row total] */
  yAxisDomain?: [number, number];
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Width in px reserved for each y-axis (date) tick's HTML (default 80) */
  tickHtmlWidth?: number;
  /** Where the cumulative value axis renders its tick labels: "top" (default, legacy header look) or "bottom" (clears room under the title) */
  xAxisPosition?: "top" | "bottom";
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (row: BarBellDataRow, key: string, value: number) => string;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on the data; default = empty data. */
  isNodata?: boolean | ((dataSet: BarBellDataRow[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Spread overlapping end-caps vertically, centred on the row line (default ON, legacy parity); pass false to keep them stacked. */
  dodgeOverlappingCaps?: boolean;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface BarBellSeriesContext {
  key: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  total: number;
}

export interface BarBellChartContext extends BaseChartContext {
  chartType: "bar-bell-chart";
  xAxis: { domain: [number, number] };
  yAxis: { labels: string[] };
  keys: string[];
  series: BarBellSeriesContext[];
  stats: { keyCount: number; rowCount: number; grandTotal: number };
}

// ---- RangeChart (per-series valueMin..valueMax bands over time) ----

export interface RangeDataPoint {
  /** The x position (number, year, or date string), parsed per xAxisDataType */
  date: number | string;
  /** Lower edge of the band at this x (band y0) */
  valueMin: number;
  /** Upper edge of the band at this x (band y1) */
  valueMax: number;
  /** Optional value for the median line at this x; defaults to the midpoint of valueMin and valueMax when omitted */
  valueMedium?: number;
  /** Optional solid/uncertain flag carried on the shared point shape (consumed by the fan primitive; not rendered by the range band itself) */
  certainty?: boolean;
  /** Explicit provenance: `true` = forecast/projection, `false` = observed/actual. Derives from `certainty === false` when omitted. */
  predicted?: boolean;
  /** Optional per-point label */
  label?: string;
  /** Optional per-point code/identifier */
  code?: string;
}

export interface RangeDataItem {
  /** Series name, used for the legend, tooltip, and color key */
  label: string;
  /** Optional per-series band/line color; overrides the generated color mapping */
  color?: string;
  /** The ordered points defining this series' band over x */
  series: RangeDataPoint[];
}

export interface RangeChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of series, each drawn as a filled valueMin..valueMax band over time with an optional median line */
  dataSet: RangeDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** How x values are parsed and formatted: yearly dates, monthly dates, or plain numbers */
  xAxisDataType?: XaxisDataType;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Explicit [min, max] for the value (y) axis; overrides the auto domain derived from the bands */
  yAxisDomain?: [number, number];
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** Line interpolation: curveLinear, curveMonotoneX, or curveBumpX */
  curve?: CurveType;
  /** band fill opacity (default 0.8). */
  fillOpacity?: number;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (d: RangeDataPoint, item: RangeDataItem) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface RangeSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  pointCount: number;
  minValue: number;
  maxValue: number;
  /** mean band width (valueMax - valueMin) across points. */
  meanRange: number;
  /** count of observed/actual points (provenance: predicted falsy). */
  actualCount: number;
  /** count of forecast/predicted points. */
  predictedCount: number;
  /** x of the first predicted point (forecast boundary), or null when none. */
  forecastStart: number | string | null;
}

export interface RangeChartContext extends BaseChartContext {
  chartType: "range-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] };
  yAxis: { domain: [number, number] };
  series: RangeSeriesContext[];
  stats: {
    seriesCount: number;
    pointCount: number;
    valueRange: [number, number];
  };
}

// ---- RibbonChart (stacked columns + connecting ribbons) ----

export interface RibbonDataRow {
  /** The column's band category on the x-axis */
  date: string | number;
  [key: string]: number | string | undefined;
}

export interface RibbonChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of rows (one per date) whose keys stack into a column; same-key segments are linked across adjacent dates by ribbon trapezoids */
  series: RibbonDataRow[];
  /** Ordered segment keys to stack within each column (bottom-to-top) and to connect with ribbons between columns */
  keys: string[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Explicit [min, max] for the value (y) axis; overrides the auto domain from the stacked column totals */
  yAxisDomain?: [number, number];
  /** column width in px (default 30). */
  columnWidth?: number;
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (row: RibbonDataRow, key: string, value: number) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface RibbonSeriesContext {
  key: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  total: number;
}

export interface RibbonChartContext extends BaseChartContext {
  chartType: "ribbon-chart";
  xAxis: { domain: string[] };
  yAxis: { domain: [number, number] };
  keys: string[];
  series: RibbonSeriesContext[];
  stats: { keyCount: number; dateCount: number; grandTotal: number };
}

// ---- FountainChart ("Jet d'Eau") ----
// Every mark means one thing, read off the y-axis: the STEM is a bar from the
// baseline (0, the lake) up to the BIG DOT (the number to quote); the FOUNTAIN
// (a bell of falling water, narrow at the top, wide at the base) spans the real
// range [low, high]; each SMALL DOT is one real measurement at its exact height,
// always inside the fountain. Width never encodes data.

/** x-axis modes for the fountain: a temporal/numeric axis = trend, "band" = snapshot. */
export type FountainXAxisType = XaxisDataType | "band";

export interface FountainDataItem {
  /** Category (snapshot) or series name (trend); drives the colour mapping, the
   * data-label hook and, in snapshot mode, the x column */
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** THE number: the big dot, and the top of the stem. Optional when `samples` are
   * given, then it is the median of the samples. A missing or non-finite value with no
   * samples skips the jet (a `non-finite-value` warning). Negative values are allowed:
   * the stem then runs down from the baseline. */
  value?: number;
  /** Bottom of the fountain: the lowest end of the range (e.g. the best day). With
   * `high`, the explicit range wins over `spread` and `samples`. When only one end is
   * given, the other comes from `spread`, then the samples, then the value. */
  low?: number;
  /** Top of the fountain: the highest end of the range (e.g. the worst day) */
  high?: number;
  /** Shorthand for an even range: low = value - spread, high = value + spread. Used
   * when `low`/`high` are absent. A negative spread is read as its size (an
   * `inverted-range` warning). */
  spread?: number;
  /** Real measurements, one small dot each, drawn at their exact height inside the
   * fountain. Without `low`/`high`/`spread` the range is [min, max] of the samples; a
   * sample outside an explicit range extends it (a `sample-outside-range` warning).
   * Non-finite entries are dropped. Fewer than 10 samples add an "only N" value label
   * line, because a few measurements are just a guess. */
  samples?: number[];
  /** A predicted period: dashed stem and outline, lighter fill, hollow big dot, and no
   * small dots or reference counts (default false) */
  forecast?: boolean;
  /** Per-item colour. Resolution per jet: `colorsMapping[label]` ?? `color` ?? the
   * palette slot of the label */
  color?: string;
  /** x position in trend mode (year number, epoch ms, or date string). In trend mode an
   * item without a date is skipped (a `missing-date` warning). Ignored in snapshot mode. */
  date?: number | string;
  /** @deprecated use `forecast`. Still honoured when `forecast` is absent. */
  predicted?: boolean;
  /** @deprecated use `forecast` (`certainty: false` === `forecast: true`). Still
   * honoured when `forecast` and `predicted` are absent. */
  certainty?: boolean;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning. The number of
   * `samples` now shows how much the jet is based on. */
  density?: number;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning. Use the
   * chart-wide `drift` for the leaning look; skew shows in where the small dots sit. */
  lean?: number;
}

/** A horizontal line across the plot at a value that matters to the reader (a
 * promise, a budget, a pass mark). Drawn dashed in the theme's attention colour (a
 * red, never a series colour), with its label at the right end. */
export interface FountainReferenceLine {
  /** Where the line sits, in y-axis units. Always inside the auto y domain. */
  value: number;
  /** Printed at the right end of the line (wrapped; the chart reserves right margin) */
  label?: string;
  /** Which side is good. When set, every jet with samples gets a count under its x
   * label and in its tooltip: bold "17 of 20" and the `countLabel`. "below" counts the
   * samples at or below the line, "above" those at or above it. */
  goodSide?: "below" | "above";
  /** Words after the count, e.g. "on time", "passed", "within budget". Default "below
   * the line" or "above the line" (follows `goodSide`). */
  countLabel?: string;
}

/** UI words the chart prints, for localisation. English defaults. */
export interface FountainLabels {
  /** Before the big dot's value in the value labels and tooltip (default "usual") */
  usual?: string;
  /** Between the count and the total in a reference count, "17 of 20" (default "of") */
  of?: string;
  /** Before the sample count when there are fewer than 10, "only 5 days" (default "only") */
  only?: string;
  /** Marks a predicted jet in its x label and tooltip (default "forecast") */
  forecast?: string;
}

export interface FountainChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. The reveal always shows the whole active
   * jet, fountain and small dots included, and a jet's value labels appear with it;
   * undrawn jets cannot be hovered. Trend mode only. Not drawn by the "webgpu"
   * renderer (an ignored-option warning). */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. Jets the wipe has not
   * reached cannot be hovered. Not drawn by the "webgpu" renderer (an ignored-option
   * warning). */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of jets; each item renders one fountain */
  dataSet: FountainDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels (default 900) */
  width?: number;
  /** Chart height in pixels (default 480) */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for jets without an explicit colour or colorsMapping entry.
   * Slots follow the first-seen label order of the whole dataSet, so disabling a label
   * never recolours the others. */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over per-item colours and the palette */
  colorsMapping?: Record<string, string>;
  /** How the x-axis is parsed: a temporal/numeric type renders TREND mode (jets at their
   * dates, the x range inset by half a column on each side, one tick per period);
   * "band" (or omitted) renders SNAPSHOT mode (one column per label) */
  xAxisDataType?: FountainXAxisType;
  /** Explicit [min, max] for the value (y) axis, used as given (not rounded). The auto
   * domain includes 0, every value, low, high and reference line, plus 10% headroom,
   * rounded to nice ticks. Data outside a user domain is clamped to the plot edge and
   * small dots outside it are not drawn (an `out-of-domain` warning). */
  yAxisDomain?: [number, number];
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y value: the tick labels and the numbers in the value labels and the
   * tooltip (default: the locale's number format) */
  yAxisFormat?: (d: number | string) => string;
  /** Approximate number of axis ticks to generate (default 5) */
  ticks?: number;
  /** Explicit x tick values, overriding the per-period ticks (trend mode) */
  tickValues?: Array<number | Date>;
  /** Draw the fountain: the range [low, high] as a bell (default true). `false` draws
   * the stem and the big dot only; the small dots need the fountain to sit in, so they
   * hide too. */
  showRange?: boolean;
  /** Draw the small dots, one per sample, when items carry `samples` (default true) */
  showSamples?: boolean;
  /** Print value labels under each x label (default true): bold "usual 30", then
   * "<low word> 22" and "<high word> 55" (see `endLabels`), "only N <sampleWord>" under
   * 10 samples, and per reference line with a `goodSide` a bold "17 of 20" plus its
   * `countLabel`. The chart reserves bottom margin for them. On narrow columns the
   * text shrinks, then the end lines go, before a label would overlap a neighbour; when
   * even the usual line cannot fit, when the x labels have to tilt, or where two jets
   * share a column, the value labels are left out (a `layout-overflow` warning). */
  showValueLabels?: boolean;
  /** The Geneva look: the top of every fountain leans downwind, the same way for every
   * jet, so it means nothing (default false: readers found it confusing) */
  drift?: boolean;
  /** Title drawn rotated beside the y-axis, e.g. "minutes (higher = slower)" */
  yAxisTitle?: string;
  /** Words for the low and high ends in the value labels and tooltip (default
   * ["lowest", "highest"]; e.g. ["best", "worst"], ["cheapest", "dearest"]) */
  endLabels?: [string, string];
  /** Horizontal reference lines (a promise, a limit, a budget). With `goodSide`, each jet
   * with samples counts its small dots on the good side. */
  referenceLines?: FountainReferenceLine[];
  /** UI words for localisation (English defaults "usual", "of", "only", "forecast") */
  labels?: FountainLabels;
  /** A reading guide under the plot (default false), on one line when it fits, else
   * wrapped between its rules (at each " · "), never inside one. `true` prints the
   * default ("Small dot = one measurement · Big dot = the usual one · Dots close together
   * = steady · Tall fountain = changes a lot · Few dots = just a guess") with only the
   * rules for marks the chart draws: no small-dot rules without small dots (no samples,
   * showSamples or showRange off, forecasts only), no "Tall fountain" rule without a
   * fountain. A string replaces it and is printed as given. */
  readingGuide?: boolean | string;
  /** PLURAL noun for the samples in the value labels and tooltip, e.g. "days", "orders"
   * (default "measurements"). Plural on purpose: there is no pluralising logic, and one
   * string is easy to localise. */
  sampleWord?: string;
  /** Draw a dashed grey line through the big dots, left to right (default true in trend
   * mode with one series; false with several series, where one line would zig-zag
   * between them, and in snapshot mode; set it true to join an ordered sequence of
   * categories, e.g. hours) */
  showTrendLine?: boolean;
  /** Labels to emphasise; all other jets dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales. They keep their colour slot and stay in
   * `legendData` flagged `disabled: true`. */
  disabledItems?: string[];
  /** Render as inline SVG (default), to a canvas, or (experimental) with WebGPU; the
   * marks, the hover and getContext() are identical, and text always stays SVG.
   * getContext().renderer reports what painted: "canvas" when WebGPU is unavailable or
   * its device is not ready yet. */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true). The chart redraws its marks
   * on every update, so there is nothing to animate yet. */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered or pinned jet (sanitized before it is
   * inserted). Default: the label (with its period in trend mode), "usual 30", "<low
   * word> 22 · <high word> 55", "20 <sampleWord>" and a count per reference line with a
   * goodSide, numbers formatted like the y-axis. Click or tap pins the tooltip; clicking
   * the pinned jet or empty space, or Escape, unpins. The first argument is the item
   * with its resolved `value` (the median of its samples when it gives none), so
   * `d.value` is always a number; a formatter typed `(d: FountainDataItem) => string`
   * still fits. The second is the jet as drawn (its range, samples, reference counts,
   * period and the default lines), so a custom tooltip needs no re-derivation. */
  tooltipFormatter?: (d: FountainDataItem & { value: number }, jet?: FountainTooltipJet) => string;
  /** Show the loading overlay; with nothing drawn yet the axes and marks wait for data,
   * while a refetch keeps the stale jets on screen. */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on the data; default = an empty dataSet.
   * With no data the chart draws the no-data overlay instead of axes and marks. */
  isNodata?: boolean | ((dataSet: FountainDataItem[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Called when the hovered, pinned or cleared label changes (only on a change: moving
   * within one jet does not re-fire; leaving every jet fires []) */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (non-finite values, ranges that exclude the
   * value, samples outside the range, ignored options, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning. There is one
   * look now: stem, fountain, small dots, big dot. */
  style?: "jet" | "plume";
  /** @deprecated ignored since core 1.29; emits an ignored-option warning */
  frothLayers?: number;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning */
  bloomExponent?: number;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning */
  stemFraction?: number;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning */
  showDroplets?: boolean;
  /** @deprecated ignored since core 1.29; emits an ignored-option warning */
  showMist?: boolean;
}

/** The hovered or pinned jet as drawn: the second argument of `tooltipFormatter`. */
export interface FountainTooltipJet {
  label: string;
  code?: string;
  /** The jet's colour (colorsMapping ?? item colour ?? the label's) */
  color: string;
  /** The big dot: the given value, or the median of the samples */
  value: number;
  /** Bottom of the fountain, or null without a range */
  low: number | null;
  /** Top of the fountain, or null without a range */
  high: number | null;
  /** The finite measurements, ascending */
  samples: number[];
  forecast: boolean;
  /** Trend mode: the period as text (formatted like the axis); null in snapshot mode */
  period: string | null;
  /** One per reference line with a goodSide; [] without samples or for a forecast */
  referenceCounts: FountainReferenceCount[];
  /** The default tooltip as plain-text lines, the label line first */
  lines: string[];
}

/** One reference line's count for one jet: how many of its samples sit on the good side. */
export interface FountainReferenceCount {
  /** The reference line's value */
  value: number;
  goodSide: "below" | "above";
  /** Samples on the good side ("below": at or below the line; "above": at or above it) */
  count: number;
  /** All the jet's samples */
  total: number;
  /** The words printed after the count (the line's countLabel, or its default) */
  countLabel: string;
}

export interface FountainJetContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  color: string;
  /** The big dot: the given value, or the median of the samples */
  value: number;
  /** Bottom of the fountain, or null when the item has no range */
  low: number | null;
  /** Top of the fountain, or null when the item has no range */
  high: number | null;
  /** high - low, or null when the item has no range */
  range: number | null;
  /** range / |value|: how big the range is next to the number. Null when the value is 0
   * or there is no range. */
  rangeRatio: number | null;
  /** Number of real measurements (small dots) */
  sampleCount: number;
  /** One entry per reference line with a goodSide; [] when the jet has no samples or is
   * a forecast */
  referenceCounts: FountainReferenceCount[];
  /** A forecast (predicted) jet */
  predicted: boolean;
  /** x position in trend mode (the raw date/number), or null in snapshot mode */
  xPosition: number | string | null;
  /** @deprecated half the range, (high - low) / 2; 0 without a range. Use `range`. */
  spread: number;
  /** @deprecated spread / |value|; 0 when not computable. Use `rangeRatio`. */
  spreadRatio: number;
  /** @deprecated the top of the fountain (`high`, or the value without a range). Use `high`. */
  upperBound: number;
  /** @deprecated always null since core 1.29 (per-item lean is ignored) */
  lean: number | null;
}

export interface FountainChartContext extends BaseChartContext {
  chartType: "fountain-chart";
  /** "snapshot" for a categorical/band x, "trend" for a temporal/numeric x */
  mode: "snapshot" | "trend";
  xAxis: { type: FountainXAxisType; domain: string[] | [number, number] };
  yAxis: { domain: [number, number] };
  jets: FountainJetContext[];
  stats: {
    jetCount: number;
    /** The jet with the largest value */
    tallest: { label: string; value: number } | null;
    /** The jet with the widest range (high - low), or null when no jet has a range */
    widestRange: { label: string; range: number } | null;
    /** @deprecated the jet with the widest range next to its value (largest
     * rangeRatio), reported as its spreadRatio. Use `widestRange` or `jets[].rangeRatio`. */
    frothiest: { label: string; spreadRatio: number } | null;
    /** Slope of a least-squares line through the values over x (trend mode), else null */
    trendSlope: number | null;
    /** [min, max] of the jet values */
    valueRange: [number, number] | null;
    /** Count of predicted/forecast jets */
    predictedCount: number;
  };
}

// ---- ChoroplethMapChart (geo) ----
// The house's first geo chart. Geography is ALWAYS a prop (see
// ChoroplethMapChartProps.geography) - core bundles no topology/world data, so a
// consumer imports its own world/region GeoJSON and passes it straight through.

/** One region's geometry, normalized out of a GeoJSON FeatureCollection or
 * supplied directly as a flat array. `id` is the join key against
 * `ChoroplethDataItem.id` (see `ChoroplethMapChartProps.joinBy`); when the
 * source is a FeatureCollection, `id` is read from the GeoJSON `Feature.id`
 * (falling back to `properties.id`) and `name` from `properties.name`. */
export interface GeoFeatureItem {
  id: string;
  geometry: GeoJSON.Geometry;
  /** Display name, used for the no-match tooltip fallback and for `joinBy: "name"`. */
  name?: string;
}

/** The d3-geo / d3-geo-projection projection dispatch shared by every geo chart
 * (ChoroplethMapChart, SymbolMapChart) - see `geo/projections.ts`. `geoAlbersUsa`
 * is a fixed composite projection: it ignores `rotate`/`center`/`parallels`. */
export type GeoProjectionName =
  | "geoEqualEarth"
  | "geoMercator"
  | "geoTransverseMercator"
  | "geoAlbers"
  | "geoAlbersUsa"
  | "geoAzimuthalEqualArea"
  | "geoAzimuthalEquidistant"
  | "geoOrthographic"
  | "geoConicConformal"
  | "geoConicEqualArea"
  | "geoConicEquidistant"
  | "geoRobinson"
  | "geoGilbert"
  | "geoNaturalEarth1";

/** Fine-tunes a `GeoProjectionName` projection (shared by every geo chart).
 * Omitted fields fall back to each chart's own tuned defaults - see
 * `geo/projections.ts`'s `createTunedProjection`. */
export interface GeoProjectionConfig {
  /** Below 600px width the effective scale is x0.7; below 400px, x0.5 (legacy
   * responsive step-down) - only applied when `scale` is explicitly set. */
  scale?: number;
  rotate?: [number, number, number?];
  center?: [number, number];
  parallels?: [number, number];
}

/** One row of choropleth data, joined against a geography feature by `id`
 * (default) or by name (see `ChoroplethMapChartProps.joinBy`). */
export interface ChoroplethDataItem {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Join key against `GeoFeatureItem.id` / GeoJSON `Feature.id` (default join mode). */
  id: string;
  /** Display label; also the join key against `GeoFeatureItem.name` under `joinBy: "name"`,
   * and the key used by `colorsMapping`/`highlightItems`/`disabledItems`. */
  label: string;
  /** Numeric value driving `colorScale` (scaleThreshold domain/range). Omit for a
   * purely categorical row resolved via `colorsMapping` or `color`. */
  value?: number;
  /** Optional explicit colour for this row, overriding the generated palette colour
   * (still loses to `colorsMapping` and `colorScale`). */
  color?: string;
}

export interface ChoroplethMapChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** The world/region geography to draw. A full GeoJSON FeatureCollection (its
   * per-feature `id`/`properties.name` are read automatically) or a pre-normalized
   * flat array. Core bundles NO topology data - import your own (e.g. a
   * `world-atlas` TopoJSON converted via `topojson-client`, or a hand-curated
   * GeoJSON) and pass it here. */
  geography: GeoJSON.FeatureCollection | GeoFeatureItem[];
  /** Choropleth values/colours, joined against `geography` (see `joinBy`). */
  dataSet: ChoroplethDataItem[];
  /** Optional chart title rendered above the map */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for the title */
  margin?: Margin;
  /** d3-geo / d3-geo-projection projection to use (default "geoRobinson", the
   * legacy sdg-trade MapChoropleth default). `geoAlbersUsa` is a fixed composite
   * projection - it ignores `rotate`/`center`/`parallels`. */
  projection?: GeoProjectionName;
  /** Fine-tunes the chosen projection. Omitted fields fall back to the legacy
   * MapChoropleth defaults (rotate [-18, 0], center [0, 10], base scale derived
   * from width) rather than `projection.fitSize` - this matches the legacy
   * chart's visual result exactly; pass your own values to frame a different
   * geography extent (e.g. a single-region subset). */
  projectionConfig?: GeoProjectionConfig;
  /** Continuous choropleth encoding: a resolved hex `range` keyed to a numeric
   * `domain`, built into a d3 `scaleThreshold` (n thresholds -> n + 1 colours).
   * Pass already-resolved colours, not a scheme name; for a named ColorBrewer ramp
   * use core's `sequentialScheme` (`range: sequentialScheme("purples", 5)` with 4
   * thresholds - no d3-scale-chromatic dependency). Loses to `colorsMapping`. */
  colorScale?: { domain: number[]; range: string[] };
  /** Categorical encoding: explicit label -> colour map: takes precedence over
   * `colorScale`, `ChoroplethDataItem.color`, and the palette (the sdg-trade Data
   * Availability "latest year available" use case: a handful of fixed
   * label -> colour buckets, not a numeric gradient). */
  colorsMapping?: Record<string, string>;
  /** Fill for features with no matching `dataSet` row (default `#d2d7dd`). */
  noDataColor?: string;
  /** Categorical palette for rows without an explicit colour, `colorsMapping` entry,
   * or `colorScale` match */
  colors?: string[];
  /** How `dataSet` rows join `geography` features: "id" (default) matches
   * `ChoroplethDataItem.id` against `GeoFeatureItem.id` / GeoJSON `Feature.id`
   * (stable codes such as ISO-A3), while "name" matches `label` against
   * `GeoFeatureItem.name` / `properties.name` for data keyed by display name. */
  joinBy?: "id" | "name";
  /** Country border colour (legacy default: `#F4F7FC`, `colors.WHITE_SMOKE`) */
  strokeColor?: string;
  /** Country border width in px (default 1) */
  strokeWidth?: number;
  /** Formats the tooltip for a hovered region. Matched rows receive the full
   * `ChoroplethDataItem`; regions with no matching row receive the fallback
   * `{ id, name }` shape (mirrors the legacy chart's "N/A" tooltip). */
  tooltipFormatter?: (d: ChoroplethDataItem | { id: string; name?: string }) => string;
  /** Loading overlay (stale regions hidden while true) */
  isLoading?: boolean;
  /** No-data predicate/flag; default = empty dataSet */
  isNodata?: boolean | ((dataSet: ChoroplethDataItem[] | null | undefined) => boolean);
  /** Text for the built-in no-data overlay */
  noDataLabel?: string;
  /** Set by a framework wrapper passing its own overlay node - suppresses the default overlay */
  suppressDefaultOverlay?: boolean;
  /** Labels to emphasise; all other regions dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from the join (features with no other match render `noDataColor`) */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large geographies); getContext() is identical either way. "webgpu" DELEGATES to the canvas 2D renderer (see choroplethMap/renderWebgpu.ts) rather than tessellating arbitrary polygons on the GPU. */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (unmatched dataSet ids, features
   * without ids, invalid geometry) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface ChoroplethRegionContext {
  id: string;
  label: string;
  name?: string;
  value?: number;
  color: string;
  /** false when this region had no matching `dataSet` row (rendered with `noDataColor`) */
  matched: boolean;
}

export interface ChoroplethMapChartContext extends BaseChartContext {
  chartType: "choropleth-map-chart";
  projection: string;
  stats: {
    featureCount: number;
    matchedCount: number;
    unmatchedCount: number;
    /** [min, max] over matched rows with a finite `value`; null when none */
    valueDomain: [number, number] | null;
    /** The matched region with the smallest `value`; null when none. */
    min: { id: string; label: string; value: number } | null;
    /** The matched region with the largest `value`; null when none. */
    max: { id: string; label: string; value: number } | null;
  };
  regions: ChoroplethRegionContext[];
}

// ---- SymbolMapChart (geo, force-de-overlapped bubble map) ----
// Migration target: legacy sdg-trade MapSymbolForce (Chart.js + ForceNode.js) - a
// dot-only force-de-overlapped bubble map. Consumers supply lng/lat per item (no
// bundled coordinate table, unlike the legacy chart's CSV); an OPTIONAL
// `geography` backdrop (new capability, absent from the legacy chart) reuses
// ChoroplethMapChart's GeoFeatureItem/projection dispatch to draw a muted
// landmass layer behind the symbols.

/** One symbol on the map. `value` sizes the primary (outer) circle; the optional
 * `valueSecond` draws a concentric second circle (ported from the legacy
 * ForceNode's `radiusSecond` ring - typically a sub-metric of `value`, e.g. "of
 * which"). */
export interface SymbolMapDataItem {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Stable identifier; also the de-overlap force simulation's node key. */
  id: string;
  /** Display label - drives the colour (via colorsMapping/colors), the tooltip heading, and the in-circle text. */
  label: string;
  /** Longitude in degrees ([-180, 180]). */
  lng: number;
  /** Latitude in degrees ([-90, 90]). */
  lat: number;
  /** Primary value; sets the outer circle's radius (via `radiusRange`) and, with
   * `colorScale`, the colour. OMIT it for a located item with no value: the item is
   * painted `noDataColor`, excluded from the colour scale and the radius domain, drawn at
   * the minimum radius (the tile radius in honeycomb mode) and never reserves a
   * honeycomb cell. */
  value?: number;
  /** Optional secondary value, drawn as a concentric second circle inside (or
   * outside, if larger than `value`) the primary one - the legacy chart's
   * `radiusSecond` ring. */
  valueSecond?: number;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color?: string;
  /** Pixel nudge applied AFTER projection and BEFORE layout (all positionModes) -
   * e.g. to pull a small country's tile out from under a large neighbour before
   * the honeycomb snap decides its cell. */
  offset?: { dx: number; dy: number };
}

/** A decorative pin drawn above the symbols at a lng/lat, or on a tile when `tile` names one
 * (e.g. a home location). Not laid out, not hit-tested, no tooltip; style via
 * `.symbol-map-marker`. */
export interface SymbolMapMarker {
  /** Stable id (default `marker-<index>`); surfaces in the context. */
  id?: string;
  lng: number;
  lat: number;
  /** Put the pin on a tile instead of at lng/lat: the tile's `id` (checked first) or
   * `label`. The pin follows the tile wherever the layout placed it (honeycomb tiles can
   * sit off their true position). Falls back to `lng`/`lat` when no laid-out tile matches. */
  tile?: string;
  /** Accessible name / `data-label`; not rendered as text. */
  label?: string;
  /** Fill (default "#333"). */
  color?: string;
  /** Rendered height in px (default 24); the path is scaled uniformly. */
  size?: number;
  /** Custom SVG path (e.g. an icon library glyph) replacing the built-in map pin.
   * Its box is `pathSize`; the box's bottom-centre is anchored on the point. */
  path?: string;
  /** Width/height of the `path` coordinate box (default [24, 24]). */
  pathSize?: [number, number];
}

export interface SymbolMapChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of symbols; each supplies its own lng/lat (core bundles no coordinate table). */
  dataSet: SymbolMapDataItem[];
  /** OPTIONAL muted backdrop landmass (new capability - the legacy chart never drew
   * one). A full GeoJSON FeatureCollection or a pre-normalized `GeoFeatureItem[]`,
   * same contract as `ChoroplethMapChartProps.geography`. Omit for the legacy
   * chart's dot-only look (the default). */
  geography?: GeoJSON.FeatureCollection | GeoFeatureItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for the title */
  margin?: Margin;
  /** d3-geo / d3-geo-projection projection (default "geoMercator", matching the
   * legacy chart). With no `geography`, the projection is used UNTUNED (bare
   * `factory()`, no translate/scale/rotate/center) and the projected point extent
   * is rescaled to fill the plot - see the chart's docs page. With `geography`
   * supplied, the SAME tuned dispatch as ChoroplethMapChart is used instead, so
   * the backdrop and the symbols share one consistent geographic framing. */
  projection?: GeoProjectionName;
  /** Fine-tunes the projection; only consulted when `geography` is supplied (see `projection`). */
  projectionConfig?: GeoProjectionConfig;
  /** [min, max] circle radius in px (default [3, 70], the legacy `circleRange`).
   * Mapped from the value domain via `buildSymbolMapRadiusScale`, whose domain
   * is the TRUE combined extent of every item's `value` and `valueSecond` -
   * DELIBERATELY NOT legacy Chart.js's own domain formula, which was defective
   * (`[min(primaryMin, secondaryMax), max(primaryMin, secondaryMax)]` silently
   * drops the primary max and secondary min). Relative circle sizes will differ
   * from the legacy chart whenever `value` and `valueSecond` ranges diverge -
   * see `symbolMap/scales.ts`'s `buildSymbolMapRadiusScale` for the worked
   * example and the pinned regression test. */
  radiusRange?: [number, number];
  /** Hides items whose RAW `value` is <= this threshold (and, when `valueSecond`
   * is set, whose `valueSecond` is also < this threshold) BEFORE the force layout
   * runs - ported from the legacy chart's own filter, which compares the raw
   * value/valueSecond, not the scaled radius. Omit to show every located item. */
  radiusVisibleMin?: number;
  /** How symbols are placed: "force" (default) runs a one-shot de-overlap simulation that
   * pulls colliding circles apart, while "precise" keeps every symbol at its exact
   * projected lng/lat (overlaps allowed).
   * - "force": a one-shot de-overlap simulation pulls colliding circles apart -
   *   readable for dense data, but symbols DRIFT from their true lng/lat (on
   *   small plots the drift can be large). Avoid it when the audience will read
   *   exact geographic position off the chart: a symbol drawn over the wrong
   *   country is a cartographic-accuracy problem and can be politically sensitive.
   * - "precise": every symbol stays at its exact projected lng/lat; overlapping
   *   circles are allowed. Prefer this whenever a `geography` backdrop is shown,
   *   since a visible landmass invites reading positions literally. */
  positionMode?: "force" | "precise" | "honeycomb";
  /** Mark geometry: "circle" (default) or a "hexagon" whose CIRCUMRADIUS is the mark
   * radius - collision, hit-testing and label fitting stay circle-based on `radius`,
   * only the painted outline changes. Orientation follows `honeycomb.orientation`
   * (default "flat"). Pair with `positionMode: "honeycomb"` for tessellating tiles. */
  shape?: "circle" | "hexagon";
  /** Lattice settings for `positionMode: "honeycomb"`: tile circumradius in px
   * (default 11), gap between tile edges in px (default 2), and orientation
   * (default "flat" = a flat edge on top, columns offset; "pointy" = a vertex on
   * top, rows offset). Also sets the hexagon outline orientation for `shape`.
   * - `placement` (default "first"): how a crowded cell is shared. "first" resolves
   *   collisions in `dataSet` order with a fixed ring walk (stable, but a displaced tile
   *   can land on the wrong side of its neighbours). "geographic" keeps neighbours in
   *   their real order: the tile nearest a cell's centre keeps it, a displaced tile takes
   *   the free cell nearest its true position, and a repair pass swaps or nudges
   *   neighbours that read east-for-west or north-for-south. Independent of `dataSet`
   *   order; the neighbouring pairs still in the wrong order are counted in
   *   `stats.outOfOrderCount` (measured for every placement) and, with "geographic" only,
   *   reported as a `layout-out-of-order` warning.
   * - `reserve` (default "valued"): which tiles claim a cell. "valued" = only tiles with a
   *   `value` (no-data tiles never push real data around); "all" = every tile, so the
   *   layout does not change when the values do (a map that switches between products
   *   or years). Tiles removed by `disabledItems` or `radiusVisibleMin` take no part in
   *   the layout either way. */
  honeycomb?: {
    radius?: number;
    gap?: number;
    orientation?: "flat" | "pointy";
    placement?: "first" | "geographic";
    reserve?: "valued" | "all";
  };
  /** How the chart fits its container (default "none").
   * - "none": the chart is drawn at exactly `width` x `height` pixels (today).
   * - "width": the chart is LAID OUT once at `width` x `height` (the design size) and the
   *   drawing is scaled to the container's width, keeping the aspect ratio, never larger than
   *   `width`. Positions do not change when the window resizes - useful for a tile map whose
   *   honeycomb layout should not reshuffle with the screen size. The svg renderer uses a
   *   `viewBox`; canvas and webgpu scale their layer and map the pointer back to design
   *   coordinates. The tooltip stays at screen size next to the cursor. */
  fit?: "none" | "width";
  /** Value-driven colour encoding: a resolved hex `range` keyed to a numeric `domain`,
   * built into a d3 `scaleThreshold` (values outside the domain clamp to the first/last
   * colour). Precedence: `colorsMapping[label]` > `colorScale(value)` > the item's `color`
   * > the palette. Same contract as ChoroplethMapChart's `colorScale`. With a colorScale
   * the colour IS the encoding, so marks paint at full opacity (the legacy value->alpha
   * ramp applies only without one). */
  colorScale?: { domain: number[]; range: string[] };
  /** Fill for items without a `value` (default `#d2d7dd`, ChoroplethMap's no-data grey).
   * Pass "transparent" to hide them while keeping their tooltip target. */
  noDataColor?: string;
  /** Decorative pins drawn above the symbols (a home location, an office). Anchored
   * tip-down at the projected lng/lat; never laid out or hit-tested; no tooltip.
   * Built-in map-pin glyph, or pass your own `path` + `pathSize`. */
  markers?: SymbolMapMarker[];
  /** Fill for the optional backdrop `geography` (default `#eef1f5`, a muted neutral). */
  geographyColor?: string;
  /** Border colour for the optional backdrop `geography` (default `#d7dce3`). */
  strokeColor?: string;
  /** Border width for the optional backdrop `geography`, in px (default 1). */
  strokeWidth?: number;
  /** Categorical palette for labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Draw a fitted label inside each circle when it is large enough (default true). */
  showLabels?: boolean;
  /** Labels to emphasise; all other symbols dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from the layout entirely */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way. "webgpu" DELEGATES to the canvas 2D renderer (same rationale as ChoroplethMapChart's renderWebgpu.ts) rather than tessellating the optional backdrop's arbitrary polygons on the GPU. */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Loading overlay (stale symbols hidden while true) */
  isLoading?: boolean;
  /** No-data predicate/flag; default = empty dataSet */
  isNodata?: boolean | ((dataSet: SymbolMapDataItem[] | null | undefined) => boolean);
  /** Text for the built-in no-data overlay */
  noDataLabel?: string;
  /** Set by a framework wrapper passing its own overlay node - suppresses the default overlay */
  suppressDefaultOverlay?: boolean;
  /** Formats the tooltip for a hovered symbol. */
  tooltipFormatter?: (d: SymbolMapDataItem) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (missing/invalid coordinates, negative
   * values, duplicate ids) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface SymbolMapSymbolContext {
  id: string;
  label: string;
  value: number;
  valueSecond: number | null;
  radius: number;
  radiusSecond: number | null;
  color: string;
  /** Plot-space centre after layout (px, relative to the plot origin) - lets a
   * consumer overlay its own annotations without re-deriving the projection. */
  x: number;
  y: number;
  /** False for an item without a `value` (painted `noDataColor`). */
  hasValue: boolean;
}

export interface SymbolMapChartContext extends BaseChartContext {
  chartType: "symbol-map-chart";
  projection: string;
  stats: {
    /** Items with valid lng/lat, before the `radiusVisibleMin` filter. */
    locatedCount: number;
    /** Items actually simulated/drawn (located AND passing `radiusVisibleMin`). */
    visibleCount: number;
    /** located - visible, i.e. hidden by `radiusVisibleMin`. */
    hiddenCount: number;
    /** Items dropped for missing/invalid lng/lat (see `symbolMapWarnings.ts`). */
    invalidCount: number;
    /** [min, max] over every visible item's `value`; null when none. */
    valueDomain: [number, number] | null;
    /** The visible symbol with the smallest `value`; null when none. */
    min: { id: string; label: string; value: number } | null;
    /** The visible symbol with the largest `value`; null when none. */
    max: { id: string; label: string; value: number } | null;
    /** Visible items without a `value` (painted `noDataColor`). */
    noValueCount: number;
    /** Honeycomb only: reserving tiles placed in a cell other than their nearest one (0
     * otherwise). */
    displacedCount: number;
    /** Honeycomb only: neighbouring tile pairs in the wrong order (0 otherwise). Measured for
     * every placement; under "geographic" this is what is left after repair. The
     * `layout-out-of-order` warning fires only for "geographic". */
    outOfOrderCount: number;
  };
  symbols: SymbolMapSymbolContext[];
  /** Effective mark shape and placement mode. */
  shape: "circle" | "hexagon";
  positionMode: "force" | "precise" | "honeycomb";
  /** Echo of the `colorScale` prop so a consumer can draw a matching legend. */
  colorScale?: { domain: number[]; range: string[] };
  /** Marker pins that were placed (dropped ones - unprojectable lng/lat - are absent). */
  markers: Array<{ id: string; label: string; lng: number; lat: number }>;
}

// ---- RadarChart (polar) ----

export interface RadarDataItem {
  /** Optional period tag (e.g. "2021") for the opt-in `timeline` playback. Named
   * `period` (not `date`) because this chart already uses `date` for another
   * meaning. Ignored when `timeline` is unset. */
  period?: number | string;
  /** Series name; drives the colour mapping, legend, data-label, and tooltip heading */
  label: string;
  /** Optional explicit colour for this series; otherwise resolved from colorsMapping or the palette */
  color?: string;
  /** one value per axis, aligned to `axes` by index. `null` = the axis is absent from
   *  the data → its pole is SKIPPED (legacy parity), not drawn at the centre. */
  values: Array<number | null>;
  /** Visually dim this series (e.g. a non-current period); composes with highlightItems. */
  dimmed?: boolean;
  /** Legacy input shape: {date,value} per pole. When `values` is absent the engine
   *  derives it by matching each axis label to a `data[].date`. */
  data?: Array<{ date: string; value: number | null }>;
}

export interface RadarChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the
   * period tags in the data, with a headless controller (`chart.timeline()`)
   * plus the built-in play button + scrubber. Values tween between periods
   * unless `interpolate: false`. Off by default; wins over `progressiveDraw`
   * when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of polygon series to plot, one closed shape per item drawn over the shared polar grid */
  series: RadarDataItem[];
  /** spoke labels (the radial axes). Optional when `poles.labels` is supplied (legacy compat). */
  axes?: string[];
  /** Legacy pole config; `poles.labels` are used as the axes when `axes` is omitted. */
  poles?: { labels: string[]; domain?: number[]; range?: number[] };
  /** Stroke-only when false (no polygon fill); default true (fill at fillOpacity). */
  showFilled?: boolean;
  /** Fill the DIMMED (e.g. non-current) polygons as a soft background; default true.
   *  Set false for stroke-only dimmed paths when the fill obscures the active path. */
  showDimmedFill?: boolean;
  /** Formats each ring's value label (the radial scale). */
  radialLabelFormatter?: (value: number) => string;
  /** Formats each spoke (pole) label. */
  poleLabelFormatter?: (axis: string) => string;
  /** Inline style merged onto the tooltip container div. */
  tooltipContainerStyle?: Record<string, string | number>;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on series; default = empty series. */
  isNodata?: boolean | ((dataSet: RadarDataItem[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Value mapped to the outer ring (full radius), shared by every spoke; defaults to the largest value across all series and axes (or 1 when all are zero) */
  maxValue?: number;
  /** Round the default outer ring UP to the last "nice" tick of [0, data max]
   * (d3-array `tickStep`: 1/2/5 x 10^n steps), so the outer ring label reads 80
   * or 1 400 000 instead of 73 or 1 234 567. `true` uses `rings` as the tick
   * count; a number sets the tick count itself (e.g. 5). A max already on a tick
   * stays put. Only applies while `maxValue` is unset (an explicit `maxValue`
   * always wins); all-zero or negative data keeps the default outer ring of 1.
   * Inner rings are equal fractions of the nice max, so they are round only when
   * it divides evenly by `rings`. The context `maxValue` reports the rounded
   * value. Default false: the outer ring is the raw data max. */
  niceMaxValue?: boolean | number;
  /** number of concentric grid rings (default 4). */
  rings?: number;
  /** polygon fill opacity (default 0.2). */
  fillOpacity?: number;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted).
   *  In canvas mode the datum also carries `date` (the hovered pole's axis label). */
  tooltipFormatter?: (item: RadarDataItem & { date?: string }) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface RadarSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** axis label -> value. */
  byAxis: Array<{ axis: string; value: number }>;
  total: number;
  /** axis with the largest value. */
  peakAxis: string | null;
}

export interface RadarChartContext extends BaseChartContext {
  chartType: "radar-chart";
  axes: string[];
  /** Value at the outer ring as drawn: `maxValue` when set, else the data max
   * (rounded up to a nice tick under `niceMaxValue`), else 1; rounded to 2 decimals. */
  maxValue: number;
  series: RadarSeriesContext[];
  stats: { seriesCount: number; axisCount: number };
}

/** Discriminated union of every chart's context, keyed on `chartType`. */
// ---- FanChart (forecast fan: a line + dashed median + nested confidence bands) ----
// Composes the Line + Range primitives (no bespoke geometry): the `series` is a
// LineChart series (history `certainty:true`, forecast median `certainty:false` →
// dashed), and `bands` are RangeChart valueMin..valueMax bands drawn underneath with
// graduated opacity. Same prop surface as LineChart so it feels familiar.

/** One nested confidence band of a fan (e.g. the 80% interval). */
export interface FanBand {
  /** confidence level in (0,1), e.g. 0.8. */
  level: number;
  /** Per-x band extents (valueMin..valueMax, optional valueMedium) defining this confidence interval over time */
  series: RangeDataPoint[];
}

export interface FanDataItem {
  /** Series name; drives the colour mapping, line, band fills, and tooltip heading */
  label: string;
  /** Optional explicit colour shared by this series' line and all its bands; otherwise resolved from colorsMapping or the palette */
  color?: string;
  /** the line: history (certainty:true) then forecast median (certainty:false). */
  series: DataPoint[];
  /** nested confidence bands; engine draws widest-first so narrower sit on top. */
  bands: FanBand[];
}

export interface FanChartProps {
  /** Opt-in "play through years" (cumulative): the marks draw UP TO the active
   * period and extend as the timeline steps; `interpolate` sweeps smoothly
   * between years, `false` jump-cuts. Headless controller via `chart.timeline()`
   * plus the built-in play button + scrubber. Off by default; wins over
   * `progressiveDraw` when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Array of forecast series, each a median line plus its nested confidence bands */
  dataSet: FanDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Fixed [min, max] for the y-axis; when omitted the domain auto-fits the line plus the widest band extents */
  yAxisDomain?: [number, number];
  /** How x values are parsed and formatted: yearly dates, monthly dates, or plain numbers */
  xAxisDataType?: XaxisDataType;
  /** Formats an x tick value into its display label */
  xAxisFormat?: (d: number | string) => string;
  /** Formats a y tick value into its display label */
  yAxisFormat?: (d: number | string) => string;
  /** Approximate number of axis ticks to generate */
  ticks?: number;
  /** Explicit tick values, overriding the generated ones */
  tickValues?: Array<number | Date>;
  /** Line interpolation: curveLinear, curveMonotoneX, or curveBumpX */
  curve?: CurveType;
  /** band fill opacity for the widest band (narrower bands scale up from here). */
  fillOpacity?: number;
  /** shade the forecast region (from the last solid point to the end). Default true. */
  forecastZone?: boolean;
  /** Draw a marker at each median data point (default false) */
  showDataPoints?: boolean;
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Custom HTML for the tooltip (DOMPurify-sanitized; may include `<a href>` links). */
  tooltipFormatter?: (item: FanDataItem, lastPoint: DataPoint | null) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface FanSeriesContext {
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  pointCount: number;
  /** count of solid (certainty:true) history points. */
  historyCount: number;
  /** count of dashed (certainty:false) forecast points. */
  forecastCount: number;
  /** x of the first predicted point (where history ends and the forecast begins), or null. */
  forecastStart: number | string | null;
  /** last median point (the end of the forecast). */
  last: { x: number | string; y: number } | null;
  /** confidence levels present, ascending. */
  bandLevels: number[];
  /** band half-width at the final forecast point for the widest level, or null. */
  finalUncertainty: number | null;
}

export interface FanChartContext extends BaseChartContext {
  chartType: "fan-chart";
  xAxis: { type: XaxisDataType; domain: [number, number] };
  yAxis: { domain: [number, number] };
  series: FanSeriesContext[];
  stats: { seriesCount: number; forecastHorizon: number };
}

// ---- TreemapChart (hierarchical squarified tiling; optional two-part split per leaf) ----
// Each leaf's rect is sized by `value`; an optional `partial` sub-value splits the rect into a
// solid primary part (width = partial/value) and a lighter remainder. The two parts are named by a
// configurable `splitLabels` (e.g. ["Realized","Untapped"]) - nothing here hardcodes domain words.
// Parents render as padded containers with a header label. Generic "part-of-a-total in a tile".

/**
 * Config for `TreemapChartProps["tileValueLabels"]`. See that prop's JSDoc
 * for the full formatting/gating contract.
 */
export interface TreemapTileValueLabelsConfig {
  /** Formats the second-line text; default: `"{value} ({pct}%)"`, where
   * `value` uses `valueFormatter` (or the locale number formatter) and `pct`
   * is `Math.round(fractionOfTotal * 100)`. `fractionOfTotal` is the leaf's
   * share of the WHOLE dataset's grand total (sum of every leaf's `value`),
   * not just its siblings. */
  formatter?: (value: number, fractionOfTotal: number, d: TreemapLeafContext) => string;
}

export interface TreemapNode {
  /** Optional period tag on ROOT-LEVEL nodes (e.g. "2021"): a year's snapshot of
   * the opt-in `timeline` playback is the root nodes sharing that date. Children
   * need no dates. Ignored when `timeline` is unset. */
  date?: number | string;
  /** Node name (drives data-label, the colour group, legend, and the leaf label). */
  label: string;
  /** Optional identifier carried through to the leaf context and tooltip */
  code?: string;
  /** Leaf size; for a parent the value is derived as the sum of its children. */
  value?: number;
  /** Emphasized sub-portion of a leaf (0..value); remainder = value - partial. Omit for single-fill. */
  partial?: number;
  /** Optional explicit colour; on a top-level node it seeds the colour for that whole group */
  color?: string;
  /** Child nodes making this a parent (container) tile; presence of any children makes the chart nested */
  children?: TreemapNode[];
}

export interface TreemapChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the
   * period tags in the data, with a headless controller (`chart.timeline()`)
   * plus the built-in play button + scrubber. Values tween between periods
   * unless `interpolate: false`. Off by default; wins over `progressiveDraw`
   * when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Forest of nodes (each a leaf or a parent with children) sized by value and tiled to fill the area */
  dataSet: TreemapNode[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Gap between sibling tiles in px (default 1). */
  paddingInner?: number;
  /** Header strip height (px) reserved on parent tiles for their label in nested mode (default 18). */
  paddingTop?: number;
  /** Layout algorithm: "squarify" (treemap, default), "stack" (single-column, mobile-friendly),
   * or "auto" (stack below `stackBreakpoint` width). */
  layout?: "squarify" | "stack" | "auto";
  /** Width (px) below which `layout: "auto"` switches to the stack layout (default 480). */
  stackBreakpoint?: number;
  /** Names of the two split parts (default ["Filled","Remaining"]). */
  splitLabels?: [string, string];
  /** Apparent colour strength of the remainder/untapped segment in [0,1] (default 0.35).
   * Rendered as the solid colour under a white veil, so it reads as a lighter tint of the
   * same hue on any background (light or dark) rather than depending on the backdrop. */
  splitOpacity?: number;
  /** Corner radius of every tile in px (default 1, or the app-wide
   * `setMichiVzDefaults({ tileRadius })`). Clamped to half a tile's width or
   * height, the same in svg, canvas and webgpu. */
  tileRadius?: number;
  /** Render the primary/remainder split. Defaults to auto-on when any leaf carries `partial`. */
  showSplit?: boolean;
  /** Render a 2-swatch split legend (uses splitLabels). */
  showLegend?: boolean;
  /** Floor each leaf's tiling area to this percent of the largest leaf, so tiny tiles stay visible. */
  minTileShare?: number;
  /** Keep only the top-N leaves by value. */
  filter?: { limit: number; sortingDir: "asc" | "desc" };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on dataSet; default = empty dataSet. */
  isNodata?: boolean | ((dataSet: TreemapNode[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Formats numeric values shown in the default tooltip (defaults to a locale number formatter) */
  valueFormatter?: (n: number) => string;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (leaf: TreemapLeafContext) => string;
  /**
   * Render each tile's value (+ share of the dataset total) as a SECOND line
   * under the existing name label. Omitted, or `false`, is a byte-for-byte
   * no-op - zero extra DOM, default off.
   *
   * Gated by the SAME tile-size fitting logic this chart already uses: a
   * tile must qualify for its name label at all (`h >= 24 && w >= 30`, see
   * `renderTreemapSvg` in `treemapChart/renderSvg.ts`) AND meet the larger
   * threshold this chart already reserves for a second line - the exact same
   * `w >= 48 && h >= 34` gate the split "percent of leaf" second line already
   * uses right below it. Reused verbatim, not reinvented: two text lines
   * need more room than one, and this chart had already made that call once.
   *
   * Ported from the legacy sdg-trade TreemapChart
   * (`components/Charts/TreemapChart/Chart.js`), which shows
   * `{formattedValue} ({formattedShare})` as a second line only when
   * `leafWidth > 80 && leafHeight > 70` px (a name-only line renders down to
   * `leafWidth >= 60 && leafHeight >= 40`; nothing smaller than that). This
   * port reuses this library's OWN, already-shipped thresholds instead of
   * copying the legacy's exact pixel cutoffs (a different tile-padding/
   * font-size baseline) - the requirement is "size-gating exists and reuses
   * the chart's existing mechanism", not byte-identical legacy pixels.
   */
  tileValueLabels?: boolean | TreemapTileValueLabelsConfig;
  /** Called when a leaf tile is clicked (SVG, canvas and webgpu renderers alike) with the
   * same `TreemapLeafContext` the tooltip formatter receives, plus the native event. The
   * click still pins the tooltip; use this for navigation / selection in the consumer. */
  onTileClick?: (leaf: TreemapLeafContext, event: MouseEvent) => void;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface TreemapLeafContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** Path from the top-level group to this leaf, e.g. ["Sectors","Coffee"]. */
  path: string[];
  value: number;
  partial: number | null;
  remainder: number | null;
  /** partial / value in [0,1], or null when there's no split. */
  partialPct: number | null;
}

export interface TreemapChartContext extends BaseChartContext {
  chartType: "treemap-chart";
  /** The layout actually used to place the tiles (after resolving "auto"). */
  layout: "squarify" | "stack";
  splitLabels: [string, string];
  leaves: TreemapLeafContext[];
  /** Maximum nesting depth (1 = flat). */
  depth: number;
  stats: {
    leafCount: number;
    grandTotal: number;
    totalPartial: number | null;
    totalRemainder: number | null;
    largestLeaf: { label: string; value: number } | null;
    /** Leaf with the biggest remainder (e.g. the largest untapped opportunity). */
    largestRemainder: { label: string; remainder: number } | null;
  };
}

// ---- PieChart (pie + donut) ----
// One engine renders both: `innerRadiusRatio` 0 = solid pie, >0 = donut hole as a
// fraction of the outer radius. Slices are sized by value (a part-of-a-whole share).

export interface PieDataItem {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Slice name (drives data-label, the colour, the legend, and the label). */
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Slice size (>= 0; negatives/non-finite are clamped to 0). */
  value: number;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color?: string;
}

export interface PieChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of slices; each value becomes a wedge sized by its share of the total */
  dataSet: PieDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** 0 = full pie (default); (0,1) = donut hole as a fraction of the outer radius. */
  innerRadiusRatio?: number;
  /** Gap between slices in radians (default 0). */
  padAngle?: number;
  /** Corner radius on the arcs in px (default 0). */
  cornerRadius?: number;
  /** Sort slices by value descending (default true); false keeps data order. */
  sortByValue?: boolean;
  /** Draw the % label inside each slice when it is large enough (default true). */
  showLabels?: boolean;
  /** Render a swatch+label legend below the chart (default false). */
  showLegend?: boolean;
  /** Keep only the top-N slices by value. */
  filter?: { limit: number; sortingDir: "asc" | "desc" };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Formats a numeric value for labels and tooltips */
  valueFormatter?: (n: number) => string;
  /** Returns custom tooltip HTML for a hovered datum (sanitized before it is inserted) */
  tooltipFormatter?: (slice: PieSliceContext) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface PieSliceContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  value: number;
  /** value / total in [0,1]. */
  share: number;
  /** Radians, clockwise from 12 o'clock. */
  startAngle: number;
  endAngle: number;
}

export interface PieChartContext extends BaseChartContext {
  chartType: "pie-chart";
  /** "pie" when innerRadiusRatio === 0, else "donut". */
  mode: "pie" | "donut";
  innerRadiusRatio: number;
  slices: PieSliceContext[];
  stats: {
    sliceCount: number;
    total: number;
    largestSlice: { label: string; value: number; share: number } | null;
  };
}

// ---- GaugeChart (concentric ring gauge) ----
// One ring per dataSet item, outer to inner. Each ring sweeps value/max of a
// full circle clockwise from `startAngle` over a background track; a ring with
// value null renders the track only ("no data" without hiding the gauge).
// Hovering a ring activates it (emphasis + the optional built-in centre label);
// `defaultActive` picks the resting ring.

/** One concentric ring of a GaugeChart. */
export interface GaugeRingDatum {
  /** Ring name; drives the legend, colour resolution, and the data-label CSS hook */
  label: string;
  /** Ring value in [0, max]; null/undefined draws the background track only */
  value: number | null;
  /** Optional explicit arc colour overriding the generated palette colour */
  color?: string;
  /** Optional per-ring track colour overriding the chart-level `trackColor` */
  trackColor?: string;
  /** Optional stable identifier carried into the context, not displayed */
  code?: string;
  /** Multi-stop colour ramp for THIS ring's arc, overriding `color` and the chart-level
   * `gradient`. See `GaugeChartProps.gradient` for the anchoring rule. */
  gradient?: string[];
}

/** A reference tick drawn on the OUTER ring of a GaugeChart (see `GaugeChartProps.ticks`). */
export interface GaugeTick {
  /** Position on the value scale; clamped into [min, max] with a warning. */
  value: number;
  /** Caption line above the value, consumer-translated (e.g. "AVG"). Omit for value only. */
  label?: string;
  /** Value line; defaults to `valueFormatter(value)`. An empty string suppresses it. */
  valueLabel?: string;
  /** Tick line colour (default "#9ea3ae"). */
  color?: string;
}

/** Caption + value text under one end of a partial-sweep gauge (see `GaugeChartProps.endLabels`). */
export interface GaugeEndLabel {
  /** Caption line, consumer-translated (e.g. "MIN"). */
  label?: string;
  /** Value line; defaults to `valueFormatter(min)` or `valueFormatter(max)`. An empty
   *  string suppresses it. */
  valueLabel?: string;
}

/** One annotation under the pointer (see `GaugeChartProps.annotationTooltipFormatter`). */
export interface GaugeAnnotationContext {
  /** Which annotation the pointer is over. */
  kind: "marker" | "tick" | "endLabel";
  /** "min" or "max" for an end label; null for a tick or a marker. */
  end: "min" | "max" | null;
  /** Position on the scale: a tick's clamped value, the scale end for an end label, or
   *  the ring's clamped value for a marker. */
  value: number;
  /** Caption as drawn ("AVG", "MIN"), when the consumer gave one. */
  label?: string;
  /** Value line as drawn ("$8.4 k"), when one is shown. */
  valueLabel?: string;
  /** The ring a marker belongs to. null for ticks and end labels, which describe the
   *  SCALE rather than any one ring. */
  ring: GaugeRingContext | null;
  /** Position within its own kind; ticks keep the order the consumer gave. */
  index: number;
}

/** Styling for the marker drawn at each ring's value (see `GaugeChartProps.valueMarker`). */
export interface GaugeValueMarker {
  /** Circle radius in px (default 8). */
  radius?: number;
  /** Circle fill; default = the ring's resolved arc colour. */
  fill?: string;
  /** Circle outline colour (default "#fff"). */
  stroke?: string;
  /** Circle outline width in px (default 2.5). */
  strokeWidth?: number;
  /** Radial tick line through the marker. `false` removes it; an object overrides the
   *  defaults (length 20px, colour "#1a1a1a", width 1.5). Default true. */
  tick?: boolean | { length?: number; color?: string; width?: number };
}

/** Active-ring emphasis applied on hover (and to the `defaultActive` ring). */
export interface GaugeActiveStyle {
  /** Arc opacity while active (default 1). */
  opacity?: number;
  /** Track opacity while active (default: the ring's base track opacity). */
  trackOpacity?: number;
}

export interface GaugeRingContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Resolved arc colour */
  color: string;
  /** Clamped ring value, or null when the ring has no data */
  value: number | null;
  /** value / max in [0,1], or null when the ring has no data */
  fraction: number | null;
  /** Ring position in dataSet order: 0 = outermost */
  index: number;
}

export interface GaugeChartProps {
  /** Rings, OUTER to INNER; each sweeps value/max of the circle over a track */
  dataSet: GaugeRingDatum[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px); default 8 (36 top with a title) */
  margin?: Margin;
  /** Value corresponding to a full sweep - the entire `sweepAngle` (360° by default; e.g.
   * with `sweepAngle: 180`, `value === max` fills the whole half) (default 100). */
  max?: number;
  /** Value at the START of the sweep (default 0). A ring maps
   *  `(value - min) / (max - min)` onto the sweep and values are clamped into
   *  [min, max]. When `max <= min` the chart warns and falls back to 0..max, so
   *  bounds computed from data that collapses never yield an empty or reversed
   *  gauge. */
  min?: number;
  /** Ring stroke thickness in px (default 18). */
  ringThickness?: number;
  /** Gap between adjacent rings in px (default 2). */
  ringGap?: number;
  /** Outermost ring's outer edge radius in px; default fills the plot box. */
  outerRadius?: number;
  /** Arc start angle in degrees, 0 = 12 o'clock, positive clockwise (default 0). */
  startAngle?: number;
  /** Angular extent of the gauge in degrees, clockwise from `startAngle` (default 360 = a
   * full ring). 180 with `startAngle: -90` gives the classic half gauge. Both the track and
   * the value arc span this range, and a ring's value is measured against it: at
   * `sweepAngle: 180`, `value === max` fills the whole half. Clamped to (0, 360]: an
   * unset, zero, or negative value falls back to a full 360° ring, NOT an empty gauge -
   * a consumer computing `sweepAngle` from a ratio that can hit 0 gets a full circle. */
  sweepAngle?: number;
  /** Fit the layout to the SWEPT arc instead of the full circle: the outer
   *  radius grows until the arc's bounding box fills the plot, the box is
   *  centred, and the centre readout anchors to the box's middle (inside a
   *  half gauge, above its baseline). While `ticks` or `endLabels` are present
   *  a 36px band is reserved on every side for them. An explicit `outerRadius`
   *  still wins; only the placement is fitted. On a full 360° ring only the
   *  reserve for ticks applies (end labels are skipped there). Default false. */
  sweepFit?: boolean;
  /** Reference ticks on the OUTER ring: a short radial line just outside the
   *  arc plus a two-line label (caption over value) further out. Values are
   *  clamped into [min, max] with a warning; order is irrelevant. Ticks
   *  describe the scale, so a multi-ring gauge draws them once. */
  ticks?: GaugeTick[];
  /** Labels under the two ends of a PARTIAL sweep: min at the start end, max at
   *  the end. `true` draws only the formatted values; the object form adds
   *  captions. Ignored with a warning on a full 360° ring, where both ends
   *  coincide. */
  endLabels?: boolean | { min?: GaugeEndLabel; max?: GaugeEndLabel };
  /** Marker at each ring's value: a circle on the arc centreline with a radial
   *  tick through it, filled with the ring's colour. Rings whose value is null
   *  get no marker. `true` uses the defaults in `GaugeValueMarker`. */
  valueMarker?: boolean | GaugeValueMarker;
  /** Multi-stop colour ramp for every ring's arc, as a LINEAR gradient across the plot box
   * (evenly spaced stops). A ring's own `gradient` wins. The ramp is anchored to the FULL
   * sweep, not the drawn portion, so a half-full gauge shows the first half of the ramp
   * rather than the whole ramp compressed. Overrides the resolved solid colour. */
  gradient?: string[];
  /** Round the arc ends (default false = square caps). */
  roundedCaps?: boolean;
  /** Arc opacity per ring, outer→inner; a single number applies to every ring (default 1). */
  ringOpacity?: number | number[];
  /** Track colour(s) behind the arcs, outer→inner; per-ring `trackColor` wins (default "#00000014"). */
  trackColor?: string | string[];
  /** Track opacity per ring, outer→inner (default 1). */
  trackOpacity?: number | number[];
  /** The ring active when nothing is hovered: a dataSet index, "inner"/"outer",
   * or null for none (default "inner"). */
  defaultActive?: number | "inner" | "outer" | null;
  /** Emphasis applied to the active ring (default { opacity: 1 }). */
  activeStyle?: GaugeActiveStyle;
  /** Draw the built-in centre label: active ring's name + formatted value (default true).
   * Turn off to render your own centre overlay (drive it via onHighlightItem). */
  showCenterLabel?: boolean;
  /** Custom centre HTML for the active ring (sanitized before insertion); wins
   * over the default label+value markup. Receives null when no ring is active. */
  centerContent?: (ring: GaugeRingContext | null) => string;
  /** Formats a ring value for the centre label and tooltips (default `${v}%`). */
  valueFormatter?: (v: number) => string;
  /** Centre value text for an active ring with no data (default "n/a"). */
  noValueLabel?: string;
  /** Categorical palette for rings without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Labels to emphasise (active styling); others keep their base opacity */
  highlightItems?: string[];
  /** Labels to hide entirely (ring + track removed; remaining rings keep their radii order) */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas / WebGPU layer; getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so arc colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate opacity/arc changes with CSS transitions (SVG renderer; default true) */
  enableTransitions?: boolean;
  /** Font family for the title/centre label; sets the --michi-vz-font-family CSS var */
  fontFamily?: string;
  /** Show the loading overlay and skip the no-data check */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on dataSet; default = empty dataSet
   * (rings whose value is null still RENDER, as empty tracks). */
  isNodata?: boolean | ((dataSet: GaugeRingDatum[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Opt-in hover tooltip HTML for a ring (sanitized). Default: no tooltip - the
   * centre label is the built-in readout. */
  tooltipFormatter?: (ring: GaugeRingContext) => string;
  /** Opt-in hover tooltip HTML for ONE annotation - a value marker, a reference tick or
   *  an end label (sanitized). Default: none; the annotations are inert.
   *
   *  The drawn annotations take no pointer events, so this is resolved from geometry at
   *  the host level and behaves identically in the svg, canvas and webgpu renderers.
   *  Hovering an annotation does NOT change which ring is active, so the centre readout
   *  stays put while the reader inspects a reference value.
   *
   *  Return null or "" to show nothing for that annotation - a marker with no value never
   *  exists in the first place, while the scale's ticks and end labels stay hoverable. */
  annotationTooltipFormatter?: (annotation: GaugeAnnotationContext) => string | null;
  /** Called with the hovered ring's label (empty array on leave) */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (out-of-range values, duplicate labels, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface GaugeChartContext extends BaseChartContext {
  chartType: "gauge-chart";
  /** Value corresponding to a full sweep. */
  max: number;
  /** Value at the start of the sweep (0 unless `min` is set). */
  min: number;
  /** Rings in dataSet order (outer to inner). */
  rings: GaugeRingContext[];
  stats: {
    ringCount: number;
    /** Ring with the largest non-null value, or null when every ring is empty. */
    largestRing: { label: string; value: number } | null;
  };
}

// ---- BubbleChart (gravity-packed bubbles) ----
// Circles sized by value (area ∝ value) and clustered by a force simulation
// (gravity toward centre + collision), so they nestle together. Each bubble may
// carry an optional realized/untapped split drawn as a lighter outer veil.

export interface BubbleDataItem {
  /** Optional period tag (e.g. "2021" or 2021). Rows sharing a period form one
   * snapshot of the opt-in `timeline` playback; ignored when `timeline` is unset. */
  date?: number | string;
  /** Bubble name (drives data-label, the colour, the legend, and the label). */
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Bubble size (area ∝ value; >= 0). */
  value: number;
  /** Realized sub-portion in [0,value]; drawn as a solid core inside a lighter
   * veil. Omit for a single-fill bubble. */
  partial?: number;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color?: string;
}

export interface BubbleChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the distinct
   * per-row `date` values, with a headless controller (`chart.timeline()`) plus an
   * optional built-in play button + scrubber. Off by default; requires rows with
   * `date`. Values tween between periods unless `interpolate: false`. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Array of bubbles; each value sets the circle area (bubbles are gravity-packed into a cluster) */
  dataSet: BubbleDataItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Strength of the pull toward the centre in [0,1] (default 0.09) - higher =
   * tighter cluster ("suck together"). */
  gravity?: number;
  /** Many-body charge: negative repels, positive attracts (default 0). */
  chargeStrength?: number;
  /** Gap between packed circles in px (default 2). */
  padding?: number;
  /** Fraction of the plot area the bubbles should fill, in (0,1] (default 0.62). */
  fillRatio?: number;
  /** How the force layout settles: "sync" (default; identical layout every render,
   * blocks until settled) or "async" (the SAME deterministic settle, run in ~12ms
   * slices so thousands of bubbles never freeze the page; the loading overlay
   * shows while it runs). */
  layoutMode?: "sync" | "async";
  /** Force-simulation ticks to settle (default 400); fewer = faster but looser. */
  settleTicks?: number;
  /** Names of the two split parts (default ["Realized","Untapped"]). */
  splitLabels?: [string, string];
  /** Apparent colour strength of the untapped veil in [0,1] (default 0.35);
   * rendered as solid colour under a white veil so it reads as a lighter tint of
   * the same hue on any background. */
  splitOpacity?: number;
  /** Render the realized/untapped split. Defaults to auto-on when any item has `partial`. */
  showSplit?: boolean;
  /** Render a 2-swatch split legend (uses splitLabels). */
  showLegend?: boolean;
  /** Draw the label inside each bubble when it is large enough (default true). */
  showLabels?: boolean;
  /** Keep only the top-N bubbles by value. */
  filter?: { limit: number; sortingDir: "asc" | "desc" };
  /** Labels to emphasise; all other marks dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from scales/stacks */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Formats a numeric value for labels and tooltips */
  valueFormatter?: (n: number) => string;
  /** Returns custom tooltip HTML for a hovered datum/mark (sanitized before it is inserted) */
  tooltipFormatter?: (bubble: BubbleContext) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface BubbleContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  value: number;
  partial: number | null;
  remainder: number | null;
  /** partial / value in [0,1], or null when there's no split. */
  partialPct: number | null;
}

export interface BubbleChartContext extends BaseChartContext {
  chartType: "bubble-chart";
  splitLabels: [string, string];
  bubbles: BubbleContext[];
  stats: {
    bubbleCount: number;
    total: number;
    totalPartial: number | null;
    totalRemainder: number | null;
    largestBubble: { label: string; value: number } | null;
    /** Bubble with the biggest remainder (e.g. the largest untapped opportunity). */
    largestRemainder: { label: string; remainder: number } | null;
  };
}

// ---- SankeyChart (flow diagram) ----
// Nodes laid out in columns (left-to-right) with links whose width is proportional
// to the flow value, via d3-sankey. Generic "where does the flow go" diagram.

export interface SankeyNodeItem {
  /** Unique node id (links reference this). */
  id: string;
  /** Display label (defaults to id). */
  label?: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color?: string;
}

export interface SankeyLinkItem {
  /** Optional period tag (e.g. "2021"): a year's snapshot of the opt-in
   * `timeline` playback is the links sharing that date (nodes are shared across
   * years). Ignored when `timeline` is unset. */
  date?: number | string;
  /** Source node id. */
  source: string;
  /** Target node id. */
  target: string;
  /** Flow magnitude (> 0). */
  value: number;
}

export interface SankeyChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the
   * period tags in the data, with a headless controller (`chart.timeline()`)
   * plus the built-in play button + scrubber. Values tween between periods
   * unless `interpolate: false`. Off by default; wins over `progressiveDraw`
   * when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Flow nodes; each needs a unique id that links reference */
  nodes: SankeyNodeItem[];
  /** Directed flows between nodes (source -> target); band thickness is proportional to value */
  links: SankeyLinkItem[];
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for axes, titles, and labels */
  margin?: Margin;
  /** Categorical palette for series/labels without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map; takes precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Node rect width in px (default 18). */
  nodeWidth?: number;
  /** Vertical gap between nodes in a column in px (default 12). */
  nodePadding?: number;
  /** Corner radius of the node rects in px (default 2; 0 = square corners).
   * Clamped to half the node's shorter side. */
  nodeRadius?: number;
  /** Corner radius (px) of the filled flow ribbons where they meet the nodes
   * (default 2; 0 = sharp corners). Clamped to half the band's thickness. */
  linkRadius?: number;
  /** Colour links by their "source" (default) or "target" node. */
  linkColorMode?: "source" | "target";
  /** Link opacity in [0,1] (default 0.45). */
  linkOpacity?: number;
  /** Draw node labels (default true). */
  showLabels?: boolean;
  /** Node ids to highlight (links to/from a highlighted node stay lit). */
  highlightItems?: string[];
  /** Built-in hover emphasis, default false: hovering a NODE keeps it, every flow
   * into or out of it and the nodes at those flows' other ends at full strength,
   * hovering a FLOW keeps only that flow and its two end nodes, and everything else
   * dims to the `highlightItems` levels (flows at linkOpacity x 0.25, nodes at 0.25).
   * Applied in place (svg updates opacity on the existing marks and fades per
   * `enableTransitions`; canvas/webgpu repaint), so hovering never re-renders the
   * chart and consumers need not mirror `onHighlightItem` into `highlightItems`.
   * While hovering it wins over `highlightItems`; leaving restores that state. A
   * pinned (clicked) tooltip keeps its emphasis until unpinned. `onHighlightItem`
   * fires exactly as without it. */
  hoverHighlight?: boolean;
  /** Node ids to drop (their links are dropped too). */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is identical either way */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number and date formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on nodes; default = empty nodes. */
  isNodata?: boolean | ((dataSet: SankeyNodeItem[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Formats a numeric value for labels and tooltips */
  valueFormatter?: (n: number) => string;
  /** Returns custom tooltip HTML for a hovered datum/mark (sanitized before it is inserted) */
  tooltipFormatter?: (mark: SankeyNodeContext | SankeyLinkContext) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (duplicate labels, non-finite values, non-monotonic dates, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface SankeyNodeContext {
  kind: "node";
  id: string;
  label: string;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
  /** Total flow through the node (max of its in/out flow). */
  value: number;
  /** Column index (0 = leftmost). */
  depth: number;
}

export interface SankeyLinkContext {
  kind: "link";
  source: string;
  target: string;
  value: number;
  /** Optional explicit colour for this item, overriding the generated palette colour */
  color: string;
}

export interface SankeyChartContext extends BaseChartContext {
  chartType: "sankey-chart";
  nodes: SankeyNodeContext[];
  links: SankeyLinkContext[];
  stats: {
    nodeCount: number;
    linkCount: number;
    columnCount: number;
    /** Sum of all link values. */
    totalFlow: number;
    largestLink: { source: string; target: string; value: number } | null;
    busiestNode: { id: string; value: number } | null;
  };
}

// ---- RadialTreeChart (radial cluster/dendrogram) ----
// Migration target: legacy sdg-trade TreeRadial - a d3-hierarchy `cluster()`
// dendrogram (leaves equidistant from the centre, NOT `tree()`) drawn in polar
// coordinates. Circles are linearly scaled (verified against the legacy chart's
// own `scaleLinear`) at BOTH the group (depth 1) AND leaf (depth 2) level - a
// "dual-level" bubble dendrogram, not a leaf-only one. `RadialTreeNode` deliberately mirrors
// `TreemapNode`'s shape (label/code/value/color/children) for API consistency
// across the two hierarchical charts; a node's colour group is its TOP-LEVEL
// ancestor's label, exactly like TreemapChart.

export interface RadialTreeNode {
  /** Optional period tag on ROOT-LEVEL nodes (e.g. "2021"): a year's snapshot of
   * the opt-in `timeline` playback is the root nodes sharing that date. Children
   * need no dates. Ignored when `timeline` is unset. */
  date?: number | string;
  /** Node name (drives data-label, the tooltip heading, and the rendered label). */
  label: string;
  /** Optional identifier carried through to the node context. */
  code?: string;
  /** Leaf size; for a node with children the value is derived as the sum of its children
   * (an own `value` on a non-leaf node is ignored, same convention as TreemapNode). */
  value?: number;
  /** Optional explicit colour; on a top-level node it seeds the colour for that whole group. */
  color?: string;
  /** Child nodes. The consumer contract uses 2 levels (group + leaf); deeper nesting is
   * tolerated (a data warning is emitted) - every level still gets a sized circle. */
  children?: RadialTreeNode[];
}

export interface RadialTreeChartProps {
  /** Opt-in "play through years": snapshots one period at a time over the
   * period tags in the data, with a headless controller (`chart.timeline()`)
   * plus the built-in play button + scrubber. Values tween between periods
   * unless `interpolate: false`. Off by default; wins over `progressiveDraw`
   * when both are set. */
  timeline?: boolean | TimelinePeriodConfig;
  /** Opt-in reveal animation: wipes the marks in left to right on mount (a clip
   * reveal; axes and titles stay put). `true` uses defaults (1200 ms, easeInOutCubic);
   * a config tunes durationMs, easing, autoplay, and replayOnUpdate (`tipLabel` is
   * LineChart-only and ignored here). Off by default; respects prefers-reduced-motion
   * (renders fully drawn instantly) and `replay()` re-runs it. */
  progressiveDraw?: boolean | ProgressiveDrawConfig;
  /** Forest of nodes (each a leaf or a group with children), laid out as a radial dendrogram. */
  dataSet: RadialTreeNode[];
  /** Optional word-wrapped title drawn inside the small centre circle (legacy `titleCenter`). */
  centerLabel?: string;
  /** Optional chart title rendered above the plot */
  title?: string;
  /** Chart width in pixels */
  width?: number;
  /** Chart height in pixels */
  height?: number;
  /** Inner margins (top/right/bottom/left, in px) reserved for the title */
  margin?: Margin;
  /** [min, max] circle radius in px (default [2, 32], the legacy `circleRange`). */
  radiusRange?: [number, number];
  /** Adaptive label density thresholds, compared against the total LEAF count. `rotateAbove` (default 20):
   * past this many leaves, every label is abbreviated and rotated radially instead of
   * kept horizontal. `hideAbove` (default 100): past this many leaves, all labels are hidden. */
  labelDensityThresholds?: { rotateAbove?: number; hideAbove?: number };
  /** Categorical palette for groups without an explicit colour or colorsMapping entry */
  colors?: string[];
  /** Explicit label -> colour map (keyed by each node's top-level group label); takes
   * precedence over the palette and per-item colours */
  colorsMapping?: Record<string, string>;
  /** Labels to emphasise; all other nodes/links dim */
  highlightItems?: string[];
  /** Labels to hide and exclude from the layout entirely */
  disabledItems?: string[];
  /** Render as inline SVG (default) or to a canvas (faster for large datasets); getContext() is
   * identical either way. "webgpu" DELEGATES to the canvas 2D renderer (same rationale as
   * ChoroplethMap/SymbolMap): the curved dendrogram links are not cheaply GPU-tessellable. */
  renderer?: "svg" | "canvas" | "webgpu";
  /** BCP-47 locale used for number formatting */
  locale?: string;
  /** External-CSS mode: unmapped labels resolve to transparent and onColorMappingGenerated is not emitted, so mark colours come from your CSS via the data-label-safe contract */
  skipColorMappingDispatch?: boolean;
  /** Animate updates with CSS transitions (default true) */
  enableTransitions?: boolean;
  /** Show the loading overlay and skip the no-data check (legacy michi-vz parity). */
  isLoading?: boolean;
  /** No-data override: boolean, or a predicate on dataSet; default = empty dataSet. */
  isNodata?: boolean | ((dataSet: RadialTreeNode[] | null | undefined) => boolean);
  /** Text for the vanilla default no-data overlay (ignored when suppressed). */
  noDataLabel?: string;
  /** A framework wrapper sets this to render its OWN loading/no-data node instead. */
  suppressDefaultOverlay?: boolean;
  /** Returns custom tooltip HTML for a hovered node (sanitized before it is inserted) */
  tooltipFormatter?: (d: RadialTreeNode) => string;
  /** Called when the hovered/highlighted label(s) change */
  onHighlightItem?: (labels: string[]) => void;
  /** Called with the resolved label -> colour map after the chart assigns colours */
  onColorMappingGenerated?: (mapping: Record<string, string>) => void;
  /** Called with the renderer-agnostic ChartContext whenever the data is (re)processed */
  onChartDataProcessed?: (context: ChartContext) => void;
  /** Called with any non-fatal data warnings (empty groups, negative values, duplicate
   * labels, nesting deeper than 2 levels, ...) */
  onDataWarning?: (warnings: DataWarning[]) => void;
}

export interface RadialTreeNodeContext {
  label: string;
  /** Optional stable identifier carried into the context (e.g. an ISO code); not displayed */
  code?: string;
  /** Resolved fill colour (own `color`, else colorsMapping[groupLabel], else the palette) */
  color: string;
  /** 1 = top-level group, 2 = leaf in the standard 2-level contract (higher when nested deeper). */
  depth: number;
  /** True for a node with no children. */
  isLeaf: boolean;
  /** Own value for a leaf; sum of descendants for a group. */
  value: number;
  /** Labels from the top-level group down to this node, inclusive. */
  path: string[];
}

export interface RadialTreeChartContext extends BaseChartContext {
  chartType: "radial-tree-chart";
  centerLabel?: string;
  /** Every node in the tree (groups AND leaves), in layout order. */
  nodes: RadialTreeNodeContext[];
  stats: {
    /** Total number of leaf nodes (drives the label density thresholds). */
    leafCount: number;
    /** Number of top-level (depth 1) groups. */
    groupCount: number;
    /** Sum of every top-level group's value. */
    grandTotal: number;
    /** The leaf with the smallest `value`; null when there are no leaves. */
    min: { label: string; value: number } | null;
    /** The leaf with the largest `value`; null when there are no leaves. */
    max: { label: string; value: number } | null;
    /** Maximum nesting depth (2 = the standard group+leaf contract). */
    maxDepth: number;
  };
}

export type ChartContext =
  | GapChartContext
  | LineChartContext
  | AreaChartContext
  | ScatterChartContext
  | VerticalStackBarChartContext
  | ComparableBarChartContext
  | ComparableVerticalBarChartContext
  | DualBarChartContext
  | BarBellChartContext
  | RangeChartContext
  | RibbonChartContext
  | RadarChartContext
  | FanChartContext
  | TreemapChartContext
  | PieChartContext
  | GaugeChartContext
  | BubbleChartContext
  | SankeyChartContext
  | FountainChartContext
  | ChoroplethMapChartContext
  | SymbolMapChartContext
  | RadialTreeChartContext;

export interface DataWarning {
  /**
   * What went wrong. Fountain-specific members (each names the jet's `label`):
   * - `range-excludes-value`: low/high (or spread) leave the value out; the range is
   *   extended to include it.
   * - `sample-outside-range`: a sample lies outside the explicit range; the range is
   *   extended to include it.
   * - `inverted-range`: low is above high, or spread is negative; the ends are swapped
   *   (the spread's size is used).
   * - `out-of-domain`: a value, range end or sample lies outside the user `yAxisDomain`;
   *   the drawing is clamped to the plot and dots outside it are not drawn.
   * - `missing-date`: trend mode, but the item has no usable `date`; it is skipped.
   * The fountain also reports `non-finite-value` (a jet with no finite value and no
   * samples is skipped; non-finite samples are dropped), `duplicate-date` (two labels
   * on one date in trend mode), `duplicate-label` (snapshot mode) and `ignored-option`
   * (a removed prop, or per-item `density` / `lean`).
   *
   * SymbolMap reports:
   * - `layout-out-of-order`: honeycomb with `placement: "geographic"` left neighbouring tiles
   *   in the wrong order (named in the message).
   */
  type:
    | "non-finite-value"
    | "duplicate-label"
    | "difference-mismatch"
    | "empty-dataset"
    | "non-monotonic-date"
    | "duplicate-date"
    | "layout-overflow"
    | "layout-out-of-order"
    | "non-positive-log-value"
    | "unmatched-dataset-id"
    | "missing-feature-id"
    | "invalid-geometry"
    | "empty-group"
    | "excess-depth"
    | "ignored-option"
    | "range-excludes-value"
    | "sample-outside-range"
    | "inverted-range"
    | "out-of-domain"
    | "missing-date";
  message: string;
  label?: string;
}

// ---- Engine instance ----

export interface ChartInstance<P> {
  update(props: P): void;
  getContext(): ChartContext | null;
  destroy(): void;
  /** Register an insights plugin after mount (engines that support plugins). */
  use?(plugin: import("./plugins/types").MichiVzPlugin<P>): void;
  /** Collected agent/MCP tools from registered plugins. */
  getTools?(): import("./plugins/types").AgentTool[];
  /** Present when the chart was mounted with a reveal animation (LineChart
   * `progressiveDraw`): re-runs the reveal from the start. */
  replay?(): void;
  /** Present when the chart was mounted with a `timeline` config: the headless
   * playback controller (play/pause/step through periods). `seek(period)`
   * matches a period value first (text compare, so 2021 finds "2021") and reads
   * a number as a position only when no period matches; `seekIndex(i)` always
   * goes by position (0 = first). */
  timeline?(): import("./animation/timeline").TimelineController | null;
  /** Present when the chart was mounted with `zoom`: restore the full x-domain. */
  resetZoom?(): void;
  /** Present when the chart was mounted with `zoom`: set the zoomed x-domain in
   * axis units (epoch ms on date axes); null clears back to the full domain. */
  setZoomDomain?(domain: [number, number] | null): void;
}

/** Optional 3rd arg to every `mountXxxChart` for opt-in plugins. */
export interface MountOptions<P> {
  plugins?: Array<import("./plugins/types").MichiVzPlugin<P>>;
  /** Animation frame clock override; tests inject a manual ticker for determinism. */
  ticker?: import("./animation/ticker").Ticker;
  /** prefers-reduced-motion override; tests inject a stub. */
  motion?: import("./animation/reducedMotion").MotionPreference;
}
