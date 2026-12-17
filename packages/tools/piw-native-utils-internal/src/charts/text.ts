/** Tick label size when the style does not set one (Victory's default, kept so charts look the same). */
export const DEFAULT_LABEL_FONT_SIZE = 14;
/** Distance between an axis line and its tick labels. */
export const LABEL_PADDING = 10;
/** Smallest gap kept between a Y label and its axis when the padding has to grow to fit the labels. */
export const MIN_LABEL_GAP = 4;
/** Average glyph width as a share of the font size. Deliberately on the wide side: clipped text is worse than spare room. */
const CHAR_WIDTH_EM = 0.65;

/** Rough text width. SVG text cannot be measured synchronously in React Native, so this errs on the wide side. */
export function estimateTextWidth(text: string, fontSize: number): number {
    return text.length * fontSize * CHAR_WIDTH_EM;
}
