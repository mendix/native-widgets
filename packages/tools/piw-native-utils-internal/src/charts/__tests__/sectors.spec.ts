import { buildSectors } from "../sectors";

const TURN = 2 * Math.PI;

describe("buildSectors", () => {
    it("splits a full turn between the values in proportion, in the order given", () => {
        const sectors = buildSectors([1, 1, 2], { outerRadius: 100 });

        expect(sectors.map(s => s.index)).toEqual([0, 1, 2]);
        expect(sectors[0].endAngle - sectors[0].startAngle).toBeCloseTo(TURN / 4, 6);
        expect(sectors[2].endAngle - sectors[2].startAngle).toBeCloseTo(TURN / 2, 6);
        expect(sectors[2].endAngle).toBeCloseTo(TURN, 6);
    });

    it("starts at 12 o'clock and runs clockwise", () => {
        const [first] = buildSectors([1, 1, 1, 1], { outerRadius: 100 });

        expect(first.startAngle).toBe(0);
        // a quarter turn clockwise from the top ends at 3 o'clock: the middle of the arc is up and to the right
        expect(first.centroid[0]).toBeGreaterThan(0);
        expect(first.centroid[1]).toBeLessThan(0);
    });

    it("draws a closed path per sector, with no NaN", () => {
        buildSectors([3, 1, 2], { outerRadius: 80, innerRadius: 30, padAngle: 0.05 }).forEach(s => {
            expect(s.path.startsWith("M")).toBe(true);
            expect(s.path).not.toContain("NaN");
            expect(s.path.endsWith("Z")).toBe(true);
        });
    });

    it("leaves a hole in the middle for a doughnut: the centroid sits between the radii", () => {
        const [pie] = buildSectors([1], { outerRadius: 100 });
        const [doughnut] = buildSectors([1], { outerRadius: 100, innerRadius: 60 });
        const distance = (c: [number, number]): number => Math.hypot(c[0], c[1]);

        expect(distance(doughnut.centroid)).toBeGreaterThan(60);
        expect(distance(doughnut.centroid)).toBeLessThan(100);
        expect(distance(pie.centroid)).toBeLessThan(distance(doughnut.centroid) + 1);
    });

    it("keeps the angles of neighbours apart by padAngle", () => {
        const [a, b] = buildSectors([1, 1], { outerRadius: 100, padAngle: 0.1 });

        expect(a.endAngle).toBeLessThanOrEqual(b.startAngle + 1e-9);
    });

    it("counts negative and non-finite values as 0 and keeps their place in the list", () => {
        const sectors = buildSectors([2, -5, NaN, 2], { outerRadius: 50 });

        expect(sectors).toHaveLength(4);
        expect(sectors[1].value).toBe(0);
        expect(sectors[2].value).toBe(0);
        expect(sectors[3].endAngle).toBeCloseTo(TURN, 6);
    });

    it("honours startAngle and endAngle for a half doughnut", () => {
        const sectors = buildSectors([1, 1], {
            outerRadius: 100,
            innerRadius: 50,
            startAngle: -Math.PI / 2,
            endAngle: Math.PI / 2
        });

        expect(sectors[0].startAngle).toBeCloseTo(-Math.PI / 2, 6);
        expect(sectors[1].endAngle).toBeCloseTo(Math.PI / 2, 6);
    });

    it("handles no values, and all zeros, without throwing", () => {
        expect(buildSectors([], { outerRadius: 10 })).toEqual([]);
        buildSectors([0, 0], { outerRadius: 10 }).forEach(s => expect(s.path).not.toContain("NaN"));
    });
});
