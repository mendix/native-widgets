import { Axis, AxisSpec, RawTick, createAxis } from "./axis";
import { DEFAULT_LABEL_FONT_SIZE, LABEL_PADDING, MIN_LABEL_GAP, estimateTextWidth } from "./text";
import { Padding, PlotRect, plotRect } from "./padding";

export interface Tick extends RawTick {
    /** Where the label text is anchored (x, in pixels) and how: chosen so the label stays inside the chart. */
    labelX: number;
    labelAnchor: "start" | "middle" | "end";
}

export interface AxesLayoutInput {
    width: number;
    height: number;
    /** The padding the customer configured. It only grows, and only when the labels or markers do not fit. */
    padding: Padding;
    x: AxisSpec;
    y: AxisSpec;
    xFontSize?: number;
    yFontSize?: number;
    /** Room every side needs for something that sits on the edge of the plot, such as a marker. */
    edgeRoom?: number;
}

export interface AxesLayout {
    empty: false;
    plot: PlotRect;
    xAxis: Axis;
    yAxis: Axis;
    xTicks: Tick[];
    yTicks: Tick[];
}

/** Returned when there is no room to draw: the plot area is empty or has no size. */
export interface EmptyAxesLayout {
    empty: true;
    plot: PlotRect;
}

/**
 * Places two axes in the SVG and keeps their labels inside it. The SVG cannot draw outside its own bounds (on
 * Android it is a bitmap), so:
 *  - Y labels get as much left padding as the widest one needs, never less than the configured padding;
 *  - top and bottom grow to fit the label height, and every side to fit `edgeRoom`;
 *  - X labels are centred on their tick, except at the edges where they are anchored inwards.
 *
 * The axes are drawn along the left and bottom edges, so they only meet in the bottom-left corner, which is the only
 * place two "0" labels could crowd each other. As in the Victory baselines the "0" is left out when both number axes
 * start at 0; a 0 anywhere else (for example mid-axis on a negative-to-positive range) is real information.
 */
export function layoutAxes(input: AxesLayoutInput): AxesLayout | EmptyAxesLayout {
    const { width, height, padding, x, y } = input;
    const xFontSize = input.xFontSize ?? DEFAULT_LABEL_FONT_SIZE;
    const yFontSize = input.yFontSize ?? DEFAULT_LABEL_FONT_SIZE;
    const edgeRoom = input.edgeRoom ?? 0;

    const requested = plotRect(width, height, padding);
    if (requested.width <= 0 || requested.height <= 0) {
        return { empty: true, plot: requested };
    }

    const hideZero = x.kind === "number" && y.kind === "number" && x.domain[0] === 0 && y.domain[0] === 0;

    // Tick labels depend on the domain, not on the pixel range, so they are known before the layout is final.
    const yLabels = createAxis(y, [0, 1], hideZero).ticks.map(tick => tick.label);
    const widestYLabel = Math.max(0, ...yLabels.map(label => estimateTextWidth(label, yFontSize)));

    const effective: Padding = {
        left: Math.max(padding.left, Math.ceil(widestYLabel + MIN_LABEL_GAP), edgeRoom),
        top: Math.max(padding.top, Math.ceil(yFontSize / 2), edgeRoom),
        right: Math.max(padding.right, edgeRoom),
        bottom: Math.max(padding.bottom, Math.ceil(LABEL_PADDING + xFontSize * 1.1), edgeRoom)
    };
    const plot = plotRect(width, height, effective);
    if (plot.width <= 0 || plot.height <= 0) {
        return { empty: true, plot: requested };
    }

    const xAxis = createAxis(x, [plot.left, plot.left + plot.width], hideZero);
    // a number axis grows upwards on screen; a band axis lists its first category at the top
    const yAxis = createAxis(
        y,
        y.kind === "band" ? [plot.top, plot.top + plot.height] : [plot.top + plot.height, plot.top],
        hideZero
    );

    const xTicks: Tick[] = xAxis.ticks.map(tick => {
        const half = estimateTextWidth(tick.label, xFontSize) / 2;
        if (tick.position + half > width) {
            return { ...tick, labelX: Math.min(tick.position, width), labelAnchor: "end" };
        }
        if (tick.position - half < 0) {
            return { ...tick, labelX: Math.max(tick.position, 0), labelAnchor: "start" };
        }
        return { ...tick, labelX: tick.position, labelAnchor: "middle" };
    });

    const yGap = Math.min(LABEL_PADDING, plot.left - widestYLabel);
    const yTicks: Tick[] = yAxis.ticks.map(tick => ({ ...tick, labelX: plot.left - yGap, labelAnchor: "end" }));

    return { empty: false, plot, xAxis, yAxis, xTicks, yTicks };
}
