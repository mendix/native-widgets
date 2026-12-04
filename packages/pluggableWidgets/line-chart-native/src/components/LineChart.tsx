import { ReactElement, useMemo, useCallback, useState } from "react";
import { View, LayoutChangeEvent, Text } from "react-native";

import { extractStyles } from "@mendix/pluggable-widgets-tools";

import { Legend } from "./Legend";
import { SvgChartSeries, SvgLineChart } from "./SvgLineChart";
import { LineChartStyle } from "../ui/Styles";
import { AxisKind, Interpolation, buildChartModel } from "../utils/ChartModel";
import { DEFAULT_MARKER_SIZE, symbolExtent } from "../utils/MarkerSymbols";
import {
    mapToAxisStyle,
    mapToGridStyle,
    mapToLineStyle,
    mapToMarkerStyle,
    aggregateGridPadding
} from "../utils/StyleUtils";

// Victory's default padding when the grid style defines none.
const DEFAULT_PADDING = 50;

export interface LineChartProps {
    name: string;
    lines: LineChartSeries[];
    style: LineChartStyle;
    showLegend: boolean;
    xAxisLabel?: string;
    yAxisLabel?: string;
    warningPrefix?: string;
}

export interface LineChartSeries {
    dataPoints: LineChartDataPoints;
    xFormatter?: (xValue: number | Date) => string;
    yFormatter?: (yValue: number | Date) => string;
    interpolation: Interpolation;
    name?: string;
    lineStyle: "line" | "lineWithMarkers" | "custom";
    customLineStyle?: string;
}

export type LineChartDataPoints =
    | Array<LineChartDataPoint<number, number>>
    | Array<LineChartDataPoint<number, Date>>
    | Array<LineChartDataPoint<Date, number>>
    | Array<LineChartDataPoint<Date, Date>>;

export interface LineChartDataPoint<X extends number | Date, Y extends number | Date> {
    x: X;
    y: Y;
}

