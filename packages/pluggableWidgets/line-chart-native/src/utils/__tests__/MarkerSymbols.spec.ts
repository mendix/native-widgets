import { MarkerSymbol, markersPath, symbolExtent, symbolPath } from "../MarkerSymbols";

const symbols: MarkerSymbol[] = ["circle", "diamond", "plus", "minus", "square", "star", "triangleDown", "triangleUp"];

const numbersOf = (path: string): number[] => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("symbolPath", () => {
    it.each(symbols)("draws a closed, finite shape for %s", symbol => {
        const path = symbolPath(symbol, 50, 40, 4);

        expect(path.startsWith("M")).toBe(true);
        expect(path.endsWith("Z")).toBe(true);
        expect(path).not.toContain("NaN");
    });

    it.each(symbols.filter(symbol => symbol !== "circle"))(
        "keeps %s within the reach symbolExtent reports, and reaches it on at least one side",
        symbol => {
            const size = 10;
            const numbers = numbersOf(symbolPath(symbol, 100, 100, size));
            const extent = symbolExtent(symbol, size);
            const offsets = numbers.map(n => Math.abs(n - 100));

            // generous 0.1 for the path's one-decimal rounding
            expect(Math.max(...offsets)).toBeLessThanOrEqual(extent + 0.1);
            expect(Math.max(...offsets)).toBeGreaterThanOrEqual(extent - 0.1);
        }
    );

    // The numbers below are Victory's (victory-core point-path-helpers), so markers keep their old size.
    it("matches Victory's square: half side 0.87 x size", () => {
        expect(symbolPath("square", 100, 100, 10)).toBe("M91.3,91.3L108.7,91.3L108.7,108.7L91.3,108.7Z");
    });

    it("matches Victory's diamond: reaches 1.23 x size", () => {
        expect(symbolExtent("diamond", 10)).toBeCloseTo(12.3, 1);
    });

    it("matches Victory's plus, minus and star reach: 1.1, 1.1 and 1.35 x size", () => {
        expect(symbolExtent("plus", 10)).toBeCloseTo(11, 5);
        expect(symbolExtent("minus", 10)).toBeCloseTo(11, 5);
        expect(symbolExtent("star", 10)).toBeCloseTo(13.5, 5);
    });

    it("draws the star pointing up, like Victory", () => {
        const ys = numbersOf(symbolPath("star", 100, 100, 10)).filter((_, i) => i % 2 === 1);

        // the highest point (smallest y) is the outer tip, 1.35 x size above the centre
        expect(Math.min(...ys)).toBeCloseTo(100 - 13.5, 1);
    });
});

describe("symbolExtent", () => {
    it("scales linearly with size", () => {
        expect(symbolExtent("circle", 8)).toBe(8);
        expect(symbolExtent("square", 8)).toBeCloseTo(6.96, 2);
    });
});

describe("markersPath", () => {
    it("joins all markers of a series into a single path string", () => {
        const path = markersPath([10, 10, 20, 20, 30, 30], "square", 2);

        expect(path.match(/M/g) ?? []).toHaveLength(3);
    });

    it("returns an empty path for no points", () => {
        expect(markersPath([], "circle", 3)).toBe("");
    });
});
