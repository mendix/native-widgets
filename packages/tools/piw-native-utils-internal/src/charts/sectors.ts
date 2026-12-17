import { arc, pie } from "d3-shape";

export interface SectorOptions {
    /** Radius of the outside edge, in pixels. */
    outerRadius: number;
    /** Radius of the hole; 0 (default) makes a pie, more makes a doughnut. */
    innerRadius?: number;
    /** Angle left empty between neighbouring sectors, in radians. */
    padAngle?: number;
    /** Where the first sector starts, in radians clockwise from 12 o'clock (default 0). */
    startAngle?: number;
    /** Where the last sector ends (default a full turn after startAngle). */
    endAngle?: number;
}

export interface Sector {
    index: number;
    value: number;
    startAngle: number;
    endAngle: number;
    /** SVG path of the sector, centred on (0, 0): translate it to the middle of the chart. */
    path: string;
    /** Middle of the sector's body, a good anchor for its label. */
    centroid: [number, number];
}

/**
 * Turns values into pie or doughnut sectors, in the order given. Negative and non-finite values count as 0, as a
 * slice cannot be less than nothing.
 */
export function buildSectors(values: number[], options: SectorOptions): Sector[] {
    const { outerRadius, innerRadius = 0, padAngle = 0, startAngle = 0 } = options;
    const endAngle = options.endAngle ?? startAngle + 2 * Math.PI;

    const generator = arc<{ startAngle: number; endAngle: number; padAngle: number }>()
        .innerRadius(innerRadius)
        .outerRadius(outerRadius)
        .padAngle(padAngle)
        .digits(1);

    return pie<number>()
        .sort(null)
        .startAngle(startAngle)
        .endAngle(endAngle)
        .padAngle(padAngle)(values.map(value => (isFinite(value) && value > 0 ? value : 0)))
        .map(slice => ({
            index: slice.index,
            value: slice.value,
            startAngle: slice.startAngle,
            endAngle: slice.endAngle,
            path: generator(slice) ?? "",
            centroid: generator.centroid(slice)
        }));
}
