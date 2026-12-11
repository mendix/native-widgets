import { scaleLinear, scaleTime } from "d3-scale";
import { curveCatmullRom, curveLinear, line } from "d3-shape";

import { isSortedAscending, lttb, sortByX } from "./downsample";

export type Interpolation = "linear" | "catmullRom";
export type AxisKind = "number" | "time";

/** Matches Victory's default axis density so charts keep the same look. */
export const TICK_COUNT = 5;
/** Above this many points per horizontal pixel extra points cannot be seen, so the series is downsampled (LTTB). */
export const MAX_POINTS_PER_PIXEL = 2;
const DAY_MS = 86_400_000;

/** Victory's default tick label size; used when the style does not set one. */
export const DEFAULT_LABEL_FONT_SIZE = 14;
/** Distance between the axis line and its tick labels. */
export const LABEL_PADDING = 10;
/** Smallest gap kept between a Y label and the axis when the padding has to grow to fit the labels. */
const MIN_LABEL_GAP = 4;
/** Average glyph width as a share of the font size. Deliberately on the wide side: clipped text is worse than spare room. */
const CHAR_WIDTH_EM = 0.65;

export interface Padding {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export interface Tick {
    /** Position of the tick along its axis, in pixels. */
    position: number;
    label: string;
    /** Where the label text is anchored (x, in pixels) and how: chosen so the label stays inside the chart. */
    labelX: number;
    labelAnchor: "start" | "middle" | "end";
}

export interface ModelSeriesInput {
    dataPoints: ReadonlyArray<{ x: number | Date; y: number | Date }>;
    interpolation: Interpolation;
    /** When true the model also returns the marker positions of this series. */
    markers: boolean;
    /** How far a marker reaches from its centre (symbol size plus half its border), so the chart can leave room for it. */
    markerExtent?: number;
}

export interface ModelSeries {
    /** SVG path data of the line, empty when the series has fewer than 2 drawable points. */
    path: string;
    /** Flat [x0, y0, x1, y1, ...] pixel positions, only filled when markers were requested. */
    markerPoints: Float64Array;
}

export interface ChartModel {
    plot: { left: number; top: number; width: number; height: number };
    xTicks: Tick[];
    yTicks: Tick[];
    series: ModelSeries[];
}

export interface ChartModelInput {
    width: number;
    height: number;
    padding: Padding;
    xKind: AxisKind;
    yKind: AxisKind;
    series: ModelSeriesInput[];
    xFormatter?: (value: number | Date) => string;
    yFormatter?: (value: number | Date) => string;
    /** Tick label sizes, needed to keep labels inside the chart. */
    xFontSize?: number;
    yFontSize?: number;
}

/** Rough text width. SVG text cannot be measured synchronously in React Native, so this errs on the wide side. */
export function estimateTextWidth(text: string, fontSize: number): number {
    return text.length * fontSize * CHAR_WIDTH_EM;
}

const toNumber = (value: number | Date): number => (value instanceof Date ? value.getTime() : value);

interface Prepared {
    xs: Float64Array;
    ys: Float64Array;
}

function prepare(points: ModelSeriesInput["dataPoints"], maxPoints: number): Prepared {
    const n = points.length;
    let xs: Float64Array = new Float64Array(n);
    let ys: Float64Array = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        xs[i] = toNumber(points[i].x);
        ys[i] = toNumber(points[i].y);
    }
    // Like VictoryLine (sortKey "x"), draw the series left to right whatever order the datasource returns it in.
    // This also makes the downsampling below valid for every series.
    if (!isSortedAscending(xs)) {
        ({ xs, ys } = sortByX(xs, ys));
    }
    // (a series that still is not sorted here has an x that is not a number: draw it as it is)
    if (n > maxPoints && isSortedAscending(xs)) {
        return lttb(xs, ys, maxPoints);
    }
    return { xs, ys };
}

function domainOf(values: Float64Array[], kind: AxisKind): [number, number] | undefined {
    let min = Infinity;
    let max = -Infinity;
    for (const array of values) {
        for (const v of array) {
            if (v < min) {
                min = v;
            }
            if (v > max) {
                max = v;
            }
        }
    }
    if (!isFinite(min) || !isFinite(max)) {
        return undefined;
    }
    if (min === max) {
        // A flat line (or one point) has no extent; widen it so scales stay defined.
        const pad = kind === "time" ? DAY_MS : 1;
        return [min - pad, max + pad];
    }
    return [min, max];
}

interface RawTick {
    position: number;
    label: string;
}

interface Axis {
    toPixel: (value: number) => number;
    ticks: RawTick[];
}

function buildAxis(
    kind: AxisKind,
    domain: [number, number],
    range: [number, number],
    formatter?: (value: number | Date) => string,
    hideZero = false
): Axis {
    // Pixel mapping is linear in both cases (time is linear in epoch milliseconds); only ticks need the calendar scale.
    const linear = scaleLinear().domain(domain).range(range);
    if (kind === "time") {
        const time = scaleTime()
            .domain([new Date(domain[0]), new Date(domain[1])])
            .range(range);
        const format = time.tickFormat(TICK_COUNT);
        return {
            toPixel: linear,
            ticks: time.ticks(TICK_COUNT).map(date => ({
                position: time(date),
                label: formatter ? formatter(date) : format(date)
            }))
        };
    }
    const format = linear.tickFormat(TICK_COUNT);
    const values = linear.ticks(TICK_COUNT);
    const shown = hideZero ? values.filter(value => value !== 0) : values;
    return {
        toPixel: linear,
        ticks: (shown.length ? shown : values).map(value => ({
            position: linear(value),
            label: formatter ? formatter(value) : format(value)
        }))
    };
}

