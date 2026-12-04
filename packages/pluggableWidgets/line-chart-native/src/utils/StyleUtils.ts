import { LineChartAxisStyle, LineChartGridStyle, LineChartLineStyle } from "../ui/Styles";
import { Padding } from "./ChartModel";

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
        fontWeight?: LineChartAxisStyle<"X">["fontWeight"];
    };
}

export interface LineStyleProps {
    data: StrokeProps & { strokeLinecap?: "flat" | "round" };
}

export interface MarkerStyleProps {
    data: { fill?: string; stroke?: string; strokeWidth?: number };
}

export function mapToGridStyle(gridStyle?: LineChartGridStyle): GridStyleProps {
    return {
        background: {
            fill: gridStyle?.backgroundColor
        }
    };
}

export function mapToAxisStyle<T extends "X" | "Y">(
    gridStyle?: LineChartGridStyle,
    axisStyle?: LineChartAxisStyle<T>
): AxisStyleProps {
    return {
        axis: {
            stroke: axisStyle?.lineColor,
            strokeDasharray: axisStyle?.dashArray,
            strokeWidth: axisStyle?.lineWidth
        },
        grid: {
            stroke: gridStyle?.lineColor,
            strokeDasharray: gridStyle?.dashArray,
            strokeWidth: gridStyle?.lineWidth
        },
        tickLabels: {
            fill: axisStyle?.color,
            fontFamily: axisStyle?.fontFamily,
            fontSize: axisStyle?.fontSize,
            fontStyle: axisStyle?.fontStyle,
            fontWeight: axisStyle?.fontWeight
        }
    };
}

export function mapToLineStyle(lineStyle: LineChartLineStyle["line"]): LineStyleProps {
    return {
        data: {
            stroke: lineStyle?.lineColor,
            strokeDasharray: lineStyle?.dashArray,
            strokeLinecap: lineStyle?.ending,
            strokeWidth: lineStyle?.lineWidth
        }
    };
}
export function mapToMarkerStyle(markersStyle: LineChartLineStyle["markers"]): MarkerStyleProps {
    return {
        data: {
            fill: markersStyle?.backgroundColor,
            stroke: markersStyle?.borderColor,
            strokeWidth: markersStyle?.borderWidth
        }
    };
}

export function aggregateGridPadding(gridStyle?: LineChartGridStyle): Partial<Padding> | undefined {
    if (!gridStyle) {
        return;
    }

    const { padding, paddingHorizontal, paddingVertical, paddingTop, paddingRight, paddingBottom, paddingLeft } =
        gridStyle;

    return {
        top: paddingTop ?? paddingVertical ?? padding,
        right: paddingRight ?? paddingHorizontal ?? padding,
        bottom: paddingBottom ?? paddingVertical ?? padding,
        left: paddingLeft ?? paddingHorizontal ?? padding
    };
}
