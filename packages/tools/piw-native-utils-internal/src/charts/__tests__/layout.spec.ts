import { AxesLayout, AxesLayoutInput, layoutAxes } from "../layout";
import { estimateTextWidth } from "../text";

const padding = { top: 10, right: 10, bottom: 30, left: 30 };

function input(overrides: Partial<AxesLayoutInput> = {}): AxesLayoutInput {
    return {
        width: 300,
        height: 200,
        padding,
        x: { kind: "number", domain: [0, 9] },
        y: { kind: "number", domain: [0, 9] },
        ...overrides
    };
}

function ready(overrides: Partial<AxesLayoutInput> = {}): AxesLayout {
    const result = layoutAxes(input(overrides));
    if (result.empty) {
        throw new Error("expected a layout");
    }
    return result;
}

describe("layoutAxes: label fit (labels must never be cut off by the SVG bounds)", () => {
    function box(label: string, x: number, anchor: string, fontSize: number): [number, number] {
        const w = estimateTextWidth(label, fontSize);
        return anchor === "end" ? [x - w, x] : anchor === "start" ? [x, x + w] : [x - w / 2, x + w / 2];
    }
    function expectInside(layout: AxesLayout, width: number, xFont: number, yFont: number): void {
        layout.xTicks.forEach(t => {
            const [l, r] = box(t.label, t.labelX, t.labelAnchor, xFont);
            expect(l).toBeGreaterThanOrEqual(-0.5);
            expect(r).toBeLessThanOrEqual(width + 0.5);
        });
        layout.yTicks.forEach(t => {
            const [l, r] = box(t.label, t.labelX, t.labelAnchor, yFont);
            expect(l).toBeGreaterThanOrEqual(-0.5);
            expect(r).toBeLessThanOrEqual(width + 0.5);
        });
    }

    it("keeps the configured padding when the labels already fit", () => {
        expect(ready().plot).toEqual({ left: 30, top: 10, width: 260, height: 160 });
    });

    it("grows the left padding so wide Y labels are not cut off, leaving a gap to the axis", () => {
        const layout = ready({
            padding: { ...padding, left: 8 },
            y: { kind: "number", domain: [0, 9], formatter: v => `${Number(v) * 1000}` }
        });

        expect(layout.plot.left).toBeGreaterThan(8);
        layout.yTicks.forEach(t => expect(layout.plot.left - t.labelX).toBeGreaterThanOrEqual(4));
        expectInside(layout, 300, 14, 14);
    });

    it("anchors an X label that would run past the right edge inwards", () => {
        const layout = ready({ x: { kind: "number", domain: [0, 9], formatter: () => "September" } });
        const last = layout.xTicks[layout.xTicks.length - 1];

        expect(last.labelAnchor).toBe("end");
        expect(last.labelX).toBeLessThanOrEqual(300);
        expectInside(layout, 300, 14, 14);
    });

    it("anchors an X label that would run past the left edge inwards", () => {
        const layout = ready({
            padding: { ...padding, left: 2 },
            x: { kind: "number", domain: [-3, 9], formatter: () => "September" }
        });

        expectInside(layout, 300, 14, 14);
    });

    it("grows top and bottom padding when the labels do not fit vertically", () => {
        const layout = ready({ padding: { top: 0, right: 10, bottom: 0, left: 30 } });

        expect(layout.plot.top).toBeGreaterThanOrEqual(7);
        expect(200 - (layout.plot.top + layout.plot.height)).toBeGreaterThanOrEqual(10 + 14);
    });

    it("makes room on every side for something on the edge of the plot (edgeRoom), without touching padding that already fits", () => {
        const grown = ready({ padding: { top: 8, right: 8, bottom: 32, left: 32 }, edgeRoom: 12 });
        const same = ready({ padding: { top: 8, right: 8, bottom: 32, left: 32 }, edgeRoom: 3 });

        expect(grown.plot.top).toBe(12);
        expect(300 - (grown.plot.left + grown.plot.width)).toBe(12);
        expect(same.plot.top).toBe(8);
    });

    it("never lets a label leave the chart, whatever the font size, padding and label length (or draws nothing)", () => {
        let drawn = 0;
        let empty = 0;
        for (const fontSize of [8, 12, 14, 20]) {
            for (const edge of [0, 4, 8, 32]) {
                for (const width of [160, 344]) {
                    for (const text of ["7", "140", "12,500", "September 2024"]) {
                        const result = layoutAxes(
                            input({
                                width,
                                padding: { top: edge, right: edge, bottom: edge, left: edge },
                                x: { kind: "number", domain: [0, 30], formatter: () => text },
                                y: {
                                    kind: "number",
                                    domain: [0, 1200],
                                    formatter: v => `${text}${String(v).slice(0, 1)}`
                                },
                                xFontSize: fontSize,
                                yFontSize: fontSize
                            })
                        );
                        if (result.empty) {
                            // labels wider than the whole chart: there is no room, so nothing is drawn (never clipped text)
                            empty++;
                            continue;
                        }
                        drawn++;
                        expectInside(result, width, fontSize, fontSize);
                    }
                }
            }
        }

        // the sweep must really exercise both outcomes
        expect(drawn).toBeGreaterThan(40);
        expect(empty).toBeGreaterThan(0);
    });
});