function plotFor(width: number, height: number, padding: Padding): ChartModel["plot"] {
    return {
        left: padding.left,
        top: padding.top,
        width: Math.max(0, width - padding.left - padding.right),
        height: Math.max(0, height - padding.top - padding.bottom)
    };
}

export function buildChartModel(input: ChartModelInput): ChartModel {
    const { width, height, padding, xKind, yKind } = input;
    const xFontSize = input.xFontSize ?? DEFAULT_LABEL_FONT_SIZE;
    const yFontSize = input.yFontSize ?? DEFAULT_LABEL_FONT_SIZE;

    const emptyFor = (plot: ChartModel["plot"]): ChartModel => ({
        plot,
        xTicks: [],
        yTicks: [],
        series: input.series.map(() => ({ path: "", markerPoints: new Float64Array(0) }))
    });

    const requested = plotFor(width, height, padding);
    if (requested.width <= 0 || requested.height <= 0) {
        return emptyFor(requested);
    }

    const maxPoints = Math.max(3, Math.round(requested.width * MAX_POINTS_PER_PIXEL));
    const prepared = input.series.map(s => prepare(s.dataPoints, maxPoints));

    const xDomain = domainOf(
        prepared.map(p => p.xs),
        xKind
    );
    const yDomain = domainOf(
        prepared.map(p => p.ys),
        yKind
    );
    if (!xDomain || !yDomain) {
        return emptyFor(requested);
    }

    // Tick labels depend on the domain, not on the pixel range, so they are known before the layout is final.
    // The SVG cannot draw outside its own bounds (on Android it is a bitmap), so grow the padding when the
    // configured one is too small for the labels, and never when it is big enough.
    // The axes are drawn along the left and bottom edges, so they only meet in the bottom-left corner, and that is the
    // only place where two "0" labels could crowd each other. As in the Victory baselines, leave the "0" out when both
    // axes start at 0. A 0 anywhere else (for example in the middle of a negative-to-positive range) is real information.
    const originIsCorner = xKind === "number" && yKind === "number" && xDomain[0] === 0 && yDomain[0] === 0;
    const yLabels = buildAxis(yKind, yDomain, [0, 1], input.yFormatter, originIsCorner).ticks.map(t => t.label);
    const widestYLabel = Math.max(0, ...yLabels.map(label => estimateTextWidth(label, yFontSize)));
    // A marker on the data minimum or maximum sits on the edge of the plot area, so it needs room on every side
    // (plus a pixel for anti-aliasing) or it is cut flat by the SVG bounds.
    const widestMarker = Math.max(0, ...input.series.map(s => (s.markers ? s.markerExtent ?? 0 : 0)));
    const markerRoom = widestMarker > 0 ? Math.ceil(widestMarker) + 1 : 0;
    const effective: Padding = {
        left: Math.max(padding.left, Math.ceil(widestYLabel + MIN_LABEL_GAP), markerRoom),
        top: Math.max(padding.top, Math.ceil(yFontSize / 2), markerRoom),
        right: Math.max(padding.right, markerRoom),
        bottom: Math.max(padding.bottom, Math.ceil(LABEL_PADDING + xFontSize * 1.1), markerRoom)
    };
    const plot = plotFor(width, height, effective);
    if (plot.width <= 0 || plot.height <= 0) {
        return emptyFor(requested);
    }

    const xAxis = buildAxis(xKind, xDomain, [plot.left, plot.left + plot.width], input.xFormatter, originIsCorner);
    // y grows upwards on screen
    const yAxis = buildAxis(yKind, yDomain, [plot.top + plot.height, plot.top], input.yFormatter, originIsCorner);

    // X labels are centred on their tick, except at the edges where they are anchored inwards so they stay visible.
    const xTicks: Tick[] = xAxis.ticks.map(tick => {
        const half = estimateTextWidth(tick.label, xFontSize) / 2;
        if (tick.position + half > width) {
            return { ...tick, labelX: Math.min(tick.position, width), labelAnchor: "end" };
        }
        if (tick.position - half < 0) {
            return { ...tick, labelX: Math.max(tick.position, 0), labelAnchor: "start" };
        }
        return { ...tick, labelX: tick.position, labelAnchor: "middle" };
    });
    const yGap = Math.min(LABEL_PADDING, plot.left - widestYLabel);
    const yTicks: Tick[] = yAxis.ticks.map(tick => ({
        ...tick,
        labelX: plot.left - yGap,
        labelAnchor: "end"
    }));

    const series = input.series.map((s, index) => {
        const { xs, ys } = prepared[index];
        const n = xs.length;
        const px = new Float64Array(n);
        const py = new Float64Array(n);
        for (let i = 0; i < n; i++) {
            px[i] = xAxis.toPixel(xs[i]);
            py[i] = yAxis.toPixel(ys[i]);
        }

        const indices = Array.from({ length: n }, (_, i) => i);
        const path =
            n < 2
                ? ""
                : line<number>()
                      .x(i => px[i])
                      .y(i => py[i])
                      .defined(i => isFinite(px[i]) && isFinite(py[i]))
                      .curve(s.interpolation === "catmullRom" ? curveCatmullRom : curveLinear)
                      .digits(1)(indices) ?? "";

        let markerPoints = new Float64Array(0);
        if (s.markers) {
            const flat: number[] = [];
            for (let i = 0; i < n; i++) {
                if (isFinite(px[i]) && isFinite(py[i])) {
                    flat.push(px[i], py[i]);
                }
            }
            markerPoints = Float64Array.from(flat);
        }
        return { path, markerPoints };
    });

    return { plot, xTicks, yTicks, series };
}
