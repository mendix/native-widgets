import { curveCatmullRom, curveLinear, line } from "d3-shape";

import {
    NumericAxis,
    Padding,
    PlotRect,
    Tick,
    domainFromExtent,
    estimateTextWidth,
    layoutAxes,
    plotRect
} from "@mendix/piw-native-utils-internal/charts";

import { isSortedAscending, lttb, sortByX } from "./downsample";

export type { Padding, Tick };
export { estimateTextWidth };

export type Interpolation = "linear" | "catmullRom";
export type AxisKind = "number" | "time";

/** Above this many points per horizontal pixel extra points cannot be seen, so the series is downsampled (LTTB). */
export const MAX_POINTS_PER_PIXEL = 2;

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
    plot: PlotRect;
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

function extentOf(values: Float64Array[]): [number, number] {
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
    return [min, max];
}

export function buildChartModel(input: ChartModelInput): ChartModel {
    const { width, height, padding, xKind, yKind } = input;

    const emptyFor = (plot: PlotRect): ChartModel => ({
        plot,
        xTicks: [],
        yTicks: [],
        series: input.series.map(() => ({ path: "", markerPoints: new Float64Array(0) }))
    });

    const requested = plotRect(width, height, padding);
    if (requested.width <= 0 || requested.height <= 0) {
        return emptyFor(requested);
    }

    const maxPoints = Math.max(3, Math.round(requested.width * MAX_POINTS_PER_PIXEL));
    const prepared = input.series.map(s => prepare(s.dataPoints, maxPoints));

    const xDomain = domainFromExtent(...extentOf(prepared.map(p => p.xs)), xKind);
    const yDomain = domainFromExtent(...extentOf(prepared.map(p => p.ys)), yKind);
    if (!xDomain || !yDomain) {
        return emptyFor(requested);
    }

    // A marker on the data minimum or maximum sits on the edge of the plot area, so it needs room on every side
    // (plus a pixel for anti-aliasing) or it is cut flat by the SVG bounds.
    const widestMarker = Math.max(0, ...input.series.map(s => (s.markers ? s.markerExtent ?? 0 : 0)));
    const markerRoom = widestMarker > 0 ? Math.ceil(widestMarker) + 1 : 0;

    const layout = layoutAxes({
        width,
        height,
        padding,
        x: { kind: xKind, domain: xDomain, formatter: input.xFormatter },
        y: { kind: yKind, domain: yDomain, formatter: input.yFormatter },
        xFontSize: input.xFontSize,
        yFontSize: input.yFontSize,
        edgeRoom: markerRoom
    });
    if (layout.empty) {
        return emptyFor(requested);
    }

    // both axes were asked for as number or time, so they are numeric axes
    const xAxis = layout.xAxis as NumericAxis;
    const yAxis = layout.yAxis as NumericAxis;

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

    return { plot: layout.plot, xTicks: layout.xTicks, yTicks: layout.yTicks, series };
}
