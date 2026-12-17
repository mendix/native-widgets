import { parseDashArray } from "../dashArray";

describe("parseDashArray", () => {
    it.each([
        ["5,5", ["5", "5"]],
        ["5 5", ["5", "5"]],
        ["5, 5", ["5", "5"]],
        ["  4   2  , 1 ", ["4", "2", "1"]],
        ["10,3,2,3", ["10", "3", "2", "3"]],
        ["7", ["7"]],
        ["2.5 1.5", ["2.5", "1.5"]],
        ["0 4", ["0", "4"]]
    ])("reads %j as %j", (input, expected) => {
        expect(parseDashArray(input)).toEqual(expected);
    });

    it("keeps a number or an array the customer gave as it is", () => {
        expect(parseDashArray(6)).toEqual([6]);
        expect(parseDashArray([3, 1])).toEqual([3, 1]);
    });

    it.each([
        [undefined],
        [null],
        [""],
        ["   "],
        ["a,b"],
        ["5,x"],
        ["-3 2"],
        ["0 0"],
        ["0"],
        [NaN],
        [-1],
        [[]],
        [[0, 0]]
    ])("draws a solid line for %p, as SVG does", input => {
        expect(parseDashArray(input as string | number | number[] | null | undefined)).toBeUndefined();
    });
});

describe("parseDashArray: SVG lengths with units (regression: these used to be turned into solid lines)", () => {
    it.each([
        ["5% 3%", ["5%", "3%"]],
        ["5px 3px", ["5px", "3px"]],
        ["5%,3%", ["5%", "3%"]],
        ["5%, 3%", ["5%", "3%"]],
        ["1em 2em", ["1em", "2em"]],
        ["1ex 1ex", ["1ex", "1ex"]],
        ["4pt 2pt", ["4pt", "2pt"]],
        ["1pc 2pc", ["1pc", "2pc"]],
        ["3mm 1mm", ["3mm", "1mm"]],
        ["0.5cm 0.2cm", ["0.5cm", "0.2cm"]],
        ["0.1in 0.05in", ["0.1in", "0.05in"]],
        [".5% 1%", [".5%", "1%"]],
        ["2.5px 1e1px", ["2.5px", "1e1px"]],
        ["+4px 2px", ["+4px", "2px"]]
    ])("keeps %j as %j", (input, expected) => {
        expect(parseDashArray(input)).toEqual(expected);
    });

    it("keeps every length from a string exactly as written, plain numbers and units alike", () => {
        expect(parseDashArray("5, 3%")).toEqual(["5", "3%"]);
        expect(parseDashArray("10px 4 2%")).toEqual(["10px", "4", "2%"]);
    });

    it("keeps lengths with units in an array too", () => {
        expect(parseDashArray(["5%", 3, "2px"])).toEqual(["5%", 3, "2px"]);
    });

    it("keeps an odd number of lengths as it is: react-native-svg repeats the list itself", () => {
        expect(parseDashArray("5% 3% 1%")).toEqual(["5%", "3%", "1%"]);
    });

    it.each([
        ["none"],
        ["5PX 3PX"], // react-native-svg's native code only knows lower-case units
        ["5 %"], // a space before the unit makes two tokens, and "%" alone is not a length
        ["5xx 3xx"], // not a unit
        ["-5% 3%"], // negative
        ["5%% 3%"],
        ["0% 0px"], // all zero is a solid line in SVG
        ["5% abc"]
    ])("draws a solid line for %j, as SVG does", input => {
        expect(parseDashArray(input)).toBeUndefined();
    });

    it("treats a zero-length dash with a non-zero gap as a pattern (dots)", () => {
        expect(parseDashArray("0% 4%")).toEqual(["0%", "4%"]);
    });
});
