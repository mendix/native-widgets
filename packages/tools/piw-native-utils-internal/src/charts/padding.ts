export interface Padding {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

export interface PlotRect {
    left: number;
    top: number;
    width: number;
    height: number;
}

/** The seven customer-facing padding keys of `grid` in a widget style. */
export interface GridPaddingStyle {
    padding?: number;
    paddingHorizontal?: number;
    paddingVertical?: number;
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
}

/** Padding used when the grid style defines none (Victory's default). */
export const DEFAULT_PADDING = 50;

/**
 * Resolves the seven padding keys to the four sides. The most specific key wins:
 * `paddingTop` over `paddingVertical` over `padding` (and likewise for the other sides).
 */
export function aggregateGridPadding(grid?: GridPaddingStyle): Partial<Padding> | undefined {
    if (!grid) {
        return undefined;
    }

    const { padding, paddingHorizontal, paddingVertical, paddingTop, paddingRight, paddingBottom, paddingLeft } = grid;

    return {
        top: paddingTop ?? paddingVertical ?? padding,
        right: paddingRight ?? paddingHorizontal ?? padding,
        bottom: paddingBottom ?? paddingVertical ?? padding,
        left: paddingLeft ?? paddingHorizontal ?? padding
    };
}

/** Fills the sides a style left out with `fallback`. */
export function resolvePadding(padding: Partial<Padding> | undefined, fallback: number = DEFAULT_PADDING): Padding {
    return {
        top: padding?.top ?? fallback,
        right: padding?.right ?? fallback,
        bottom: padding?.bottom ?? fallback,
        left: padding?.left ?? fallback
    };
}

/** The plot area left inside the SVG once the padding is taken off. Never negative. */
export function plotRect(width: number, height: number, padding: Padding): PlotRect {
    return {
        left: padding.left,
        top: padding.top,
        width: Math.max(0, width - padding.left - padding.right),
        height: Math.max(0, height - padding.top - padding.bottom)
    };
}
