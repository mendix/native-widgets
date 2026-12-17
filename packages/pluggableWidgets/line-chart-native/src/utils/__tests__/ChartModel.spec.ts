import { ChartModel, ChartModelInput, ModelSeriesInput, buildChartModel, estimateTextWidth } from "../ChartModel";

const padding = { top: 10, right: 10, bottom: 30, left: 30 };

function points(n: number, y: (i: number) => number = i => i): ModelSeriesInput["dataPoints"] {
    return Array.from({ length: n }, (_, i) => ({ x: i, y: y(i) }));
}

function input(overrides: Partial<ChartModelInput> = {}): ChartModelInput {
    return {
        width: 300,
        height: 200,
        padding,
        xKind: "number",
        yKind: "number",
        series: [{ dataPoints: points(10), interpolation: "linear", markers: false }],
        ...overrides
    };
}

describe("buildChartModel", () => {
    it("computes the plot area from the padding", () => {
        const { plot } = buildChartModel(input());

        expect(plot).toEqual({ left: 30, top: 10, width: 260, height: 160 });
    });

    it("draws one path per series, inside the plot area", () => {
        const model = buildChartModel(
            input({
                series: [
                    { dataPoints: points(10), interpolation: "linear", markers: false },
                    { dataPoints: points(10, i => 100 - i), interpolation: "linear", markers: false }
                ]
            })
        );

        expect(model.series).toHaveLength(2);
        model.series.forEach(s => expect(s.path.startsWith("M")).toBe(true));
        // first point of a rising series sits bottom-left, last point top-right
        const { left, top, height } = model.plot;
        expect(model.series[0].path.startsWith(`M${left},${top + height}`)).toBe(true);
    });

    it("uses curves for catmullRom and straight segments for linear", () => {
        const linear = buildChartModel(input()).series[0].path;
        const curved = buildChartModel(
            input({ series: [{ dataPoints: points(10), interpolation: "catmullRom", markers: false }] })
        ).series[0].path;

        expect(linear).not.toContain("C");
        expect(curved).toContain("C");
    });

    it("uses the supplied formatters for tick labels", () => {
        const model = buildChartModel(input({ xFormatter: v => `x${v}`, yFormatter: v => `y${v}` }));

        expect(model.xTicks.length).toBeGreaterThan(1);
        model.xTicks.forEach(t => expect(t.label.startsWith("x")).toBe(true));
        model.yTicks.forEach(t => expect(t.label.startsWith("y")).toBe(true));
    });

    describe('the "0" tick label', () => {
        const zeroLabels = (model: ChartModel): { x: boolean; y: boolean } => ({
            x: model.xTicks.some(t => t.label === "0"),
            y: model.yTicks.some(t => t.label === "0")
        });
        const withPoints = (pts: ModelSeriesInput["dataPoints"]): ChartModel =>
            buildChartModel(input({ series: [{ dataPoints: pts, interpolation: "linear", markers: false }] }));

        it("is left out of both axes when they both start at 0, where the axes meet (as in the Victory baselines)", () => {
            const model = withPoints(points(6));

            expect(zeroLabels(model)).toEqual({ x: false, y: false });
            expect(model.xTicks.map(t => t.label)).toContain("1");
        });

        it("is kept in the middle of a range that crosses zero, because nothing can overlap there", () => {
            const model = withPoints(Array.from({ length: 11 }, (_, i) => ({ x: i - 5, y: (i - 5) * 4 })));

            expect(zeroLabels(model)).toEqual({ x: true, y: true });
        });

        it("is kept at the top of a range of negative values", () => {
            const model = withPoints(Array.from({ length: 6 }, (_, i) => ({ x: i - 5, y: -(5 - i) * 2 })));

            expect(model.yTicks.map(t => t.label)).toContain("0");
        });

        it("is kept when only one axis starts at 0, because the labels of the axes do not meet", () => {
            const model = withPoints(Array.from({ length: 6 }, (_, i) => ({ x: i, y: 10 + i })));

            expect(zeroLabels(model)).toEqual({ x: true, y: false });
        });

        it("is kept when it is the only tick there is", () => {
            const model = withPoints([{ x: 0, y: 0 }]);

            expect(model.xTicks.length).toBeGreaterThan(0);
            expect(model.yTicks.length).toBeGreaterThan(0);
        });
    });

    it("gives time axes Date values to the formatter and calendar ticks", () => {
        const start = Date.UTC(2024, 0, 1);
        const dates = Array.from({ length: 30 }, (_, i) => ({ x: new Date(start + i * 86_400_000), y: i }));
        const seen: unknown[] = [];
        const model = buildChartModel(
            input({
                xKind: "time",
                series: [{ dataPoints: dates, interpolation: "linear", markers: false }],
                xFormatter: v => {
                    seen.push(v);
                    return "d";
                }
            })
        );

        expect(model.xTicks.length).toBeGreaterThan(1);
        seen.forEach(v => expect(v).toBeInstanceOf(Date));
    });

    it("widens the domain of a flat line instead of dividing by zero", () => {
        const model = buildChartModel(
            input({ series: [{ dataPoints: points(10, () => 5), interpolation: "linear", markers: false }] })
        );

        expect(model.series[0].path).not.toContain("NaN");
        expect(model.yTicks.length).toBeGreaterThan(0);
    });

    it("draws nothing for a single point but still returns marker positions", () => {
        const model = buildChartModel(
            input({ series: [{ dataPoints: points(1), interpolation: "linear", markers: true }] })
        );

        expect(model.series[0].path).toBe("");
        expect(model.series[0].markerPoints).toHaveLength(2);
    });

    it("returns axes-only output for empty data", () => {
        const model = buildChartModel(input({ series: [{ dataPoints: [], interpolation: "linear", markers: false }] }));

        expect(model.series[0].path).toBe("");
        expect(model.xTicks).toEqual([]);
        expect(model.yTicks).toEqual([]);
    });

    it("returns marker positions only when requested", () => {
        const without = buildChartModel(input());
        const withMarkers = buildChartModel(
            input({ series: [{ dataPoints: points(10), interpolation: "linear", markers: true }] })
        );

        expect(without.series[0].markerPoints).toHaveLength(0);
        expect(withMarkers.series[0].markerPoints).toHaveLength(20);
    });

    it("downsamples sorted series that have more than 2 points per pixel", () => {
        const model = buildChartModel(
            input({
                series: [
                    { dataPoints: points(5000, i => Math.sin(i / 30) * 100), interpolation: "linear", markers: true }
                ]
            })
        );

        // plot is 260px wide => at most 520 points are kept
        expect(model.series[0].markerPoints.length / 2).toBeLessThanOrEqual(520);
        expect(model.series[0].markerPoints.length / 2).toBeGreaterThan(100);
    });

    describe("series that are not sorted by x (VictoryLine sorted by x, so the line is drawn left to right)", () => {
        const shuffled = (n: number): Array<{ x: number; y: number }> =>
            Array.from({ length: n }, (_, i) => {
                const x = (i * 7919) % n; // a permutation of 0..n-1 when n is not a multiple of 7919
                return { x, y: Math.sin(x / 15) * 40 };
            });
        const sortedByX = (pts: Array<{ x: number; y: number }>): Array<{ x: number; y: number }> =>
            [...pts].sort((a, b) => a.x - b.x);
        const series = (pts: ModelSeriesInput["dataPoints"], markers = false): ModelSeriesInput => ({
            dataPoints: pts,
            interpolation: "linear",
            markers
        });

        it("draws exactly the same line as the same points given in x order", () => {
            const pts = shuffled(500);

            expect(buildChartModel(input({ series: [series(pts)] })).series[0].path).toBe(
                buildChartModel(input({ series: [series(sortedByX(pts))] })).series[0].path
            );
        });

        it("sorts unsorted series by x", () => {
            const model = buildChartModel(input({ series: [series(shuffled(200), true)] }));
            const { markerPoints } = model.series[0];

            for (let i = 2; i < markerPoints.length; i += 2) {
                expect(markerPoints[i]).toBeGreaterThanOrEqual(markerPoints[i - 2]);
            }
        });

        it("keeps points with the same x in their original order", () => {
            // y 5 comes before y 9 at x = 1; on screen a larger y is higher up, i.e. a smaller pixel y
            const model = buildChartModel(
                input({
                    series: [
                        series(
                            [
                                { x: 1, y: 5 },
                                { x: 1, y: 9 },
                                { x: 0, y: 3 },
                                { x: 2, y: 1 }
                            ],
                            true
                        )
                    ]
                })
            );
            const ys = Array.from(model.series[0].markerPoints).filter((_, i) => i % 2 === 1);

            // order after sorting: (0,3) (1,5) (1,9) (2,1)
            expect(ys[1]).toBeGreaterThan(ys[2]); // y 5 is lower on screen than y 9
            expect(ys[0]).toBeGreaterThan(ys[1]); // y 3 is lower than y 5
            expect(ys[3]).toBeGreaterThan(ys[0]); // y 1 is the lowest of all
        });

        it("is also downsampled once sorted, like a series that arrived in order", () => {
            const model = buildChartModel(input({ series: [series(shuffled(5000), true)] }));

            // plot is 260px wide => at most 520 points are kept
            expect(model.series[0].markerPoints.length / 2).toBeLessThanOrEqual(520);
            expect(model.series[0].markerPoints.length / 2).toBeGreaterThan(100);
        });

        it("does not reorder a series that is already sorted", () => {
            const pts = sortedByX(shuffled(300));

            expect(buildChartModel(input({ series: [series(pts)] })).series[0].path).toBe(
                buildChartModel(input({ series: [series(pts.slice())] })).series[0].path
            );
        });
    });

    it("skips non-finite values without breaking the path", () => {
        const withNaN = points(10).map((p, i) => (i === 4 ? { x: p.x, y: NaN } : p));
        const model = buildChartModel(
            input({ series: [{ dataPoints: withNaN, interpolation: "linear", markers: false }] })
        );

        expect(model.series[0].path).not.toContain("NaN");
    });

    it("returns an empty model when the plot area has no size", () => {
        const model = buildChartModel(input({ width: 30, height: 40 }));

        expect(model.series[0].path).toBe("");
        expect(model.xTicks).toEqual([]);
    });
});

