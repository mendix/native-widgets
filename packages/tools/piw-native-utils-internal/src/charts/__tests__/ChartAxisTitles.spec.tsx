import { render } from "@testing-library/react-native";
import { View } from "react-native";

import { ChartAxisTitles, ChartAxisTitlesProps } from "../ChartAxisTitles";

interface Node {
    type: string;
    props?: Record<string, unknown>;
    children?: Array<Node | string> | null;
}
interface Placement {
    top?: string;
    left?: string;
    right?: string;
    bottom?: string;
    chart: boolean;
}

const asNode = (n: Node | string | undefined): Node | undefined => (typeof n === "string" ? undefined : n);
const textOf = (n: Node | string | undefined): string | undefined =>
    asNode(n)?.type === "Text" ? String(asNode(n)?.children?.[0]) : undefined;

/** Reads where each title ended up from the rendered tree: around a row that holds the chart. */
function placement(props: ChartAxisTitlesProps): Placement {
    const tree = render(
        <ChartAxisTitles {...props}>
            <View testID="chart" />
        </ChartAxisTitles>
    ).toJSON() as unknown as Node;
    const outer = (tree.children ?? []) as Array<Node | string>;
    const rowIndex = outer.findIndex(n => asNode(n)?.type === "View");
    const row = (asNode(outer[rowIndex])?.children ?? []) as Array<Node | string>;
    const chartIndex = row.findIndex(n => asNode(n)?.props?.testID === "chart");

    return {
        top: rowIndex > 0 ? textOf(outer[0]) : undefined,
        bottom: rowIndex < outer.length - 1 ? textOf(outer[outer.length - 1]) : undefined,
        left: chartIndex > 0 ? textOf(row[0]) : undefined,
        right: chartIndex < row.length - 1 ? textOf(row[row.length - 1]) : undefined,
        chart: chartIndex >= 0
    };
}

describe("ChartAxisTitles", () => {
    const titles = { xTitle: "Month", yTitle: "Sessions" };

    it("puts the X title under the chart and the Y title above it by default", () => {
        expect(placement(titles)).toEqual({
            top: "Sessions",
            bottom: "Month",
            left: undefined,
            right: undefined,
            chart: true
        });
    });

    it.each([
        ["bottom", "top", { top: "Sessions", bottom: "Month" }],
        ["right", "top", { top: "Sessions", right: "Month" }],
        ["bottom", "left", { left: "Sessions", bottom: "Month" }],
        ["right", "left", { left: "Sessions", right: "Month" }]
    ] as const)("places the X title %s and the Y title %s of the chart", (x, y, expected) => {
        const result = placement({
            ...titles,
            xStyle: { relativePositionGrid: x },
            yStyle: { relativePositionGrid: y }
        });

        expect(result).toEqual({
            top: undefined,
            bottom: undefined,
            left: undefined,
            right: undefined,
            chart: true,
            ...expected
        });
    });

    it("draws only the titles that were given", () => {
        expect(placement({ xTitle: "Month" })).toEqual({ bottom: "Month", chart: true });
        expect(placement({ yTitle: "Sessions" })).toEqual({ top: "Sessions", chart: true });
        expect(placement({})).toEqual({ chart: true });
    });

    it("draws no title for an empty string", () => {
        expect(placement({ xTitle: "", yTitle: "" })).toEqual({ chart: true });
    });

    it("styles each title with its own text style, without relativePositionGrid", () => {
        const view = render(
            <ChartAxisTitles
                xTitle="Month"
                yTitle="Sessions"
                xStyle={{ relativePositionGrid: "bottom", color: "red", fontSize: 12 }}
                yStyle={{ relativePositionGrid: "top", color: "blue" }}
            >
                <View />
            </ChartAxisTitles>
        );
        const texts = view.UNSAFE_getAllByType(require("react-native").Text);
        const styleOf = (text: string): unknown => texts.find(t => t.props.children === text)?.props.style;

        expect(styleOf("Month")).toEqual({ color: "red", fontSize: 12 });
        expect(styleOf("Sessions")).toEqual({ color: "blue" });
    });

    it("warns about a wrong position, names the widget, and still draws the title in the default place", () => {
        const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);

        const result = placement({
            ...titles,
            warningPrefix: "[line-chart]: ",
            xStyle: { relativePositionGrid: "left" },
            yStyle: { relativePositionGrid: "bottom" }
        });

        expect(result).toMatchObject({ bottom: "Month", top: "Sessions" });
        expect(warn).toHaveBeenCalledWith(
            '[line-chart]: invalid value for X axis label style property, relativePositionGrid, valid values are "bottom" and "right".'
        );
        expect(warn).toHaveBeenCalledWith(
            '[line-chart]: invalid value for Y axis label style property, relativePositionGrid, valid values are "top" and "left".'
        );
        warn.mockRestore();
    });

    it("does not warn when the positions are valid or missing", () => {
        const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);

        placement({ ...titles, xStyle: { relativePositionGrid: "right" }, yStyle: {} });

        expect(warn).not.toHaveBeenCalled();
        warn.mockRestore();
    });

    it("follows a change of style", () => {
        const view = render(
            <ChartAxisTitles {...titles} xStyle={{ relativePositionGrid: "bottom" }}>
                <View testID="chart" />
            </ChartAxisTitles>
        );
        const asRow = (): Node =>
            (view.toJSON() as unknown as Node).children?.find(n => asNode(n)?.type === "View") as Node;
        expect(asRow().children ?? []).toHaveLength(1); // only the chart is in the row

        view.rerender(
            <ChartAxisTitles {...titles} xStyle={{ relativePositionGrid: "right" }}>
                <View testID="chart" />
            </ChartAxisTitles>
        );

        expect((asRow().children ?? []).map(n => (typeof n === "string" ? n : n.type))).toEqual(["View", "Text"]);
    });
});
