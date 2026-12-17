import { mapToAxisStyle, mapToGridStyle } from "../style";

describe("mapToGridStyle", () => {
    it("maps the background colour", () => {
        expect(mapToGridStyle({ backgroundColor: "orange" })).toStrictEqual({ background: { fill: "orange" } });
        expect(mapToGridStyle(undefined)).toStrictEqual({ background: { fill: undefined } });
    });
});

describe("mapToAxisStyle", () => {
    const grid = { backgroundColor: "orange", dashArray: "5,5", lineColor: "silver", lineWidth: 2, padding: 4 };
    const axis = {
        color: "green",
        dashArray: "10,10",
        fontFamily: "Times New Roman",
        fontSize: 20,
        fontStyle: "italic" as const,
        fontWeight: "100" as const,
        lineColor: "purple",
        lineWidth: 5
    };

    it("maps the axis line, the grid lines and the tick labels", () => {
        expect(mapToAxisStyle(grid, axis)).toStrictEqual({
            axis: { stroke: "purple", strokeDasharray: "10,10", strokeWidth: 5 },
            grid: { stroke: "silver", strokeDasharray: "5,5", strokeWidth: 2 },
            tickLabels: {
                fill: "green",
                fontFamily: "Times New Roman",
                fontSize: 20,
                fontStyle: "italic",
                fontWeight: "100"
            }
        });
    });

    it("understands `width` as the thickness, as bar and column charts spell it", () => {
        const mapped = mapToAxisStyle({ lineColor: "silver", width: 3 }, { lineColor: "purple", width: 4 });

        expect(mapped.axis.strokeWidth).toBe(4);
        expect(mapped.grid.strokeWidth).toBe(3);
    });

    it("prefers `lineWidth` when a style sets both", () => {
        const mapped = mapToAxisStyle({ lineWidth: 2, width: 9 }, { lineWidth: 5, width: 9 });

        expect(mapped.axis.strokeWidth).toBe(5);
        expect(mapped.grid.strokeWidth).toBe(2);
    });

    it("leaves everything undefined without styles, so the chart's defaults apply", () => {
        expect(mapToAxisStyle(undefined, undefined)).toStrictEqual({
            axis: { stroke: undefined, strokeDasharray: undefined, strokeWidth: undefined },
            grid: { stroke: undefined, strokeDasharray: undefined, strokeWidth: undefined },
            tickLabels: {
                fill: undefined,
                fontFamily: undefined,
                fontSize: undefined,
                fontStyle: undefined,
                fontWeight: undefined
            }
        });
    });
});
