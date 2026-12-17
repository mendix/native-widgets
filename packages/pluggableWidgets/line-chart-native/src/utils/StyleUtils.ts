import { StrokeProps } from "@mendix/piw-native-utils-internal/charts";

import { LineChartLineStyle } from "../ui/Styles";

// The grid, axis and padding mapping is the same for every chart widget and lives in @mendix/piw-native-utils-internal/charts.
export {
    AxisStyleProps,
    GridStyleProps,
    StrokeProps,
    aggregateGridPadding,
    mapToAxisStyle,
    mapToGridStyle
} from "@mendix/piw-native-utils-internal/charts";

export interface LineStyleProps {
    data: StrokeProps & { strokeLinecap?: "flat" | "round" };
}

export interface MarkerStyleProps {
    data: { fill?: string; stroke?: string; strokeWidth?: number };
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
