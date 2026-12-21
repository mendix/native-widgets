import { ReactElement, memo } from "react";
import { G, Path } from "react-native-svg";

import { AxisStyleProps, ChartFrame, GridStyleProps, parseDashArray } from "@mendix/piw-native-utils-internal/charts";

import { ChartModel } from "../utils/ChartModel";
import { DEFAULT_MARKER_SIZE, MarkerSymbol, markersPath } from "../utils/MarkerSymbols";
import { LineStyleProps, MarkerStyleProps } from "../utils/StyleUtils";

const DEFAULT_LINE_WIDTH = 2;

export interface SvgChartSeries {
    path: string;
    markerPoints: Float64Array;
    color: string;
    lineStyle: LineStyleProps["data"];
    marker?: {
        symbol: MarkerSymbol;
        size?: number;
        style: MarkerStyleProps["data"];
        underneath: boolean;
    };
}

export interface SvgLineChartProps {
    width: number;
    height: number;
    model: ChartModel;
    gridStyle: GridStyleProps;
    xAxisStyle: AxisStyleProps;
    yAxisStyle: AxisStyleProps;
    series: SvgChartSeries[];
}

/** The line chart: the shared chart frame (background, grid, axes, labels) with the lines and markers drawn in it. */
function SvgLineChartImpl(props: SvgLineChartProps): ReactElement {
    const { width, height, model, gridStyle, xAxisStyle, yAxisStyle, series } = props;

    const renderMarkers = (s: SvgChartSeries, key: string): ReactElement | null => {
        if (!s.marker || s.markerPoints.length === 0) {
            return null;
        }
        const { symbol, size, style } = s.marker;
        return (
            <Path
                key={key}
                d={markersPath(s.markerPoints, symbol, size ?? DEFAULT_MARKER_SIZE)}
                fill={style.fill ?? s.color}
                stroke={style.stroke}
                strokeWidth={style.stroke ? style.strokeWidth ?? 1 : undefined}
            />
        );
    };

    return (
        <ChartFrame
            width={width}
            height={height}
            plot={model.plot}
            xTicks={model.xTicks}
            yTicks={model.yTicks}
            gridStyle={gridStyle}
            xAxisStyle={xAxisStyle}
            yAxisStyle={yAxisStyle}
        >
            {series.map((s, index) => (
                <G key={`series-${index}`}>
                    {s.marker?.underneath ? renderMarkers(s, "markers-under") : null}
                    {s.path ? (
                        <Path
                            d={s.path}
                            fill="none"
                            stroke={s.lineStyle.stroke ?? s.color}
                            strokeWidth={s.lineStyle.strokeWidth ?? DEFAULT_LINE_WIDTH}
                            strokeDasharray={parseDashArray(s.lineStyle.strokeDasharray)}
                            strokeLinecap={
                                s.lineStyle.strokeLinecap === "flat" ? "butt" : s.lineStyle.strokeLinecap ?? "round"
                            }
                            strokeLinejoin="round"
                        />
                    ) : null}
                    {!s.marker?.underneath ? renderMarkers(s, "markers-over") : null}
                </G>
            ))}
        </ChartFrame>
    );
}

export const SvgLineChart = memo(SvgLineChartImpl);
