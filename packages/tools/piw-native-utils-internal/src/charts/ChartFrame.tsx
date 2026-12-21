import { ReactElement, ReactNode } from "react";
import { G, Line, Rect, Svg, Text as SvgText } from "react-native-svg";

import { parseDashArray } from "./dashArray";
import { Tick } from "./layout";
import { PlotRect } from "./padding";
import { AxisStyleProps, GridStyleProps } from "./style";
import { DEFAULT_LABEL_FONT_SIZE, LABEL_PADDING } from "./text";

// Defaults mirror the Victory grayscale theme the charts used before: a dark axis line and labels, no grid lines.
const DEFAULT_INK = "#252525";
/**
 * Victory drew the plot area with react-native-svg's default fill, which is black, when `grid.backgroundColor` was
 * not set, and existing apps look like that. It stays black by default; set the colour (or "transparent") to change it.
 */
export const DEFAULT_PLOT_FILL = "black";

export interface ChartFrameProps {
    width: number;
    height: number;
    plot: PlotRect;
    xTicks: Tick[];
    yTicks: Tick[];
    gridStyle: GridStyleProps;
    xAxisStyle: AxisStyleProps;
    yAxisStyle: AxisStyleProps;
    /** What the chart draws on top of the frame: lines, bars, markers... */
    children?: ReactNode;
}

/**
 * The furniture every chart shares: plot background, grid lines, the two axis lines and their tick labels, drawn in an
 * SVG that the series are drawn into.
 */
export function ChartFrame(props: ChartFrameProps): ReactElement {
    const { width, height, plot, xTicks, yTicks, gridStyle, xAxisStyle, yAxisStyle, children } = props;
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
                      strokeDasharray={parseDashArray(style.grid.strokeDasharray)}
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

    return (
        <Svg width={width} height={height}>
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
                    strokeDasharray={parseDashArray(yAxisStyle.axis.strokeDasharray)}
                />
                <Line
                    x1={plot.left}
                    x2={right}
                    y1={bottom}
                    y2={bottom}
                    stroke={xAxisStyle.axis.stroke ?? DEFAULT_INK}
                    strokeWidth={xAxisStyle.axis.strokeWidth ?? 1}
                    strokeDasharray={parseDashArray(xAxisStyle.axis.strokeDasharray)}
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
            {children}
        </Svg>
    );
}
