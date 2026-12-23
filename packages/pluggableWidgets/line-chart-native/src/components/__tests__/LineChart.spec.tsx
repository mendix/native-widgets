import { act, render } from "@testing-library/react-native";
import { View } from "react-native";

import { LineChart, LineChartProps, LineChartSeries } from "../LineChart";
import { defaultLineChartStyle } from "../../ui/Styles";

function numericSeries(n: number, overrides: Partial<LineChartSeries> = {}): LineChartSeries {
    return {
        dataPoints: Array.from({ length: n }, (_, i) => ({ x: i, y: Math.sin(i / 25) * 50 + 50 })),
        interpolation: "linear",
        lineStyle: "line",
        name: "Series",
        ...overrides
    };
}

function renderChart(
    props: Partial<LineChartProps> = {},
    size = { width: 320, height: 240 }
): ReturnType<typeof render> {
    const component = render(
        <LineChart
            name="chart"
            lines={[numericSeries(50)]}
            style={defaultLineChartStyle}
            showLegend={false}
            {...props}
        />
    );
    const layoutView = component.UNSAFE_getAllByType(View).find(v => v.props.onLayout);
    act(() => layoutView?.props.onLayout({ nativeEvent: { layout: size } }));
    return component;
}

const paths = (component: ReturnType<typeof render>): Array<{ props: { d: string } }> =>
    component.UNSAFE_root.findAll(n => (n.type as unknown as string) === "RNSVGPath") as never;