describe("label fit (labels must never be cut off by the SVG bounds)", () => {
    // left and right edge of a tick label's estimated text box
    function labelBox(label: string, x: number, anchor: string, fontSize: number): [number, number] {
        const w = estimateTextWidth(label, fontSize);
        return anchor === "end" ? [x - w, x] : anchor === "start" ? [x, x + w] : [x - w / 2, x + w / 2];
    }
    function expectInside(model: ChartModel, width: number, xFont: number, yFont: number): void {
        model.xTicks.forEach(t => {
            const [l, r] = labelBox(t.label, t.labelX, t.labelAnchor, xFont);
            expect(l).toBeGreaterThanOrEqual(-0.5);
            expect(r).toBeLessThanOrEqual(width + 0.5);
        });
        model.yTicks.forEach(t => {
            const [l, r] = labelBox(t.label, t.labelX, t.labelAnchor, yFont);
            expect(l).toBeGreaterThanOrEqual(-0.5);
            expect(r).toBeLessThanOrEqual(width + 0.5);
        });
    }

    it("keeps the configured padding when the labels already fit", () => {
        const model = buildChartModel(input());

        expect(model.plot).toEqual({ left: 30, top: 10, width: 260, height: 160 });
    });

    it("grows the left padding so wide Y labels are not cut off", () => {
        const model = buildChartModel(
            input({ padding: { ...padding, left: 8 }, yFormatter: v => `${Number(v) * 1000}` })
        );

        expect(model.plot.left).toBeGreaterThan(8);
        expectInside(model, 300, 14, 14);
    });

    it("leaves a gap between the Y labels and the axis", () => {
        const model = buildChartModel(
            input({ padding: { ...padding, left: 8 }, yFormatter: v => `${Number(v) * 1000}` })
        );

        model.yTicks.forEach(t => expect(model.plot.left - t.labelX).toBeGreaterThanOrEqual(4));
    });

    it("anchors an X label that would run past the right edge inwards instead of cutting it off", () => {
        const model = buildChartModel(input({ xFormatter: () => "September" }));
        const last = model.xTicks[model.xTicks.length - 1];

        expect(last.labelAnchor).toBe("end");
        expect(last.labelX).toBeLessThanOrEqual(300);
        expectInside(model, 300, 14, 14);
    });

    it("anchors an X label that would run past the left edge inwards", () => {
        const dataPoints = points(10).map((p, i) => ({ x: (p.x as number) + 0.0, y: i }));
        const model = buildChartModel(
            input({
                padding: { ...padding, left: 2 },
                xFormatter: () => "September",
                series: [{ dataPoints, interpolation: "linear", markers: false }]
            })
        );

        expectInside(model, 300, 14, 14);
    });

    it("grows top and bottom padding when the labels do not fit vertically", () => {
        const model = buildChartModel(
            input({ padding: { top: 0, right: 10, bottom: 0, left: 30 }, xFontSize: 14, yFontSize: 14 })
        );

        expect(model.plot.top).toBeGreaterThanOrEqual(7);
        expect(200 - (model.plot.top + model.plot.height)).toBeGreaterThanOrEqual(10 + 14);
    });

    it("keeps the labels inside the chart with Atlas padding, 12px labels and a month name at the right edge", () => {
        const months = Array.from({ length: 6 }, (_, i) => ({ x: new Date(Date.UTC(2024, i, 1)), y: 100 + i * 8 }));
        const model = buildChartModel({
            width: 344,
            height: 260,
            padding: { top: 8, right: 8, bottom: 32, left: 32 },
            xKind: "time",
            yKind: "number",
            series: [{ dataPoints: months, interpolation: "linear", markers: false }],
            xFormatter: v =>
                v instanceof Date ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][v.getUTCMonth()] ?? "" : "",
            xFontSize: 12,
            yFontSize: 12
        });

        expectInside(model, 344, 12, 12);
    });

    it("never lets a label leave the chart, whatever the font size, padding and label length", () => {
        for (const fontSize of [8, 12, 14, 20]) {
            for (const edge of [0, 4, 8, 32]) {
                for (const width of [160, 344]) {
                    for (const text of ["7", "140", "12,500", "September 2024"]) {
                        const model = buildChartModel(
                            input({
                                width,
                                padding: { top: edge, right: edge, bottom: edge, left: edge },
                                series: [
                                    { dataPoints: points(30, i => i * 40), interpolation: "linear", markers: false }
                                ],
                                xFormatter: () => text,
                                yFormatter: v => `${text}${String(v).slice(0, 1)}`,
                                xFontSize: fontSize,
                                yFontSize: fontSize
                            })
                        );

                        expectInside(model, width, fontSize, fontSize);
                    }
                }
            }
        }
    });
});