export function LineChart(props: LineChartProps): ReactElement | null {
    const { lines, showLegend, style, warningPrefix, xAxisLabel, yAxisLabel } = props;

    const warningMessagePrefix = useMemo(() => (warningPrefix ? warningPrefix + "i" : "I"), [warningPrefix]);

    const dataTypesResult = useMemo(() => getDataTypes(lines), [lines]);

    // Line Chart user-styling may be missing for certain series. A palette is passed, any missing line colours
    // fallback to a colour from the palette.
    const normalizedLineColors: string[] = useMemo(() => {
        const lineColorPalette = style.lines?.lineColorPalette?.split(";");

        const result = lines.reduce<{ colors: string[]; paletteIndex: number }>(
            (acc, _series) => {
                const configuredStyle = !_series.customLineStyle
                    ? null
                    : style.lines?.customLineStyles?.[_series.customLineStyle]?.line?.lineColor;

                if (typeof configuredStyle !== "string") {
                    const lineColor = lineColorPalette?.[acc.paletteIndex] || "black";
                    const nextIndex = lineColorPalette
                        ? (acc.paletteIndex + 1) % lineColorPalette.length
                        : acc.paletteIndex;

                    return {
                        colors: [...acc.colors, lineColor],
                        paletteIndex: nextIndex
                    };
                }

                return {
                    colors: [...acc.colors, configuredStyle],
                    paletteIndex: acc.paletteIndex
                };
            },
            { colors: [], paletteIndex: 0 }
        );

        return result.colors;
    }, [lines, style]);

    // Per-series drawing options (colour, line style, markers). Independent of the chart size.
    const seriesOptions = useMemo(() => {
        if (!dataTypesResult || dataTypesResult instanceof Error) {
            return null;
        }

        return lines.map((series, index) => {
            const { lineStyle, customLineStyle } = series;

            const seriesStyle =
                style.lines?.customLineStyles && customLineStyle
                    ? style.lines.customLineStyles[customLineStyle]
                    : undefined;

            const displayMarker = seriesStyle?.markers?.display;

            if (
                displayMarker !== undefined &&
                !(displayMarker === "false" || displayMarker === "underneath" || displayMarker === "onTop")
            ) {
                console.warn(
                    `${warningMessagePrefix}nvalid value for series marker style property, display, valid values are "false", "underneath" and "onTop".`
                );
            }

            const showMarkers =
                lineStyle === "lineWithMarkers" ||
                (lineStyle === "custom" && seriesStyle?.markers?.display && seriesStyle.markers.display !== "false");

            const markerStyle = mapToMarkerStyle(seriesStyle?.markers).data;
            const markerSymbol = seriesStyle?.markers?.symbol ?? ("circle" as const);
            const markerSize = seriesStyle?.markers?.size;

            return {
                color: normalizedLineColors[index],
                lineStyle: mapToLineStyle(seriesStyle?.line).data,
                marker: showMarkers
                    ? {
                          symbol: markerSymbol,
                          size: markerSize,
                          style: markerStyle,
                          underneath: displayMarker === "underneath",
                          // reach from the marker centre: the symbol itself plus half of its border (drawn only with a border colour)
                          extent:
                              symbolExtent(markerSymbol, markerSize ?? DEFAULT_MARKER_SIZE) +
                              (markerStyle.stroke ? (markerStyle.strokeWidth ?? 1) / 2 : 0)
                      }
                    : undefined
            };
        });
    }, [dataTypesResult, lines, style, normalizedLineColors, warningMessagePrefix]);

    const [firstSeries] = lines;

    const axisLabelStyles = useMemo(() => {
        const [extractedXAxisLabelStyle, xAxisLabelStyle] = extractStyles(style.xAxis?.label, ["relativePositionGrid"]);
        const [extractedYAxisLabelStyle, yAxisLabelStyle] = extractStyles(style.yAxis?.label, ["relativePositionGrid"]);

        if (
            !(
                extractedXAxisLabelStyle.relativePositionGrid === "bottom" ||
                extractedXAxisLabelStyle.relativePositionGrid === "right"
            )
        ) {
            if (extractedXAxisLabelStyle.relativePositionGrid !== undefined) {
                console.warn(
                    `${warningMessagePrefix}nvalid value for X axis label style property, relativePositionGrid, valid values are "bottom" and "right".`
                );
            }

            extractedXAxisLabelStyle.relativePositionGrid = "bottom";
        }

        if (
            !(
                extractedYAxisLabelStyle.relativePositionGrid === "top" ||
                extractedYAxisLabelStyle.relativePositionGrid === "left"
            )
        ) {
            if (extractedYAxisLabelStyle.relativePositionGrid !== undefined) {
                console.warn(
                    `${warningMessagePrefix}nvalid value for Y axis label style property, relativePositionGrid, valid values are "top" and "left".`
                );
            }

            extractedYAxisLabelStyle.relativePositionGrid = "top";
        }

        return {
            extractedXAxisLabelStyle,
            xAxisLabelStyle,
            extractedYAxisLabelStyle,
            yAxisLabelStyle
        };
    }, [style, warningMessagePrefix]);

    const xAxisLabelComponent = xAxisLabel ? <Text style={axisLabelStyles.xAxisLabelStyle}>{xAxisLabel}</Text> : null;
    const yAxisLabelComponent = yAxisLabel ? <Text style={axisLabelStyles.yAxisLabelStyle}>{yAxisLabel}</Text> : null;

    const [chartDimensions, setChartDimensions] = useState<{ height?: number; width?: number }>();

    const updateChartDimensions = useCallback(
        (event: LayoutChangeEvent) => {
            const { height, width } = event.nativeEvent.layout;
            setChartDimensions({ height: height <= 0 ? undefined : height, width: width <= 0 ? undefined : width });
        },
        [setChartDimensions]
    );

    // Geometry (scales, ticks, paths) only depends on data, grid padding and size, not on colours or line styles.
    const model = useMemo(() => {
        if (!seriesOptions || !chartDimensions?.width || !chartDimensions.height || dataTypesResult instanceof Error) {
            return null;
        }

        const padding = aggregateGridPadding(style.grid);
        const kindOf = (dataType?: string): AxisKind =>
            dataType === undefined || dataType === "number" ? "number" : "time";

        return buildChartModel({
            width: chartDimensions.width,
            height: chartDimensions.height,
            padding: {
                top: padding?.top ?? DEFAULT_PADDING,
                right: padding?.right ?? DEFAULT_PADDING,
                bottom: padding?.bottom ?? DEFAULT_PADDING,
                left: padding?.left ?? DEFAULT_PADDING
            },
            xKind: kindOf(dataTypesResult?.x),
            yKind: kindOf(dataTypesResult?.y),
            series: lines.map((series, index) => ({
                dataPoints: series.dataPoints,
                interpolation: series.interpolation,
                markers: seriesOptions[index].marker !== undefined,
                markerExtent: seriesOptions[index].marker?.extent
            })),
            xFormatter: firstSeries?.xFormatter,
            yFormatter: firstSeries?.yFormatter,
            xFontSize: style.xAxis?.fontSize,
            yFontSize: style.yAxis?.fontSize
        });
    }, [seriesOptions, chartDimensions, dataTypesResult, style.grid, style.xAxis, style.yAxis, lines, firstSeries]);

    const svgSeries: SvgChartSeries[] | null = useMemo(
        () =>
            model && seriesOptions
                ? model.series.map((modelSeries, index) => ({ ...modelSeries, ...seriesOptions[index] }))
                : null,
        [model, seriesOptions]
    );

    const chartStyles = useMemo(
        () => ({
            grid: mapToGridStyle(style.grid),
            x: mapToAxisStyle(style.grid, style.xAxis),
            y: mapToAxisStyle(style.grid, style.yAxis)
        }),
        [style.grid, style.xAxis, style.yAxis]
    );

    return (
        <View style={style.container} testID={props.name}>
            {dataTypesResult instanceof Error ? (
                <Text style={style.errorMessage}>{dataTypesResult.message}</Text>
            ) : (
                <View style={style.chart}>
                    <View style={{ flex: 1 }}>
                        {axisLabelStyles.extractedYAxisLabelStyle.relativePositionGrid === "top"
                            ? yAxisLabelComponent
                            : null}
                        <View style={{ flex: 1, flexDirection: "row" }}>
                            {axisLabelStyles.extractedYAxisLabelStyle.relativePositionGrid === "left"
                                ? yAxisLabelComponent
                                : null}

                            <View onLayout={updateChartDimensions} style={{ flex: 1 }}>
                                {chartDimensions?.width && chartDimensions.height && model && svgSeries ? (
                                    <SvgLineChart
                                        width={chartDimensions.width}
                                        height={chartDimensions.height}
                                        model={model}
                                        gridStyle={chartStyles.grid}
                                        xAxisStyle={chartStyles.x}
                                        yAxisStyle={chartStyles.y}
                                        series={svgSeries}
                                    />
                                ) : null}
                            </View>

                            {axisLabelStyles.extractedXAxisLabelStyle.relativePositionGrid === "right"
                                ? xAxisLabelComponent
                                : null}
                        </View>
                        {axisLabelStyles.extractedXAxisLabelStyle.relativePositionGrid === "bottom"
                            ? xAxisLabelComponent
                            : null}
                    </View>

                    {showLegend ? (
                        <Legend style={style.legend} items={lines} itemColors={normalizedLineColors} />
                    ) : null}
                </View>
            )}
        </View>
    );
}

type DataTypeResult = { x: string; y: string };

function getDataTypes(series: LineChartSeries[]): DataTypeResult | Error | undefined {
    let dataTypes: DataTypeResult | undefined;

    for (const element of series) {
        const { dataPoints } = element;

        if (dataPoints.length > 0) {
            const { x, y } = dataPoints[0];
            const xDataType = typeof x;
            const yDataType = typeof y;

            if (!dataTypes) {
                dataTypes = { x: xDataType, y: yDataType };
            } else if (dataTypes && (dataTypes.x !== xDataType || dataTypes.y !== yDataType)) {
                return new Error("Data types of data points belonging to different series aren't equal");
            }
        }
    }
    return dataTypes;
}
