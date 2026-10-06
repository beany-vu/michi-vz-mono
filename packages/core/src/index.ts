// @michi-vz/core - framework-agnostic rendering engine + renderer-agnostic
// ChartContext. Wrappers (wc/react/vue/angular/svelte) are thin shells over this.

// ---- Engine(s) ----
export { mountGapChart } from "./engine/gapChart";
export { mountLineChart } from "./engine/lineChart";
export { mountAreaChart } from "./engine/areaChart";
export { mountScatterChart } from "./engine/scatterChart";
export { mountVerticalStackBarChart } from "./engine/verticalStackBarChart";
export { mountComparableHorizontalBarChart } from "./engine/comparableHorizontalBarChart";
export { mountComparableVerticalBarChart } from "./engine/comparableVerticalBarChart";
export { mountDualHorizontalBarChart } from "./engine/dualHorizontalBarChart";
export { mountBarBellChart } from "./engine/barBellChart";
export { mountRangeChart } from "./engine/rangeChart";
export { mountRibbonChart } from "./engine/ribbonChart";
export { mountRadarChart } from "./engine/radarChart";
export { mountFanChart } from "./engine/fanChart";
export { mountTreemapChart } from "./engine/treemapChart";
export { mountPieChart } from "./engine/pieChart";
export { mountGaugeChart } from "./engine/gaugeChart";
export { mountBubbleChart } from "./engine/bubbleChart";
export { mountSankeyChart } from "./engine/sankeyChart";
export { mountFountainChart } from "./engine/fountainChart";
export { mountChoroplethMapChart } from "./engine/choroplethMapChart";
export { mountSymbolMapChart } from "./engine/symbolMapChart";
export { mountRadialTreeChart } from "./engine/radialTreeChart";

// ---- Shared state (replaces React MichiVzProvider context) ----
export { createMichiVzStore } from "./state/store";
export type { MichiVzStore, MichiVzState } from "./state/store";

// ---- Data state (loading / no-data decision; reused by wrappers) ----
export {
  evaluateDataState,
  resolveIsNodata,
  isEmptyDataSet,
  shouldSkipScaffold,
} from "./state/dataState";
export type { DataState } from "./state/dataState";

// ---- Shared engine chrome (data-mv-state + font var + default overlays) ----
export { applyChartChrome, createChromeRefs } from "./render/chrome";
export type { ChromeRefs, ChromeProps } from "./render/chrome";

// ---- Shared-state → props merge (reused by every wrapper/coordinator) ----
export { resolveEffectiveProps } from "./state/effectiveProps";

// ---- Legend payload builder (flat colour-contract rows) ----
export { buildLegendData } from "./context/legend";
export type { LegendInput } from "./context/legend";

// ---- Plugin contract (consumed by @michi-vz/insights; interfaces only) ----
export type { MichiVzPlugin, PluginContext, AgentTool, Annotation } from "./plugins/types";
export type { MountOptions } from "./types";

// ---- Devtools hook (opt-in page-level registry consumed by @michi-vz/devtools) ----
export {
  enableDevtools,
  getDevtoolsHook,
  attachDevtools,
  reportDevtoolsHit,
} from "./devtools/hook";
export type {
  MichiVzDevtoolsHook,
  DevtoolsChartEntry,
  DevtoolsHitEvent,
  AttachDevtoolsOptions,
} from "./devtools/hook";

// ---- Styling ----
export { CORE_CSS, ensureStyles } from "./styles";

// ---- Export helpers (CSV + correctly-styled SVG/PNG) ----
export {
  chartContextToCsv,
  chartToStyledSvgString,
  chartToStyledSvgDataUri,
  chartToPngDataUrl,
} from "./export";
export type { CsvOptions, StyledSvgOptions, PngOptions, PngTextBlock } from "./export";