describe("LineChart (SVG renderer)", () => {
    it("draws nothing until the container reports its size", () => {
        const component = render(
            <LineChart name="chart" lines={[numericSeries(50)]} style={defaultLineChartStyle} showLegend={false} />
        );

        expect(paths(component)).toHaveLength(0);
    });

    describe("plot area background", () => {
        const plotRect = (component: ReturnType<typeof render>): { props: { fill?: unknown } } | undefined =>
            (
                component.UNSAFE_root.findAll(n => (n.type as unknown as string) === "RNSVGRect") as never as Array<{
                    props: { fill?: unknown; width?: number };
                }>
            )[0];

        it("is drawn black when grid.backgroundColor is not set, exactly like the Victory-based widget", () => {
            const component = renderChart();

            expect(plotRect(component)).toBeDefined();
            // react-native-svg turns a colour string into a processed native value; compare against a known black
            const black = renderChart({
                style: { ...defaultLineChartStyle, grid: { ...defaultLineChartStyle.grid, backgroundColor: "black" } }
            });
            expect(plotRect(component)?.props.fill).toEqual(plotRect(black)?.props.fill);
        });

        it("uses grid.backgroundColor when it is set", () => {
            const red = renderChart({
                style: { ...defaultLineChartStyle, grid: { ...defaultLineChartStyle.grid, backgroundColor: "#ff0000" } }
            });
            const black = renderChart();

            expect(plotRect(red)?.props.fill).not.toEqual(plotRect(black)?.props.fill);
        });

        it("can still be made transparent explicitly", () => {
            const transparent = renderChart({
                style: {
                    ...defaultLineChartStyle,
                    grid: { ...defaultLineChartStyle.grid, backgroundColor: "transparent" }
                }
            });
            const black = renderChart();

            expect(plotRect(transparent)?.props.fill).not.toEqual(plotRect(black)?.props.fill);
        });
    });

    it("draws exactly one path per series", () => {
        const component = renderChart({ lines: [numericSeries(500), numericSeries(500), numericSeries(500)] });

        expect(paths(component)).toHaveLength(3);
    });

    it("draws the markers of a series as one batched path, not one element per point", () => {
        const component = renderChart({ lines: [numericSeries(300, { lineStyle: "lineWithMarkers" })] });

        // 1 line + 1 markers path, regardless of the number of points
        expect(paths(component)).toHaveLength(2);
    });

    it("draws markers underneath the line when the custom style asks for it", () => {
        const style = {
            ...defaultLineChartStyle,
            lines: { customLineStyles: { under: { markers: { display: "underneath" as const } } } }
        };
        const component = renderChart({
            style,
            lines: [numericSeries(40, { lineStyle: "custom", customLineStyle: "under" })]
        });
        const [first, second] = paths(component);

        // markers are closed shapes (end with Z), the line is not; underneath means markers come first
        expect(first.props.d.endsWith("Z")).toBe(true);
        expect(second.props.d.endsWith("Z")).toBe(false);
    });

    it("does not draw markers for a custom style with display false", () => {
        const style = {
            ...defaultLineChartStyle,
            lines: { customLineStyles: { none: { markers: { display: "false" as const } } } }
        };
        const component = renderChart({
            style,
            lines: [numericSeries(40, { lineStyle: "custom", customLineStyle: "none" })]
        });

        expect(paths(component)).toHaveLength(1);
    });

    it("keeps a big marker on the data maximum inside the chart under Atlas's 8px padding", () => {
        const style = {
            ...defaultLineChartStyle,
            grid: { paddingTop: 8, paddingRight: 8, paddingBottom: 32, paddingLeft: 32 },
            lines: {
                customLineStyles: {
                    big: { markers: { display: "onTop" as const, symbol: "circle" as const, size: 8 } }
                }
            }
        };
        const component = renderChart(
            { style, lines: [numericSeries(7, { lineStyle: "custom", customLineStyle: "big" })] },
            { width: 320, height: 240 }
        );
        const markers = paths(component).find(p => p.props.d.endsWith("Z"));
        const numbers = (markers?.props.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

        // circle path: absolute start point "M x,y", then relative arcs; the start is the leftmost point of the first marker
        expect(markers).toBeDefined();
        const xs = numbers.filter((_, i) => i % 2 === 0).slice(0, 1);
        const ys = numbers.filter((_, i) => i % 2 === 1).slice(0, 1);
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
        expect(Math.min(...ys) - 8).toBeGreaterThanOrEqual(0);
    });

    it("keeps the path small for big datasets by downsampling to about 2 points per pixel", () => {
        const component = renderChart({ lines: [numericSeries(20_000, { lineStyle: "lineWithMarkers" })] });
        const [line, markers] = paths(component);

        const lineSegments = (line.props.d.match(/L/g) ?? []).length;
        const markerShapes = (markers.props.d.match(/M/g) ?? []).length;
        // plot width = 320 - 30 - 10 = 280px => at most 560 points
        expect(lineSegments).toBeLessThanOrEqual(560);
        expect(markerShapes).toBeLessThanOrEqual(560);
    });

    it("uses curved segments for catmullRom interpolation", () => {
        const component = renderChart({ lines: [numericSeries(60, { interpolation: "catmullRom" })] });

        expect(paths(component)[0].props.d).toContain("C");
    });

    it("renders Date x values on a time axis", () => {
        const start = Date.UTC(2025, 0, 1);
        const dated: LineChartSeries = {
            dataPoints: Array.from({ length: 60 }, (_, i) => ({ x: new Date(start + i * 3_600_000), y: i })),
            interpolation: "linear",
            lineStyle: "line",
            xFormatter: x => (x instanceof Date ? `d${x.getUTCDate()}` : String(x))
        };
        const component = renderChart({ lines: [dated] });

        expect(paths(component)).toHaveLength(1);
        expect(JSON.stringify(component.toJSON())).toMatch(/"d1"/);
    });

    it("shows the error message when series have different data types", () => {
        const dated: LineChartSeries = {
            dataPoints: [{ x: new Date(), y: 1 }],
            interpolation: "linear",
            lineStyle: "line"
        };
        const component = renderChart({ lines: [numericSeries(10), dated] });

        expect(
            component.getByText("Data types of data points belonging to different series aren't equal")
        ).toBeTruthy();
        expect(paths(component)).toHaveLength(0);
    });

    it("renders the legend and axis labels", () => {
        const component = renderChart({
            showLegend: true,
            xAxisLabel: "Time",
            yAxisLabel: "Value",
            lines: [numericSeries(10, { name: "Revenue" })]
        });

        expect(component.getByText("Revenue")).toBeTruthy();
        expect(component.getByText("Time")).toBeTruthy();
        expect(component.getByText("Value")).toBeTruthy();
    });

    it("does not crash with a flat line, a single point or no data", () => {
        const flat = numericSeries(20, {});
        flat.dataPoints = flat.dataPoints.map(p => ({ x: p.x as number, y: 7 })) as LineChartSeries["dataPoints"];
        const single = numericSeries(1);
        const empty = numericSeries(0);

        expect(() => renderChart({ lines: [flat] })).not.toThrow();
        expect(() => renderChart({ lines: [single] })).not.toThrow();
        expect(() => renderChart({ lines: [empty] })).not.toThrow();
    });
});
