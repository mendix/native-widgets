import { resolveAxisTitles, warningMessagePrefix } from "../axisTitles";

describe("warningMessagePrefix", () => {
    it("continues the word 'invalid' after the widget name, or starts it with a capital without one", () => {
        expect(warningMessagePrefix("[line-chart]: ")).toBe("[line-chart]: i");
        expect(warningMessagePrefix(undefined)).toBe("I");
        expect(warningMessagePrefix("")).toBe("I");
    });
});

describe("resolveAxisTitles", () => {
    let warn: jest.Mock;

    beforeEach(() => {
        warn = jest.fn();
    });

    it("puts the X title under the chart and the Y title above it by default, silently", () => {
        const resolved = resolveAxisTitles(undefined, undefined, "[c]: ", warn);

        expect(resolved).toMatchObject({ xPosition: "bottom", yPosition: "top", xTextStyle: {}, yTextStyle: {} });
        expect(warn).not.toHaveBeenCalled();
    });

    it("also takes the defaults when a style is given without relativePositionGrid", () => {
        const resolved = resolveAxisTitles({ color: "red" }, { color: "blue" }, "[c]: ", warn);

        expect(resolved).toMatchObject({ xPosition: "bottom", yPosition: "top" });
        expect(warn).not.toHaveBeenCalled();
    });

    it.each([
        ["bottom", "top"],
        ["bottom", "left"],
        ["right", "top"],
        ["right", "left"]
    ] as const)("accepts the documented values: X %s, Y %s", (x, y) => {
        const resolved = resolveAxisTitles({ relativePositionGrid: x }, { relativePositionGrid: y }, "[c]: ", warn);

        expect(resolved).toMatchObject({ xPosition: x, yPosition: y });
        expect(warn).not.toHaveBeenCalled();
    });

    it.each([["top"], ["left"], ["Bottom"], ["middle"], [""], ["right "]])(
        "warns and takes the default for X value %j",
        value => {
            const resolved = resolveAxisTitles({ relativePositionGrid: value }, undefined, "[chart]: ", warn);

            expect(resolved.xPosition).toBe("bottom");
            expect(warn).toHaveBeenCalledTimes(1);
            expect(warn).toHaveBeenCalledWith(
                '[chart]: invalid value for X axis label style property, relativePositionGrid, valid values are "bottom" and "right".'
            );
        }
    );

    it.each([["bottom"], ["right"], ["Top"], ["centre"], [""], [" left"]])(
        "warns and takes the default for Y value %j",
        value => {
            const resolved = resolveAxisTitles(undefined, { relativePositionGrid: value }, "[chart]: ", warn);

            expect(resolved.yPosition).toBe("top");
            expect(warn).toHaveBeenCalledTimes(1);
            expect(warn).toHaveBeenCalledWith(
                '[chart]: invalid value for Y axis label style property, relativePositionGrid, valid values are "top" and "left".'
            );
        }
    );

    it("warns for each axis that has a wrong value, and starts the sentence with a capital when there is no prefix", () => {
        resolveAxisTitles({ relativePositionGrid: "x" }, { relativePositionGrid: "y" }, undefined, warn);

        expect(warn.mock.calls.map(([message]) => message)).toEqual([
            expect.stringMatching(/^Invalid value for X axis label style property/),
            expect.stringMatching(/^Invalid value for Y axis label style property/)
        ]);
    });

    it("leaves relativePositionGrid out of the text style and keeps every other key", () => {
        const resolved = resolveAxisTitles(
            { relativePositionGrid: "right", color: "red", fontSize: 12, alignSelf: "center", marginVertical: 4 },
            { relativePositionGrid: "left", fontWeight: "bold" },
            "[c]: ",
            warn
        );

        expect(resolved.xTextStyle).toEqual({ color: "red", fontSize: 12, alignSelf: "center", marginVertical: 4 });
        expect(resolved.yTextStyle).toEqual({ fontWeight: "bold" });
        expect("relativePositionGrid" in resolved.xTextStyle).toBe(false);
    });

    it("does not change the styles it is given", () => {
        const x = { relativePositionGrid: "nope", color: "red" };
        const y = { relativePositionGrid: "left" };
        resolveAxisTitles(x, y, "[c]: ", warn);

        expect(x).toEqual({ relativePositionGrid: "nope", color: "red" });
        expect(y).toEqual({ relativePositionGrid: "left" });
    });
});
