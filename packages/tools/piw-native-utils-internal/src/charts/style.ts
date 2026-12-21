import { GridPaddingStyle } from "./padding";

export type FontWeight = "normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";

/** The customer-facing `grid` style: background, lines and the seven padding keys. */
export interface ChartGridStyle extends GridPaddingStyle {
    backgroundColor?: string;
    dashArray?: string;
    lineColor?: string;
    /** Thickness of the grid lines (line chart). */
    lineWidth?: number;
    /** Same as `lineWidth`; bar and column charts have always called it `width`. */
    width?: number;
}

/** The customer-facing `xAxis` / `yAxis` style. */
export interface ChartAxisStyle {
    color?: string;
    dashArray?: string;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: "normal" | "italic";
    fontWeight?: FontWeight;
    lineColor?: string;
    /** Thickness of the axis line (line chart). */
    lineWidth?: number;
    /** Same as `lineWidth`; bar and column charts have always called it `width`. */
    width?: number;
}

export interface StrokeProps {
    stroke?: string;
    strokeDasharray?: string;
    strokeWidth?: number;
}

export interface GridStyleProps {
    background: { fill?: string };
}

export interface AxisStyleProps {
    axis: StrokeProps;
    grid: StrokeProps;
    tickLabels: {
        fill?: string;
        fontFamily?: string;
        fontSize?: number;
        fontStyle?: "normal" | "italic";
        fontWeight?: FontWeight;
    };
}

export function mapToGridStyle(grid?: ChartGridStyle): GridStyleProps {
    return { background: { fill: grid?.backgroundColor } };
}

/**
 * The look of one axis: its line, the grid lines drawn from its ticks, and its tick labels. Both spellings of the
 * thickness keys are understood (`lineWidth`, or `width` as bar and column charts call it), `lineWidth` first.
 */
export function mapToAxisStyle(grid?: ChartGridStyle, axis?: ChartAxisStyle): AxisStyleProps {
    return {
        axis: {
            stroke: axis?.lineColor,
            strokeDasharray: axis?.dashArray,
            strokeWidth: axis?.lineWidth ?? axis?.width
        },
        grid: {
            stroke: grid?.lineColor,
            strokeDasharray: grid?.dashArray,
            strokeWidth: grid?.lineWidth ?? grid?.width
        },
        tickLabels: {
            fill: axis?.color,
            fontFamily: axis?.fontFamily,
            fontSize: axis?.fontSize,
            fontStyle: axis?.fontStyle,
            fontWeight: axis?.fontWeight
        }
    };
}
