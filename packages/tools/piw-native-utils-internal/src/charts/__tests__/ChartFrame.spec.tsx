import { render } from "@testing-library/react-native";
import Svg, { Line, Path, Rect, Text as SvgText } from "react-native-svg";

import { ChartFrame, ChartFrameProps, DEFAULT_PLOT_FILL } from "../ChartFrame";
import { parseDashArray } from "../dashArray";
import { layoutAxes } from "../layout";
import { mapToAxisStyle, mapToGridStyle } from "../style";

function frameProps(overrides: Partial<ChartFrameProps> = {}, grid = {}, axis = {}): ChartFrameProps {
    const layout = layoutAxes({
        width: 320,
        height: 240,
        padding: { top: 10, right: 10, bottom: 30, left: 32 },
        x: { kind: "number", domain: [0, 10] },
        y: { kind: "number", domain: [0, 100] }
    });
    if (layout.empty) {
        throw new Error("expected a layout");
    }
    return {
        width: 320,
        height: 240,
        plot: layout.plot,
        xTicks: layout.xTicks,
        yTicks: layout.yTicks,
        gridStyle: mapToGridStyle(grid),
        xAxisStyle: mapToAxisStyle(grid, axis),
        yAxisStyle: mapToAxisStyle(grid, axis),
        ...overrides
    };
}

type Props = Record<string, unknown>;
const propsOf = (items: Array<{ props: unknown }>): Props[] => items.map(i => i.props as Props);

describe("dash arrays reach react-native-svg as if the string had been passed to it directly (regression)", () => {
    // react-native-svg turns strokeDasharray into the value its native code receives; compare that processed value
    const processed = (strokeDasharray: unknown): unknown => {
        const view = render(
            <Svg>
                <Line x1={0} y1={0} x2={9} y2={9} stroke="red" strokeDasharray={strokeDasharray as never} />
            </Svg>
        );
        const host = view.UNSAFE_root.findAll(n => (n.type as unknown as string) === "RNSVGLine")[0];
        return JSON.stringify(host.props.strokeDasharray ?? null);
    };

    it.each([
        "5,5",
        "5 5",
        "10 4 2",
        "5% 3%",
        "5px 3px",
        "5, 3%",
        "1em 2em",
        "4pt, 2pt",
        "0.5cm 0.2cm",
        ".5% 1%",
        "5% 3% 1%"
    ])("%j reads the same through parseDashArray as passed as a string", raw => {
        const parsed = parseDashArray(raw);

        expect(parsed).toBeDefined();
        expect(processed(parsed)).toEqual(processed(raw));
    });

    it("is also what a grid, an axis and a frame built from the style hand to react-native-svg", () => {
        const props = frameProps(
            {},
            { lineColor: "silver", dashArray: "5% 3%" },
            { lineColor: "red", dashArray: "5px 3px" }
        );
        const lines = propsOf(render(<ChartFrame {...props} />).UNSAFE_getAllByType(Line));

        lines
            .filter(l => l.stroke === "silver")
            .forEach(l => expect(processed(l.strokeDasharray)).toEqual(processed("5% 3%")));
        lines
            .filter(l => l.stroke === "red")
            .forEach(l => expect(processed(l.strokeDasharray)).toEqual(processed("5px 3px")));
    });
});