// ---- Animation (tickers, easing, reduced-motion, timeline playback) ----
export { defaultTicker, createManualTicker } from "./animation/ticker";
export type { Ticker, ManualTicker } from "./animation/ticker";
export { linear, easeOutQuad, easeInOutCubic, resolveEasing } from "./animation/easing";
export type { EasingFn, EasingName } from "./animation/easing";
export { defaultMotionPreference } from "./animation/reducedMotion";
export type { MotionPreference } from "./animation/reducedMotion";
export { TimelineController } from "./animation/timeline";
export type { TimelineState, TimelineEvents, TimelineOptions } from "./animation/timeline";

// ---- i18n ----
export { defaultNumberFormatter, defaultXAxisFormatter } from "./i18n/formatters";

// ---- Theme ----
export { DEFAULT_COLORS, defaultPalette } from "./theme/colors";
export { setMichiVzDefaults, getMichiVzDefaults, resetMichiVzDefaults } from "./theme/defaults";
export type { MichiVzDefaults, MichiVzTooltipDefaults } from "./theme/defaults";
export { sequentialScheme, SEQUENTIAL_SCHEME_NAMES } from "./theme/schemes";
export type { SequentialSchemeName } from "./theme/schemes";

// ---- Pure utilities (reused by wrappers, insights, tests) ----
export { sanitizeForClassName } from "./math/sanitize";
export { readableTextColor, relativeLuminance } from "./math/contrast";
export { isPredicted, provenanceCounts } from "./math/provenance";
export type { ProvenancePoint, ProvenanceCounts } from "./math/provenance";
export { processGapChartData } from "./gapChart/data";
export { buildGapColors } from "./gapChart/colors";
export { buildGapContext } from "./context/buildContext";
export { checkGapData } from "./validate/dataWarnings";
// LineChart pure layer (reused by wrappers, insights, tests)
export { processLineChartData } from "./lineChart/data";
export { buildLineColors } from "./lineChart/colors";
export { buildLineContext } from "./context/buildLineContext";
export { checkLineData } from "./validate/lineWarnings";
export { applyGapDetection, parseAxisUnit } from "./lineChart/detectGaps";
export { lttb } from "./lineChart/lttb";
export { getRuns, makeLineGenerator } from "./lineChart/geometry";
export { DEFAULT_CURVE, resolveCurveFactory } from "./lineChart/curve";
// AreaChart pure layer
export { processAreaChartData } from "./areaChart/data";
export { buildAreaColors } from "./areaChart/colors";
export { makeAreaGenerator } from "./areaChart/geometry";
export { buildAreaContext } from "./context/buildAreaContext";
export { checkAreaData, checkAreaOptions } from "./validate/areaWarnings";
// GaugeChart pure layer
export { processGaugeData } from "./gaugeChart/data";
export { sweepBoundingBox, fitSweep, isFullSweepDeg } from "./gaugeChart/geometry";
export type { SweepBox, FitSweepInput, FitSweepResult } from "./gaugeChart/geometry";
export { buildGaugeColors } from "./gaugeChart/colors";
export { buildGaugeContext } from "./context/buildGaugeContext";
export { checkGaugeData } from "./validate/gaugeWarnings";
export {
  buildGaugeAnnotations,
  emptyGaugeAnnotations,
  hasGaugeAnnotations,
  hitTestGaugeAnnotations,
  GAUGE_ANNOTATION_RESERVE,
  GAUGE_ANNOTATION_HIT,
  GAUGE_MARKER_HIT_PAD,
} from "./gaugeChart/annotations";
export type {
  GaugeAnnotations,
  GaugeMarkerMark,
  GaugeTickMark,
  GaugeEndLabelMark,
  GaugeAnnotationHit,
} from "./gaugeChart/annotations";
export { checkGaugeAnnotations } from "./validate/gaugeWarnings";
// ScatterPlot pure layer
export { processScatterData } from "./scatterChart/data";
export { buildScatterColors } from "./scatterChart/colors";
export { buildScatterContext } from "./context/buildScatterContext";
export { checkScatterData } from "./validate/scatterWarnings";
// VerticalStackBar pure layer (incl. the hasOwnProperty marker guard in prepareStackedData)
export {
  extractDataKeys,
  resolveEffectiveKeys,
  collectDates,
  computeYDomain,
} from "./verticalStackBarChart/data";
export { prepareStackedData } from "./verticalStackBarChart/stack";
export { buildStackColors } from "./verticalStackBarChart/colors";
export { buildStackRenderModel } from "./verticalStackBarChart/renderModel";
export { buildStackContext } from "./context/buildStackContext";
export { checkStackData } from "./validate/stackWarnings";
// ComparableHorizontalBar pure layer
export { processComparableBarData } from "./comparableBar/data";
export { buildComparableBarColors } from "./comparableBar/colors";
export { buildComparableBarContext } from "./context/buildComparableBarContext";
// DualHorizontalBar pure layer
export { processDualBarData } from "./dualBar/data";
export { buildDualBarColors } from "./dualBar/colors";
export { buildDualBarContext } from "./context/buildDualBarContext";
// BarBell pure layer
export { processBarBellData } from "./barBell/data";
export { buildBarBellColors } from "./barBell/colors";
export { buildBarBellContext } from "./context/buildBarBellContext";
// RangeChart pure layer
export { processRangeData } from "./rangeChart/data";
export { buildRangeColors } from "./rangeChart/colors";
export { buildRangeContext } from "./context/buildRangeContext";
// RibbonChart pure layer
export { processRibbonData } from "./ribbonChart/data";
export { buildRibbonColors } from "./ribbonChart/colors";
export { buildRibbonContext } from "./context/buildRibbonContext";
// RadarChart pure layer
export { processRadarData, niceRadarMax } from "./radarChart/data";
export { buildRadarColors } from "./radarChart/colors";
export { buildRadarContext } from "./context/buildRadarContext";
// FanChart (composes Line + Range; forecast fan)
export { buildFanContext } from "./context/buildFanContext";
// Treemap pure layer (hierarchical squarified tiling + two-part split)
export { processTreemapData } from "./treemapChart/data";
export { buildTreemapColors } from "./treemapChart/colors";
export { layoutTreemap, layoutStack } from "./treemapChart/layout";
export { buildTreemapRenderModel } from "./treemapChart/renderModel";
export { buildTreemapContext } from "./context/buildTreemapContext";
export { checkTreemapData } from "./validate/treemapWarnings";
// Pie pure layer (pie + donut via innerRadiusRatio)
export { processPieData } from "./pieChart/data";
export { buildPieColors } from "./pieChart/colors";
export { layoutPie } from "./pieChart/geometry";
export { buildPieRenderModel } from "./pieChart/renderModel";
export { buildPieContext } from "./context/buildPieContext";
export { checkPieData } from "./validate/pieWarnings";
// Bubble pure layer (gravity-packed circles + realized/untapped split)
export { processBubbleData } from "./bubbleChart/data";
export { buildBubbleColors } from "./bubbleChart/colors";
export { layoutBubbles } from "./bubbleChart/layout";
export { buildBubbleRenderModel } from "./bubbleChart/renderModel";
export { buildBubbleContext } from "./context/buildBubbleContext";
export { checkBubbleData } from "./validate/bubbleWarnings";
// Sankey pure layer (flow diagram via d3-sankey)
export { processSankeyData } from "./sankeyChart/data";
export { buildSankeyColors } from "./sankeyChart/colors";
export { layoutSankey } from "./sankeyChart/layout";
export { buildSankeyRenderModel } from "./sankeyChart/renderModel";
export { sankeyEmphasis, sankeyLitState } from "./sankeyChart/emphasis";
export type { SankeyEmphasis, SankeyEmphasisTarget, SankeyLitState } from "./sankeyChart/emphasis";
export { buildSankeyContext } from "./context/buildSankeyContext";
export { checkSankeyData } from "./validate/sankeyWarnings";
// Fountain ("Jet d'Eau") pure layer (stem + big dot + a bell over [low, high] with
// one small dot per sample; snapshot/trend). One render model for every renderer.
export {
  resolveFountainData,
  fountainMedian,
  isFountainForecast,
  processFountainData,
} from "./fountainChart/data";
export type {
  FountainResolvedJet,
  FountainPeriod,
  ResolvedFountainData,
  ResolveFountainOptions,
  ProcessedFountain,
} from "./fountainChart/data";
export { buildFountainColors } from "./fountainChart/colors";
export type { FountainColorResolver } from "./fountainChart/colors";
export {
  buildFountainScales,
  fountainYDomain,
  fountainTrendSlot,
  fountainPeriodTicks,
  createFountainScales,
} from "./fountainChart/scales";
export type {
  FountainScales,
  FountainPlot,
  FountainYDomainOptions,
  BuildFountainScalesInput,
  LegacyFountainScales,
} from "./fountainChart/scales";
export {
  bellHalfWidth,
  bellDrift,
  bellAt,
  bellOutline,
  fountainHalfWidth,
  fountainStemWidth,
  fountainBigDotRadius,
  packFountainDots,
  FOUNTAIN_DOT_RADIUS,
  FOUNTAIN_DOT_SPACING,
  FOUNTAIN_LANE_OFFSET,
  FOUNTAIN_LANE_REACH,
  FOUNTAIN_BIG_DOT_RADIUS,
  FOUNTAIN_STEM_WIDTH,
  FOUNTAIN_BELL_STEPS,
} from "./fountainChart/geometry";
export type { FountainBell, PackBell, PackedDot } from "./fountainChart/geometry";
// Deprecated since core 1.29 (the removed froth/mist/droplet look), kept for one release.
export {
  buildJetPath,
  buildFrothSlices,
  buildDropletPaths,
  buildMistPath,
} from "./fountainChart/legacyGeometry";
export {
  resolveFountainWords,
  fountainValueFormatter,
  fountainReadingGuide,
  fountainGuideMarks,
  fountainPeriodLabel,
  fountainAxisLabel,
  defaultCountLabel as fountainDefaultCountLabel,
  fountainReferenceCounts,
  fountainValueLabels,
  fountainTooltipLines,
  fountainTooltipHtml,
  FOUNTAIN_FEW_SAMPLES,
  FOUNTAIN_DEFAULT_READING_GUIDE,
} from "./fountainChart/labels";
export type {
  FountainWords,
  FountainValueLabel,
  FountainValueLabelKind,
  FountainLabelOptions,
  FountainTooltipLine,
  FountainGuideMarks,
} from "./fountainChart/labels";
export { buildFountainRenderModel } from "./fountainChart/renderModel";
export type {
  FountainRenderModel,
  FountainJetModel,
  FountainStemModel,
  FountainBellModel,
  FountainDotModel,
  FountainBigDotModel,
  FountainReferenceLineModel,
  FountainPeriodModel,
  FountainPoint,
  BuildFountainModelOptions,
  FountainDotCache,
} from "./fountainChart/renderModel";
export { hitTestFountain } from "./fountainChart/hitTest";
export {
  buildFountainTextModel,
  fitFountainValueLabels,
  fountainBottomLayout,
  fountainTextMeasure,
  fountainYTitleLayout,
  placeFountainReferenceLabels,
  wrapFountainAxisLabel,
  wrapFountainReferenceLabel,
  wrapFountainText,
  wrapFountainGuide,
} from "./fountainChart/layout";
export type {
  FountainTextModel,
  FountainTextMeasure,
  FountainValueLabelFit,
  FountainBottomLayout,
  FountainReferenceLabelText,
  BuildFountainTextModelInput,
} from "./fountainChart/layout";
export { planFountainFrame, FOUNTAIN_MIN_SLOT } from "./fountainChart/frame";
export type { FountainFrame, FountainFrameInput, FountainXAxisPlan } from "./fountainChart/frame";
export { buildFountainContext } from "./context/buildFountainContext";
export type { BuildFountainContextInput } from "./context/buildFountainContext";
export {
  checkFountainData,
  checkFountainOptions,
  checkFountainDomain,
  FOUNTAIN_REMOVED_PROPS,
} from "./validate/fountainWarnings";
export type { FountainDomainCheckOptions } from "./validate/fountainWarnings";
// ChoroplethMap pure layer (geo - the house's first geo chart; d3-geo/d3-geo-projection)
export { normalizeGeography, processChoroplethMapData } from "./choroplethMap/data";
export { buildChoroplethColors } from "./choroplethMap/colors";
export {
  createChoroplethProjection,
  createChoroplethPathGenerator,
  DEFAULT_PROJECTION as CHOROPLETH_DEFAULT_PROJECTION,
} from "./choroplethMap/scales";
export { buildChoroplethRenderModel } from "./choroplethMap/renderModel";
export { pointInGeometry } from "./choroplethMap/hitTest";
export { buildChoroplethMapContext } from "./context/buildChoroplethMapContext";
export { checkChoroplethMapData } from "./validate/choroplethMapWarnings";
// Shared geo dispatch (ChoroplethMap + SymbolMap)
export {
  PROJECTIONS as GEO_PROJECTIONS,
  createTunedProjection,
  createGeoPathGenerator,
} from "./geo/projections";
// SymbolMap pure layer (geo - force-de-overlapped bubble map; d3-force + d3-geo)
export { processSymbolMapData, isValidCoordinate } from "./symbolMap/data";
export { buildSymbolMapColors } from "./symbolMap/colors";
export {
  projectSymbolMapPoints,
  buildSymbolMapRadiusScale,
  DEFAULT_PROJECTION as SYMBOL_MAP_DEFAULT_PROJECTION,
} from "./symbolMap/scales";
export { layoutSymbolMap } from "./symbolMap/layout";
export { hexagonPath, hexagonVertices } from "./symbolMap/shape";
export { layoutHoneycomb, honeycombSpacing, cellCenter, nearestCell } from "./symbolMap/honeycomb";
export type {
  HoneycombConfig,
  HoneycombResult,
  HoneycombPlacement,
  HoneycombLayoutOptions,
} from "./symbolMap/honeycomb";
export { buildSymbolMapMarkers, DEFAULT_MARKER_PATH } from "./symbolMap/markers";
export type { SymbolMapMarkerMark } from "./symbolMap/markers";
export type { SymbolShape, HexOrientation } from "./symbolMap/shape";
export { buildSymbolMapRenderModel, buildSymbolMapBackdrop } from "./symbolMap/renderModel";
export { buildSymbolMapContext } from "./context/buildSymbolMapContext";
export { checkSymbolMapData } from "./validate/symbolMapWarnings";
// RadialTree pure layer (radial cluster()/dendrogram; d3-hierarchy + d3-scale)
export { processRadialTreeData } from "./radialTree/data";
export { buildRadialTreeColors } from "./radialTree/colors";
export { buildRadialTreeRadiusScale } from "./radialTree/scales";
export { layoutRadialTree, radialProjection } from "./radialTree/layout";
export {
  buildRadialTreeRenderModel,
  computeLabelDensity,
  wrapCenterLabel,
  centerLineOffsets,
} from "./radialTree/renderModel";
export { buildRadialTreeContext } from "./context/buildRadialTreeContext";
export { checkRadialTreeData } from "./validate/radialTreeWarnings";

