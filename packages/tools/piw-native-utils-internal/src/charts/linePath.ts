import { curveCatmullRom, curveLinear, line } from "d3-shape";

/** How the line runs between its points: straight segments, or a smooth curve through them (Catmull-Rom). */
export type LineInterpolation = "linear" | "catmullRom";

/**
 * SVG path data of a line through the points (xs[i], ys[i]), which are pixel positions.
 *
 * A point where x or y is not a finite number is left out and breaks the line there (as d3 does), so the line
 * never contains `NaN`. Coordinates are rounded to one decimal, which keeps the path string short for big series.
 * Gives an empty string when there are fewer than two points, since one point has no line to draw.
 */
export function linePath(
    xs: ArrayLike<number>,
    ys: ArrayLike<number>,
    interpolation: LineInterpolation = "linear"
): string {
    const n = Math.min(xs.length, ys.length);
    if (n < 2) {
        return "";
    }

    const indices = Array.from({ length: n }, (_, i) => i);
    return (
        line<number>()
            .x(i => xs[i])
            .y(i => ys[i])
            .defined(i => isFinite(xs[i]) && isFinite(ys[i]))
            .curve(interpolation === "catmullRom" ? curveCatmullRom : curveLinear)
            .digits(1)(indices) ?? ""
    );
}
