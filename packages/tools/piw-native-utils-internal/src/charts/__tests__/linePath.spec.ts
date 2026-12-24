import { linePath } from "../linePath";

describe("linePath", () => {
    it("draws straight segments through the points by default", () => {
        expect(linePath([0, 10, 20], [0, 5, 10])).toBe("M0,0L10,5L20,10");
        expect(linePath([0, 10, 20], [0, 5, 10], "linear")).toBe("M0,0L10,5L20,10");
    });

    it("draws a smooth curve through the points for catmullRom", () => {
        const path = linePath([0, 10, 20, 30], [0, 8, 3, 10], "catmullRom");

        expect(path.startsWith("M0,0")).toBe(true);
        expect(path).toContain("C");
        expect(path).not.toContain("L");
        expect(path).not.toContain("NaN");
    });

    it("rounds coordinates to one decimal, keeping the path short", () => {
        expect(linePath([0.123456, 10.987654], [5.55555, 6.66666])).toBe("M0.1,5.6L11,6.7");
    });

    it("gives an empty path when there are fewer than two points", () => {
        expect(linePath([], [])).toBe("");
        expect(linePath([5], [5])).toBe("");
        expect(linePath([5], [5], "catmullRom")).toBe("");
    });

    it("leaves out a point that is not finite and breaks the line there", () => {
        const path = linePath([0, 10, NaN, 30, 40], [0, 5, 7, 20, 25]);

        expect(path).toBe("M0,0L10,5M30,20L40,25");
        expect(path).not.toContain("NaN");
    });

    it("treats an infinite y like a missing point", () => {
        expect(linePath([0, 10, 20], [0, Infinity, 10])).not.toContain("Infinity");
    });

    it("uses the shorter list when the two lists differ in length", () => {
        expect(linePath([0, 10, 20, 30], [0, 5])).toBe("M0,0L10,5");
    });

    it("accepts typed arrays, which is what the charts use", () => {
        expect(linePath(Float64Array.from([0, 4]), Float64Array.from([2, 6]))).toBe("M0,2L4,6");
    });

    it("stays within the coordinates it was given for a long series", () => {
        const n = 5000;
        const xs = Float64Array.from({ length: n }, (_, i) => i / 10);
        const ys = Float64Array.from({ length: n }, (_, i) => Math.sin(i / 50) * 100);
        const path = linePath(xs, ys);

        expect(path.startsWith("M0,0")).toBe(true);
        expect(path.match(/L/g) ?? []).toHaveLength(n - 1);
    });
});