// ---- Shared imperative SVG builders (title/axes/loading/overlay) ----
export {
  renderTitle,
  renderXAxisLinear,
  renderXAxisBand,
  renderYAxisBand,
  renderYAxisLinear,
  renderLoadingIndicator,
  toggleLoadingIndicator,
  toggleNodataIndicator,
  renderOverlay,
  renderAnnotationsSvg,
} from "./render/svg";
export type {
  TitleOptions,
  XAxisLinearOptions,
  XAxisBandOptions,
  LinearOrTimeScale,
  YAxisBandOptions,
  YAxisLinearOptions,
  LoadingIndicatorOptions,
  OverlayOptions,
  AnnotationRenderContext,
} from "./render/svg";

// ---- Canvas primitives (reused by other charts / insights) ----
export { setupCanvas } from "./canvas/setupCanvas";
export { resolveMarkColors, makeSimpleProbe } from "./canvas/resolveMarkColors";
export type { ColorProbe, ColorProp } from "./canvas/resolveMarkColors";
export { createHatchPattern } from "./canvas/createHatchPattern";
export type { HatchPatternOptions } from "./canvas/createHatchPattern";

// ---- Types ----
export type {
  XaxisDataType,
  Shape,
  Margin,
  Filter,
  ShapeMapping,
  GapDataItem,
  GapChartProps,
  GapSeriesContext,
  ChartA11yTable,
  LegendItem,
  BaseChartContext,
  GapChartContext,
  ChartContext,
  DataWarning,
  ChartInstance,
  CurveType,
  DataPoint,
  LineDataItem,
  SinglePointLineConfig,
  MouseLineConfig,
  LineZoomConfig,
  LineAreaFillConfig,
  LineLastPointLabelConfig,
  ProgressiveDrawConfig,
  ProgressiveDrawTipLabelConfig,
  TimelinePeriodConfig,
  LineChartProps,
  LineSeriesContext,
  LineChartContext,
  AreaDataRow,
  AreaChartProps,
  AreaSeriesContext,
  AreaChartContext,
  ScatterDataPoint,
  ScatterPointLabelsConfig,
  ScatterChartProps,
  ScatterChartContext,
  VerticalStackBarDataPoint,
  VerticalStackBarDataSet,
  StackRectData,
  StackTooltipData,
  StackLegendItem,
  StackSeriesContext,
  VerticalStackBarChartProps,
  VerticalStackBarChartContext,
  ComparableBarDataPoint,
  ComparableBarChartProps,
  ComparableBarSeriesContext,
  ComparableBarChartContext,
  DeltaIndicatorConfig,
  ComparableVerticalBarChartProps,
  ComparableVerticalBarSeriesContext,
  ComparableVerticalBarChartContext,
  DualBarDataPoint,
  DualBarChartProps,
  DualBarSeriesContext,
  DualBarChartContext,
  BarBellDataRow,
  BarBellChartProps,
  BarBellSeriesContext,
  BarBellChartContext,
  RangeDataPoint,
  RangeDataItem,
  RangeChartProps,
  RangeSeriesContext,
  RangeChartContext,
  RibbonDataRow,
  RibbonChartProps,
  RibbonSeriesContext,
  RibbonChartContext,
  RadarDataItem,
  RadarChartProps,
  RadarSeriesContext,
  RadarChartContext,
  FanBand,
  FanDataItem,
  FanChartProps,
  FanSeriesContext,
  FanChartContext,
  TreemapNode,
  TreemapTileValueLabelsConfig,
  TreemapChartProps,
  TreemapLeafContext,
  TreemapChartContext,
  PieDataItem,
  PieChartProps,
  PieSliceContext,
  PieChartContext,
  GaugeRingDatum,
  GaugeTick,
  GaugeEndLabel,
  GaugeValueMarker,
  GaugeActiveStyle,
  GaugeChartProps,
  GaugeRingContext,
  GaugeAnnotationContext,
  GaugeChartContext,
  BubbleDataItem,
  BubbleChartProps,
  BubbleContext,
  BubbleChartContext,
  SankeyNodeItem,
  SankeyLinkItem,
  SankeyChartProps,
  SankeyNodeContext,
  SankeyLinkContext,
  SankeyChartContext,
  FountainXAxisType,
  FountainDataItem,
  FountainReferenceLine,
  FountainLabels,
  FountainReferenceCount,
  FountainTooltipJet,
  FountainChartProps,
  FountainJetContext,
  FountainChartContext,
  GeoFeatureItem,
  GeoProjectionName,
  GeoProjectionConfig,
  ChoroplethDataItem,
  ChoroplethMapChartProps,
  ChoroplethRegionContext,
  ChoroplethMapChartContext,
  SymbolMapDataItem,
  SymbolMapMarker,
  SymbolMapChartProps,
  SymbolMapSymbolContext,
  SymbolMapChartContext,
  RadialTreeNode,
  RadialTreeChartProps,
  RadialTreeNodeContext,
  RadialTreeChartContext,
} from "./types";
