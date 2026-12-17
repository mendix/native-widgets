import { ReactElement, ReactNode, useMemo } from "react";
import { Text, View } from "react-native";

import { AxisTitleStyle, resolveAxisTitles } from "./axisTitles";

export interface ChartAxisTitlesProps {
    /** Title of the X axis (`xAxisLabel`). Nothing is drawn for an empty one. */
    xTitle?: string;
    /** Title of the Y axis (`yAxisLabel`). */
    yTitle?: string;
    /** `xAxis.label` from the widget style: text style plus `relativePositionGrid` ("bottom" | "right"). */
    xStyle?: AxisTitleStyle;
    /** `yAxis.label` from the widget style: text style plus `relativePositionGrid` ("top" | "left"). */
    yStyle?: AxisTitleStyle;
    /** Names the widget in warnings, e.g. "[line-chart]: ". */
    warningPrefix?: string;
    /** The chart itself. It is given the space the titles leave. */
    children?: ReactNode;
}

/**
 * Places the axis titles around a chart as the customer's style asks (`relativePositionGrid`):
 *
 *            Y title ("top", default)
 *   ┌──────────────────────────────────────┐
 *   │ Y title ("left") │  chart  │ X title ("right") │
 *   └──────────────────────────────────────┘
 *            X title ("bottom", default)
 *
 * The titles are ordinary text, not part of the SVG, so they scale with the system font and wrap like other text.
 */
export function ChartAxisTitles(props: ChartAxisTitlesProps): ReactElement {
    const { xTitle, yTitle, xStyle, yStyle, warningPrefix, children } = props;

    const resolved = useMemo(() => resolveAxisTitles(xStyle, yStyle, warningPrefix), [xStyle, yStyle, warningPrefix]);

    const xTitleElement = xTitle ? <Text style={resolved.xTextStyle}>{xTitle}</Text> : null;
    const yTitleElement = yTitle ? <Text style={resolved.yTextStyle}>{yTitle}</Text> : null;

    return (
        <View style={{ flex: 1 }}>
            {resolved.yPosition === "top" ? yTitleElement : null}
            <View style={{ flex: 1, flexDirection: "row" }}>
                {resolved.yPosition === "left" ? yTitleElement : null}
                {children}
                {resolved.xPosition === "right" ? xTitleElement : null}
            </View>
            {resolved.xPosition === "bottom" ? xTitleElement : null}
        </View>
    );
}
