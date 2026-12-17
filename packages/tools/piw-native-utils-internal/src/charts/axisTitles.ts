import { TextStyle } from "react-native";

/** Where the X axis title goes: under the chart (default) or to its right. */
export type XTitlePosition = "bottom" | "right";
/** Where the Y axis title goes: above the chart (default) or to its left. */
export type YTitlePosition = "top" | "left";

/** The customer-facing `xAxis.label` / `yAxis.label` style: any text style, plus where the title is placed. */
export type AxisTitleStyle = TextStyle & { relativePositionGrid?: string };

export interface ResolvedAxisTitles {
    xPosition: XTitlePosition;
    yPosition: YTitlePosition;
    /** What is left of the X title style once `relativePositionGrid` is taken out: this styles the text. */
    xTextStyle: TextStyle;
    yTextStyle: TextStyle;
}

/** The prefix of a warning: "[name]: i" (to continue "nvalid ..."), or "I" when the widget has no name to show. */
export function warningMessagePrefix(warningPrefix?: string): string {
    return warningPrefix ? warningPrefix + "i" : "I";
}

function split(style?: AxisTitleStyle): [unknown, TextStyle] {
    if (!style) {
        return [undefined, {}];
    }
    // (copied key by key: an object rest here would make the TypeScript build emit a helper that rollup warns about)
    const textStyle: Record<string, unknown> = {};
    for (const key of Object.keys(style)) {
        if (key !== "relativePositionGrid") {
            textStyle[key] = (style as Record<string, unknown>)[key];
        }
    }
    return [style.relativePositionGrid, textStyle as TextStyle];
}

/**
 * Reads `relativePositionGrid` from both title styles. A missing value takes the default silently; a value that is not
 * one of the documented ones takes the default too, with a console warning that names the valid values.
 */
export function resolveAxisTitles(
    xStyle: AxisTitleStyle | undefined,
    yStyle: AxisTitleStyle | undefined,
    warningPrefix?: string,
    warn: (message: string) => void = message => console.warn(message)
): ResolvedAxisTitles {
    const prefix = warningMessagePrefix(warningPrefix);
    const [xValue, xTextStyle] = split(xStyle);
    const [yValue, yTextStyle] = split(yStyle);

    let xPosition: XTitlePosition = "bottom";
    if (xValue === "bottom" || xValue === "right") {
        xPosition = xValue;
    } else if (xValue !== undefined) {
        warn(
            `${prefix}nvalid value for X axis label style property, relativePositionGrid, valid values are "bottom" and "right".`
        );
    }

    let yPosition: YTitlePosition = "top";
    if (yValue === "top" || yValue === "left") {
        yPosition = yValue;
    } else if (yValue !== undefined) {
        warn(
            `${prefix}nvalid value for Y axis label style property, relativePositionGrid, valid values are "top" and "left".`
        );
    }

    return { xPosition, yPosition, xTextStyle, yTextStyle };
}
