import { ReactElement, memo } from "react";
import Svg, { G, Line, Path, Rect, Text as SvgText } from "react-native-svg";

import { ChartModel, DEFAULT_LABEL_FONT_SIZE, LABEL_PADDING, Tick } from "../utils/ChartModel";
import { DEFAULT_MARKER_SIZE, MarkerSymbol, markersPath } from "../utils/MarkerSymbols";
import { AxisStyleProps, GridStyleProps, LineStyleProps, MarkerStyleProps } from "../utils/StyleUtils";

// Defaults mirror the Victory grayscale theme the widget used before: dark axis line, 14px labels, no grid lines.
const DEFAULT_INK = "#252525";
const DEFAULT_PLOT_FILL = "black";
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

function SvgLineChartImpl(props: SvgLineChartProps): ReactElement {
    const { width, height, model, gridStyle, xAxisStyle, yAxisStyle, series } = props;
    const { plot, xTicks, yTicks } = model;
    const right = plot.left + plot.width;
    const bottom = plot.top + plot.height;

    const renderGrid = (ticks: Tick[], style: AxisStyleProps, vertical: boolean): ReactElement[] | null =>
        style.grid.stroke
            ? ticks.map((tick, index) => (
                  <Line
                      key={`grid-${vertical ? "x" : "y"}-${index}`}
                      x1={vertical ? tick.position : plot.left}
                      x2={vertical ? tick.position : right}
                      y1={vertical ? plot.top : tick.position}
                      y2={vertical ? bottom : tick.position}
                      stroke={style.grid.stroke}
                      strokeWidth={style.grid.strokeWidth ?? 1}
                      strokeDasharray={style.grid.strokeDasharray}
                  />
              ))
            : null;

    const labelProps = (style: AxisStyleProps): Record<string, unknown> => ({
        fill: style.tickLabels.fill ?? DEFAULT_INK,
        fontSize: style.tickLabels.fontSize ?? DEFAULT_LABEL_FONT_SIZE,
        fontFamily: style.tickLabels.fontFamily,
        fontStyle: style.tickLabels.fontStyle,
        fontWeight: style.tickLabels.fontWeight
    });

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
        <Svg width={width} height={height}>
            {/* Unset fill is black on purpose: Victory drew the plot area with react-native-svg's default fill (black)
                when `grid.backgroundColor` was not set, and existing apps rely on that look. */}
            <Rect
                x={plot.left}
                y={plot.top}
                width={plot.width}
                height={plot.height}
                fill={gridStyle.background.fill ?? DEFAULT_PLOT_FILL}
            />
            {renderGrid(yTicks, yAxisStyle, false)}
            {renderGrid(xTicks, xAxisStyle, true)}
            <G>
                <Line
                    x1={plot.left}
                    x2={plot.left}
                    y1={plot.top}
                    y2={bottom}
                    stroke={yAxisStyle.axis.stroke ?? DEFAULT_INK}
                    strokeWidth={yAxisStyle.axis.strokeWidth ?? 1}
                    strokeDasharray={yAxisStyle.axis.strokeDasharray}
                />
                <Line
                    x1={plot.left}
                    x2={right}
                    y1={bottom}
                    y2={bottom}
                    stroke={xAxisStyle.axis.stroke ?? DEFAULT_INK}
                    strokeWidth={xAxisStyle.axis.strokeWidth ?? 1}
                    strokeDasharray={xAxisStyle.axis.strokeDasharray}
                />
            </G>
            {xTicks.map((tick, index) => {
                const fontSize = xAxisStyle.tickLabels.fontSize ?? DEFAULT_LABEL_FONT_SIZE;
                return (
                    <SvgText
                        key={`xl-${index}`}
                        x={tick.labelX}
                        y={bottom + LABEL_PADDING + fontSize * 0.8}
                        textAnchor={tick.labelAnchor}
                        {...labelProps(xAxisStyle)}
                    >
                        {tick.label}
                    </SvgText>
                );
            })}
            {yTicks.map((tick, index) => {
                const fontSize = yAxisStyle.tickLabels.fontSize ?? DEFAULT_LABEL_FONT_SIZE;
                return (
                    <SvgText
                        key={`yl-${index}`}
                        x={tick.labelX}
                        y={tick.position + fontSize * 0.35}
                        textAnchor={tick.labelAnchor}
                        {...labelProps(yAxisStyle)}
                    >
                        {tick.label}
                    </SvgText>
                );
            })}
            {series.map((s, index) => (
                <G key={`series-${index}`}>
                    {s.marker?.underneath ? renderMarkers(s, "markers-under") : null}
                    {s.path ? (
                        <Path
                            d={s.path}
                            fill="none"
                            stroke={s.lineStyle.stroke ?? s.color}
                            strokeWidth={s.lineStyle.strokeWidth ?? DEFAULT_LINE_WIDTH}
                            strokeDasharray={s.lineStyle.strokeDasharray}
                            strokeLinecap={
                                s.lineStyle.strokeLinecap === "flat" ? "butt" : s.lineStyle.strokeLinecap ?? "round"
                            }
                            strokeLinejoin="round"
                        />
                    ) : null}
                    {!s.marker?.underneath ? renderMarkers(s, "markers-over") : null}
                </G>
            ))}
        </Svg>
    );
}

export const SvgLineChart = memo(SvgLineChartImpl);
