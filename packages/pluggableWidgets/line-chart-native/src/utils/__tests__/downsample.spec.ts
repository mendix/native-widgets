import { isSortedAscending, lttb } from "../downsample";

const series = (n: number): { xs: Float64Array; ys: Float64Array } => ({
    xs: Float64Array.from({ length: n }, (_, i) => i),
    ys: Float64Array.from({ length: n }, (_, i) => Math.sin(i / 20) * 50 + (i % 7))
});

describe("lttb", () => {
    it("returns the requested number of points and keeps both endpoints", () => {
        const { xs, ys } = series(5000);
        const result = lttb(xs, ys, 300);

        expect(result.xs).toHaveLength(300);
        expect(result.ys).toHaveLength(300);
        expect(result.xs[0]).toBe(0);
        expect(result.xs[299]).toBe(4999);
        expect(result.ys[0]).toBe(ys[0]);
        expect(result.ys[299]).toBe(ys[4999]);
    });

    it("only returns points that exist in the input, in ascending order", () => {
        const { xs, ys } = series(2000);
        const result = lttb(xs, ys, 100);

        for (let i = 0; i < result.xs.length; i++) {
            expect(result.ys[i]).toBe(ys[result.xs[i]]);
        }
        expect(isSortedAscending(result.xs)).toBe(true);
    });

    it("keeps the extremes of a spiky series", () => {
        const { xs, ys } = series(3000);
        ys[1234] = 10_000;
        const result = lttb(xs, ys, 150);

        expect(Math.max(...Array.from(result.ys))).toBe(10_000);
    });

    it("returns a copy of the input when there is nothing to reduce", () => {
        const { xs, ys } = series(50);

        expect(lttb(xs, ys, 100).xs).toHaveLength(50);
        expect(lttb(xs, ys, 2).xs).toHaveLength(50);
    });
});

describe("isSortedAscending", () => {
    it("accepts ascending and equal neighbours", () => {
        expect(isSortedAscending([1, 2, 2, 3])).toBe(true);
        expect(isSortedAscending([])).toBe(true);
    });

    it("rejects descending values and NaN", () => {
        expect(isSortedAscending([1, 3, 2])).toBe(false);
        expect(isSortedAscending([1, NaN, 3])).toBe(false);
    });
});