describe("ChartFrame", () => {
    it("draws the plot background in the plot area, black unless a colour is set (as Victory did)", () => {
        const [rect] = propsOf(render(<ChartFrame {...frameProps()} />).UNSAFE_getAllByType(Rect));
        const [custom] = propsOf(
            render(<ChartFrame {...frameProps({}, { backgroundColor: "#ff0000" })} />).UNSAFE_getAllByType(Rect)
        );
        const [transparent] = propsOf(
            render(<ChartFrame {...frameProps({}, { backgroundColor: "transparent" })} />).UNSAFE_getAllByType(Rect)
        );

        expect(rect.fill).toBe(DEFAULT_PLOT_FILL);
        expect(rect).toMatchObject({ x: 32, y: 10, width: 278, height: 200 });
        expect(custom.fill).toBe("#ff0000");
        expect(transparent.fill).toBe("transparent");
    });

    it("draws no grid lines unless grid.lineColor is set, then one per tick on each axis", () => {
        const without = render(<ChartFrame {...frameProps()} />).UNSAFE_getAllByType(Line);
        const props = frameProps({}, { lineColor: "silver" });
        const withGrid = render(<ChartFrame {...props} />).UNSAFE_getAllByType(Line);

        // the two axis lines only
        expect(without).toHaveLength(2);
        expect(withGrid).toHaveLength(2 + props.xTicks.length + props.yTicks.length);
    });

    it("draws grid lines 1px thick when grid.lineWidth is not set, like Victory did", () => {
        const lines = propsOf(
            render(<ChartFrame {...frameProps({}, { lineColor: "silver" })} />).UNSAFE_getAllByType(Line)
        );
        const gridLines = lines.filter(l => l.stroke === "silver");

        expect(gridLines.length).toBeGreaterThan(0);
        gridLines.forEach(l => expect(l.strokeWidth).toBe(1));
    });

    it.each([
        ["5,5", ["5", "5"]],
        ["10 4 2", ["10", "4", "2"]],
        ["5% 3%", ["5%", "3%"]],
        ["5px 3px", ["5px", "3px"]],
        ["nonsense", undefined]
    ])("turns grid.dashArray %j into %j for the grid lines", (dashArray, expected) => {
        const lines = propsOf(
            render(<ChartFrame {...frameProps({}, { lineColor: "silver", dashArray })} />).UNSAFE_getAllByType(Line)
        );

        lines.filter(l => l.stroke === "silver").forEach(l => expect(l.strokeDasharray).toEqual(expected));
    });

    it("draws the y axis along the left edge and the x axis along the bottom edge of the plot", () => {
        const [yAxis, xAxis] = propsOf(render(<ChartFrame {...frameProps()} />).UNSAFE_getAllByType(Line));

        expect(yAxis).toMatchObject({ x1: 32, x2: 32, y1: 10, y2: 210 });
        expect(xAxis).toMatchObject({ x1: 32, x2: 310, y1: 210, y2: 210 });
    });

    it("styles each axis from its own style: colour, thickness and dash array", () => {
        const x = mapToAxisStyle({}, { lineColor: "red", lineWidth: 3, dashArray: "4 2" });
        const y = mapToAxisStyle({}, { lineColor: "blue", width: 5 });
        const [yAxis, xAxis] = propsOf(
            render(<ChartFrame {...frameProps({ xAxisStyle: x, yAxisStyle: y })} />).UNSAFE_getAllByType(Line)
        );

        expect(xAxis).toMatchObject({ stroke: "red", strokeWidth: 3, strokeDasharray: ["4", "2"] });
        expect(yAxis).toMatchObject({ stroke: "blue", strokeWidth: 5 });
        expect(yAxis.strokeDasharray).toBeUndefined();
    });

    it("draws a label per tick, with the font style from the axis style and the anchors from the layout", () => {
        const props = frameProps(
            {},
            {},
            { color: "green", fontSize: 11, fontStyle: "italic", fontWeight: "700", fontFamily: "Serif" }
        );
        const labels = propsOf(render(<ChartFrame {...props} />).UNSAFE_getAllByType(SvgText));

        expect(labels).toHaveLength(props.xTicks.length + props.yTicks.length);
        labels.forEach(l =>
            expect(l).toMatchObject({
                fill: "green",
                fontSize: 11,
                fontStyle: "italic",
                fontWeight: "700",
                fontFamily: "Serif"
            })
        );
        expect(labels.map(l => l.textAnchor)).toEqual([...props.xTicks, ...props.yTicks].map(t => t.labelAnchor));
    });

    it("renders what the chart draws on top, after the axes", () => {
        const { UNSAFE_getAllByType } = render(
            <ChartFrame {...frameProps()}>
                <Path d="M0,0L10,10" />
            </ChartFrame>
        );

        expect(UNSAFE_getAllByType(Path)).toHaveLength(1);
    });
});