describe("layoutAxes: the 0 label", () => {
    const zeroLabels = (layout: AxesLayout): { x: boolean; y: boolean } => ({
        x: layout.xTicks.some(t => t.label === "0"),
        y: layout.yTicks.some(t => t.label === "0")
    });

    it("is left out of both axes when both start at 0, where the axes meet (as in the Victory baselines)", () => {
        expect(zeroLabels(ready())).toEqual({ x: false, y: false });
    });

    it("is kept in the middle of a range that crosses zero", () => {
        expect(
            zeroLabels(ready({ x: { kind: "number", domain: [-5, 5] }, y: { kind: "number", domain: [-10, 10] } }))
        ).toEqual({
            x: true,
            y: true
        });
    });

    it("is kept at the top of a range of negative values", () => {
        expect(ready({ y: { kind: "number", domain: [-10, 0] } }).yTicks.map(t => t.label)).toContain("0");
    });

    it("is kept when only one axis starts at 0", () => {
        expect(zeroLabels(ready({ y: { kind: "number", domain: [5, 14] } }))).toEqual({ x: true, y: false });
    });

    it("is not touched on a band axis, whose labels are categories", () => {
        const layout = ready({ x: { kind: "band", categories: ["0", "1", "2"] } });

        expect(layout.xTicks.map(t => t.label)).toEqual(["0", "1", "2"]);
    });
});

describe("layoutAxes: band axes (bar and column charts)", () => {
    it("centres a label on each category's band, in the plot area", () => {
        const layout = ready({ x: { kind: "band", categories: ["Jan", "Feb", "Mar"], padding: 0 } });

        expect(layout.xTicks.map(t => t.label)).toEqual(["Jan", "Feb", "Mar"]);
        const [first, second] = layout.xTicks;
        expect(second.position - first.position).toBeCloseTo(layout.plot.width / 3, 5);
        expect(first.position).toBeGreaterThan(layout.plot.left);
    });

    it("lists the first category at the top when the band axis is vertical (horizontal bars)", () => {
        const layout = ready({ y: { kind: "band", categories: ["A", "B", "C"] } });

        expect(layout.yTicks[0].position).toBeLessThan(layout.yTicks[2].position);
        expect(layout.yTicks[0].position).toBeGreaterThanOrEqual(layout.plot.top);
        expect(layout.yTicks[2].position).toBeLessThanOrEqual(layout.plot.top + layout.plot.height);
    });

    it("grows the left padding for long category names on a vertical band axis", () => {
        const layout = ready({
            padding: { ...padding, left: 8 },
            y: { kind: "band", categories: ["North America", "Asia Pacific"] }
        });

        expect(layout.plot.left).toBeGreaterThan(8);
    });
});

describe("layoutAxes: no room", () => {
    it("is empty when the SVG has no size, or the padding takes all of it", () => {
        expect(layoutAxes(input({ width: 30, height: 40 })).empty).toBe(true);
        expect(layoutAxes(input({ width: 0, height: 0 })).empty).toBe(true);
    });

    it("reports the plot area it was asked for when empty, and never a negative size", () => {
        const result = layoutAxes(input({ width: 30, height: 40 }));

        expect(result.plot.width).toBe(0);
        expect(result.plot.height).toBeGreaterThanOrEqual(0);
    });
});
