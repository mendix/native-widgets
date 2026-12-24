import { DEFAULT_PADDING, GridPaddingStyle, aggregateGridPadding, plotRect, resolvePadding } from "../padding";

describe("aggregateGridPadding: the seven padding keys", () => {
    let grid: GridPaddingStyle;

    beforeEach(() => {
        grid = { padding: 10 };
    });

    it("uses `padding` for every side when nothing more specific is set", () => {
        expect(aggregateGridPadding(grid)).toEqual({ top: 10, right: 10, bottom: 10, left: 10 });
    });

    it.each([
        ["top", "paddingVertical", "paddingTop"],
        ["bottom", "paddingVertical", "paddingBottom"],
        ["left", "paddingHorizontal", "paddingLeft"],
        ["right", "paddingHorizontal", "paddingRight"]
    ] as const)("%s: padding < %s < %s", (side, axisKey, sideKey) => {
        expect(aggregateGridPadding(grid)?.[side]).toBe(10);

        grid[axisKey] = 5;
        expect(aggregateGridPadding(grid)?.[side]).toBe(5);

        grid[sideKey] = 1;
        expect(aggregateGridPadding(grid)?.[side]).toBe(1);
    });

    it("applies the vertical key to top and bottom only, and the horizontal key to left and right only", () => {
        expect(aggregateGridPadding({ paddingVertical: 4, paddingHorizontal: 9 })).toEqual({
            top: 4,
            bottom: 4,
            left: 9,
            right: 9
        });
    });

    it("lets a side key win over `padding` even when it is 0", () => {
        expect(aggregateGridPadding({ padding: 10, paddingLeft: 0 })?.left).toBe(0);
    });

    it("leaves a side undefined when no key reaches it", () => {
        expect(aggregateGridPadding({ paddingTop: 3 })).toEqual({
            top: 3,
            right: undefined,
            bottom: undefined,
            left: undefined
        });
    });

    it("returns undefined without a grid style", () => {
        expect(aggregateGridPadding(undefined)).toBeUndefined();
    });
});

describe("resolvePadding", () => {
    it("fills missing sides with the default", () => {
        expect(resolvePadding({ top: 1 })).toEqual({
            top: 1,
            right: DEFAULT_PADDING,
            bottom: DEFAULT_PADDING,
            left: DEFAULT_PADDING
        });
        expect(resolvePadding(undefined, 7)).toEqual({ top: 7, right: 7, bottom: 7, left: 7 });
    });

    it("keeps a side set to 0", () => {
        expect(resolvePadding({ top: 0 }).top).toBe(0);
    });
});

describe("plotRect", () => {
    it("is the SVG minus the padding", () => {
        expect(plotRect(300, 200, { top: 10, right: 10, bottom: 30, left: 30 })).toEqual({
            left: 30,
            top: 10,
            width: 260,
            height: 160
        });
    });

    it("is never negative", () => {
        const rect = plotRect(20, 20, { top: 30, right: 30, bottom: 30, left: 30 });

        expect(rect.width).toBe(0);
        expect(rect.height).toBe(0);
    });
});
