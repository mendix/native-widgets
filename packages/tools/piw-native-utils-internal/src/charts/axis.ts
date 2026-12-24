import { scaleBand, scaleLinear, scaleTime } from "d3-scale";

export type Formatter = (value: number | Date) => string;
export type AxisKind = "number" | "time" | "band";

/** Ticks per axis. Matches Victory's default density so charts keep the same look. */
export const TICK_COUNT = 5;
/** Default gap between bands, as a share of the band step (d3's `padding`). */
export const DEFAULT_BAND_PADDING = 0.2;
const DAY_MS = 86_400_000;

export interface RawTick {
    /** Position of the tick along its axis, in pixels. For a band axis this is the centre of the band. */
    position: number;
    label: string;
}

export interface NumericAxis {
    kind: "number" | "time";
    /** Pixel position of a value. Time values are epoch milliseconds. */
    toPixel: (value: number) => number;
    ticks: RawTick[];
}

export interface BandAxis {
    kind: "band";
    /** Pixel position where a category's band starts. */
    toPixel: (category: string) => number;
    /** Pixel position of the middle of a category's band. */
    center: (category: string) => number;
    /** Width of one band, in pixels. */
    bandwidth: number;
    /** Distance from one band start to the next, in pixels. */
    step: number;
    ticks: RawTick[];
}

export type Axis = NumericAxis | BandAxis;

export type AxisSpec =
    | { kind: "number" | "time"; domain: [number, number]; formatter?: Formatter }
    | { kind: "band"; categories: string[]; formatter?: (category: string) => string; padding?: number };

/**
 * The domain of a series' extent. A flat line (or a single point) has no extent, so it is widened by one unit
 * (one day for time) to keep scales defined. Returns `undefined` when there is nothing finite to draw.
 */
export function domainFromExtent(min: number, max: number, kind: "number" | "time"): [number, number] | undefined {
    if (!isFinite(min) || !isFinite(max)) {
        return undefined;
    }
    if (min === max) {
        const pad = kind === "time" ? DAY_MS : 1;
        return [min - pad, max + pad];
    }
    return [min, max];
}

/**
 * Builds an axis. `range` is the pixel range the domain maps onto; for a y axis that grows upwards pass
 * `[bottom, top]`, for a band axis that lists its first category at the top pass `[top, bottom]`.
 *
 * `hideZero` leaves the "0" tick out of a number axis (unless it would leave no ticks at all).
 */
export function createAxis(spec: AxisSpec, range: [number, number], hideZero = false): Axis {
    if (spec.kind === "band") {
        const band = scaleBand<string>()
            .domain(spec.categories)
            .range(range)
            .padding(spec.padding ?? DEFAULT_BAND_PADDING);
        const labelOf = spec.formatter ?? ((category: string) => category);
        const center = (category: string): number => (band(category) ?? range[0]) + band.bandwidth() / 2;
        return {
            kind: "band",
            toPixel: category => band(category) ?? range[0],
            center,
            bandwidth: band.bandwidth(),
            step: band.step(),
            ticks: spec.categories.map(category => ({ position: center(category), label: labelOf(category) }))
        };
    }

    const { domain, formatter } = spec;
    // Pixel mapping is linear in both cases (time is linear in epoch milliseconds); only ticks need the calendar scale.
    const linear = scaleLinear().domain(domain).range(range);

    if (spec.kind === "time") {
        const time = scaleTime()
            .domain([new Date(domain[0]), new Date(domain[1])])
            .range(range);
        const format = time.tickFormat(TICK_COUNT);
        return {
            kind: "time",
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
        kind: "number",
        toPixel: linear,
        ticks: (shown.length ? shown : values).map(value => ({
            position: linear(value),
            label: formatter ? formatter(value) : format(value)
        }))
    };
}
