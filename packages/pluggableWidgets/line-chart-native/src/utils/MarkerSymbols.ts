export type MarkerSymbol = "circle" | "diamond" | "plus" | "minus" | "square" | "star" | "triangleDown" | "triangleUp";

/** Same default as VictoryScatter, which the widget used before. */
export const DEFAULT_MARKER_SIZE = 3;

const round = (n: number): number => Math.round(n * 10) / 10;

function polygon(points: Array<[number, number]>): string {
    return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${round(x)},${round(y)}`).join("") + "Z";
}

/**
 * Furthest a symbol reaches from its centre, as a multiple of `size`. These are Victory's shapes
 * (victory-core point-path-helpers), kept identical so markers do not change size or look with the new renderer.
 */
const EXTENT: Record<MarkerSymbol, number> = {
    circle: 1,
    square: 0.87,
    diamond: Math.SQRT2 * 0.87,
    triangleDown: 1,
    triangleUp: 1,
    plus: 1.1,
    minus: 1.1,
    star: 1.35
};

/** How far (in pixels) a marker of this symbol and size reaches from its centre in any direction. */
export function symbolExtent(symbol: MarkerSymbol, size: number): number {
    return EXTENT[symbol] * size;
}

/** SVG path for one marker centred on (x, y), with the geometry of VictoryScatter's symbols. */
export function symbolPath(symbol: MarkerSymbol, x: number, y: number, size: number): string {
    const s = size;
    switch (symbol) {
        case "square": {
            const b = 0.87 * s;
            return polygon([
                [x - b, y - b],
                [x + b, y - b],
                [x + b, y + b],
                [x - b, y + b]
            ]);
        }
        case "diamond": {
            const l = Math.SQRT2 * 0.87 * s;
            return polygon([
                [x, y - l],
                [x + l, y],
                [x, y + l],
                [x - l, y]
            ]);
        }
        case "triangleUp": {
            const h = (s / 2) * Math.sqrt(3);
            return polygon([
                [x - s, y + s],
                [x + s, y + s],
                [x, y - h]
            ]);
        }
        case "triangleDown": {
            const h = (s / 2) * Math.sqrt(3);
            return polygon([
                [x - s, y - s],
                [x + s, y - s],
                [x, y + h]
            ]);
        }
        case "plus": {
            const b = 1.1 * s;
            const d = b / 1.5;
            return polygon([
                [x - d / 2, y + b],
                [x - d / 2, y + b - d],
                [x - 1.5 * d, y + b - d],
                [x - 1.5 * d, y + b - 2 * d],
                [x - d / 2, y + b - 2 * d],
                [x - d / 2, y - b],
                [x + d / 2, y - b],
                [x + d / 2, y - b + d],
                [x + 1.5 * d, y - b + d],
                [x + 1.5 * d, y - b + 2 * d],
                [x + d / 2, y - b + 2 * d],
                [x + d / 2, y + b]
            ]);
        }
        case "minus": {
            const b = 1.1 * s;
            const half = (b - b * 0.3) / 2;
            return polygon([
                [x - b, y + half],
                [x + b, y + half],
                [x + b, y - half],
                [x - b, y - half]
            ]);
        }
        case "star": {
            const outer = 1.35 * s;
            const pts: Array<[number, number]> = [];
            for (let i = 0; i < 10; i++) {
                const length = i % 2 === 0 ? outer : outer / 2;
                const angle = (Math.PI / 5) * (i + 1);
                pts.push([x + length * Math.sin(angle), y + length * Math.cos(angle)]);
            }
            return polygon(pts);
        }
        case "circle":
        default:
            return (
                `M${round(x - s)},${round(y)}` +
                `a${s},${s} 0 1,0 ${round(2 * s)},0` +
                `a${s},${s} 0 1,0 ${round(-2 * s)},0Z`
            );
    }
}

/**
 * All markers of a series as ONE path. Drawing one element per point (as VictoryScatter does) collapses the UI thread
 * to about 15 fps at 5,000 markers on a mid-range Android device; a single path does not.
 */
export function markersPath(points: ArrayLike<number>, symbol: MarkerSymbol, size: number): string {
    const parts: string[] = new Array(points.length / 2);
    for (let i = 0; i < parts.length; i++) {
        parts[i] = symbolPath(symbol, points[i * 2], points[i * 2 + 1], size);
    }
    return parts.join("");
}
