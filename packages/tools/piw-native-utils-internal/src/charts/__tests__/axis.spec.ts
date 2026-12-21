import { createAxis, domainFromExtent } from "../axis";

describe("number axis (linear scale)", () => {
    const axis = createAxis({ kind: "number", domain: [0, 10], formatter: v => `v${v}` }, [100, 300]);

    it("maps the domain onto the pixel range, linearly", () => {
        expect(axis.kind).toBe("number");
        expect((axis as { toPixel: (v: number) => number }).toPixel(0)).toBe(100);
        expect((axis as { toPixel: (v: number) => number }).toPixel(5)).toBe(200);
        expect((axis as { toPixel: (v: number) => number }).toPixel(10)).toBe(300);
    });

    it("supports a reversed range, which is how a y axis grows upwards", () => {
        const y = createAxis({ kind: "number", domain: [0, 10] }, [300, 100]);

        expect((y as { toPixel: (v: number) => number }).toPixel(0)).toBe(300);
        expect((y as { toPixel: (v: number) => number }).toPixel(10)).toBe(100);
    });

    it("extrapolates outside the domain instead of clamping", () => {
        expect((axis as { toPixel: (v: number) => number }).toPixel(15)).toBe(400);
    });

    it("gives nice ticks with the formatter's labels, at the pixel positions of their values", () => {
        const labels = axis.ticks.map(t => t.label);

        expect(labels).toEqual(["v0", "v2", "v4", "v6", "v8", "v10"]);
        expect(axis.ticks[1].position).toBe(140);
    });

    it("formats ticks with d3's default when there is no formatter", () => {
        const plain = createAxis({ kind: "number", domain: [0, 1] }, [0, 100]);

        expect(plain.ticks.map(t => t.label)).toEqual(["0.0", "0.2", "0.4", "0.6", "0.8", "1.0"]);
    });

    it("leaves the 0 tick out when asked to, unless it is the only tick", () => {
        const hidden = createAxis({ kind: "number", domain: [0, 10] }, [0, 100], true);
        const only = createAxis({ kind: "number", domain: [-0.001, 0.001] }, [0, 100], true);

        expect(hidden.ticks.map(t => t.label)).not.toContain("0");
        expect(hidden.ticks.map(t => t.label)).toContain("2");
        expect(only.ticks.length).toBeGreaterThan(0);
    });

    it("keeps 0 when it is not asked to hide it, also in the middle of the range", () => {
        const crossing = createAxis({ kind: "number", domain: [-5, 5] }, [0, 100]);

        expect(crossing.ticks.map(t => t.label)).toContain("0");
    });
});

describe("time axis", () => {
    const start = Date.UTC(2024, 0, 1);
    const end = Date.UTC(2024, 0, 31);

    it("maps epoch milliseconds linearly and gives calendar ticks as Dates to the formatter", () => {
        const seen: unknown[] = [];
        const axis = createAxis(
            {
                kind: "time",
                domain: [start, end],
                formatter: value => {
                    seen.push(value);
                    return "t";
                }
            },
            [0, 300]
        );

        expect((axis as { toPixel: (v: number) => number }).toPixel(start)).toBe(0);
        expect((axis as { toPixel: (v: number) => number }).toPixel(end)).toBe(300);
        expect((axis as { toPixel: (v: number) => number }).toPixel((start + end) / 2)).toBe(150);
        expect(axis.ticks.length).toBeGreaterThan(1);
        seen.forEach(v => expect(v).toBeInstanceOf(Date));
    });

    it("labels ticks with d3's time format when there is no formatter", () => {
        const axis = createAxis({ kind: "time", domain: [start, end] }, [0, 300]);

        axis.ticks.forEach(t => expect(t.label.length).toBeGreaterThan(0));
    });
});

describe("band axis", () => {
    const categories = ["A", "B", "C", "D"];

    it("gives every category an equal band inside the range", () => {
        const axis = createAxis({ kind: "band", categories, padding: 0 }, [0, 400]);
        if (axis.kind !== "band") {
            throw new Error("expected a band axis");
        }

        expect(axis.bandwidth).toBe(100);
        expect(axis.step).toBe(100);
        expect(categories.map(c => axis.toPixel(c))).toEqual([0, 100, 200, 300]);
        expect(categories.map(c => axis.center(c))).toEqual([50, 150, 250, 350]);
    });

    it("leaves a gap between bands, so a band is narrower than the step", () => {
        const axis = createAxis({ kind: "band", categories, padding: 0.5 }, [0, 400]);
        if (axis.kind !== "band") {
            throw new Error("expected a band axis");
        }

        expect(axis.bandwidth).toBeLessThan(axis.step);
        expect(axis.bandwidth / axis.step).toBeCloseTo(0.5, 5);
    });

    it("places a tick at the centre of every band, in category order, with the category as its label", () => {
        const axis = createAxis({ kind: "band", categories, padding: 0 }, [0, 400]);

        expect(axis.ticks.map(t => t.label)).toEqual(categories);
        expect(axis.ticks.map(t => t.position)).toEqual([50, 150, 250, 350]);
    });

    it("uses the formatter for the labels", () => {
        const axis = createAxis({ kind: "band", categories, formatter: c => c.toLowerCase() }, [0, 400]);

        expect(axis.ticks.map(t => t.label)).toEqual(["a", "b", "c", "d"]);
    });

    it("lists the first category at the start of a reversed range, and at the top of [top, bottom]", () => {
        const down = createAxis({ kind: "band", categories, padding: 0 }, [0, 400]);
        const up = createAxis({ kind: "band", categories, padding: 0 }, [400, 0]);
        if (down.kind !== "band" || up.kind !== "band") {
            throw new Error("expected band axes");
        }

        expect(down.center("A")).toBeLessThan(down.center("D"));
        expect(up.center("A")).toBeGreaterThan(up.center("D"));
    });

    it("falls back to the start of the range for an unknown category instead of returning NaN", () => {
        const axis = createAxis({ kind: "band", categories }, [20, 420]);
        if (axis.kind !== "band") {
            throw new Error("expected a band axis");
        }

        expect(axis.toPixel("nope")).toBe(20);
        expect(Number.isNaN(axis.center("nope"))).toBe(false);
    });

    it("copes with no categories", () => {
        const axis = createAxis({ kind: "band", categories: [] }, [0, 100]);

        expect(axis.ticks).toEqual([]);
    });
});

describe("domainFromExtent", () => {
    it("is the extent itself", () => {
        expect(domainFromExtent(2, 9, "number")).toEqual([2, 9]);
    });

    it("widens a flat extent by one unit, or one day for time", () => {
        expect(domainFromExtent(5, 5, "number")).toEqual([4, 6]);
        expect(domainFromExtent(1_000_000, 1_000_000, "time")).toEqual([
            1_000_000 - 86_400_000,
            1_000_000 + 86_400_000
        ]);
    });

    it("is undefined when there is nothing finite", () => {
        expect(domainFromExtent(Infinity, -Infinity, "number")).toBeUndefined();
        expect(domainFromExtent(NaN, 1, "number")).toBeUndefined();
    });
});