describe("marker room (markers on the data extremes must not be cut off)", () => {
    const atlasPadding = { top: 8, right: 8, bottom: 32, left: 32 };

    function modelWithMarkers(markerExtent: number, pad = atlasPadding): ChartModel {
        return buildChartModel(
            input({
                padding: pad,
                series: [
                    { dataPoints: points(7, i => i * 15 + 5), interpolation: "linear", markers: true, markerExtent }
                ]
            })
        );
    }

    it("reserves room on every side for a marker bigger than the padding", () => {
        const model = modelWithMarkers(8);

        // extent 8 + 1px for anti-aliasing
        expect(model.plot.top).toBeGreaterThanOrEqual(9);
        expect(300 - (model.plot.left + model.plot.width)).toBeGreaterThanOrEqual(9);
    });

    it("keeps every marker, including the ones on the data maximum and minimum, inside the chart", () => {
        for (const extent of [3, 6.96, 8, 10.8, 13.5]) {
            const model = modelWithMarkers(extent);
            const { markerPoints } = model.series[0];

            for (let i = 0; i < markerPoints.length; i += 2) {
                expect(markerPoints[i] - extent).toBeGreaterThanOrEqual(0);
                expect(markerPoints[i] + extent).toBeLessThanOrEqual(300);
                expect(markerPoints[i + 1] - extent).toBeGreaterThanOrEqual(0);
                expect(markerPoints[i + 1] + extent).toBeLessThanOrEqual(200);
            }
        }
    });

    it("does not touch the padding when the markers already fit", () => {
        const model = modelWithMarkers(3);

        expect(model.plot.top).toBe(8);
        expect(300 - (model.plot.left + model.plot.width)).toBe(8);
    });

    it("ignores the marker extent of series that draw no markers", () => {
        const model = buildChartModel(
            input({
                padding: atlasPadding,
                series: [{ dataPoints: points(7), interpolation: "linear", markers: false, markerExtent: 30 }]
            })
        );

        expect(model.plot.top).toBe(8);
    });
});
