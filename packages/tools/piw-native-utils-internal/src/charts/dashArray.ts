/** A dash or gap length: a number (user units), or a string with a unit such as "5%" or "5px". */
export type DashValue = number | string;

/**
 * An SVG length: a non-negative number with an optional unit. These are the units react-native-svg understands on
 * Android and iOS; anything else (an unknown or upper-case unit, a space before the unit...) is not a length it can read.
 */
const LENGTH = /^\+?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?(?:px|%|em|ex|pt|pc|cm|mm|in)?$/;

/**
 * Turns a customer-supplied `dashArray` (the SVG `stroke-dasharray` format) into the lengths react-native-svg draws.
 *
 * Accepts "5,5", "5 5", "5, 5", a single "5", and lengths with units: "5% 3%", "5px 3px", "1em 2em", "4pt, 2pt"
 * (units: px, %, em, ex, pt, pc, cm, mm, in). Every length from a string is returned exactly as written, so what
 * react-native-svg receives is identical to what it received when the string was passed to it directly (it splits the
 * string the same way, and converts the units itself in its native code).
 *
 * A number, or an array of numbers and lengths, is accepted too and kept as given. Anything that cannot be a dash
 * pattern (empty,
 * "none", negative, not a length, or all zeros) gives `undefined`, which draws a solid line, as SVG does.
 */
export function parseDashArray(
    value?: string | number | ReadonlyArray<string | number> | null
): DashValue[] | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }

    const parts: readonly unknown[] = Array.isArray(value)
        ? value
        : typeof value === "number"
        ? [value]
        : (value as string).split(/[\s,]+/).filter(part => part !== "");

    if (parts.length === 0) {
        return undefined;
    }

    const lengths: DashValue[] = [];
    for (const part of parts) {
        if (typeof part === "number") {
            if (!isFinite(part) || part < 0) {
                return undefined;
            }
            lengths.push(part);
        } else if (typeof part === "string") {
            const token = part.trim();
            if (!LENGTH.test(token)) {
                return undefined;
            }
            lengths.push(token);
        } else {
            return undefined;
        }
    }

    // a pattern of only zero-length dashes and gaps draws nothing special: SVG treats it as a solid line
    return lengths.some(length => parseFloat(String(length)) > 0) ? lengths : undefined;
}
