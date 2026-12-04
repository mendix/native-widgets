/**
 * Largest-Triangle-Three-Buckets downsampling (Steinarsson, 2013). Keeps the visual shape of a line while cutting the
 * number of points to `threshold`. Only valid for series sorted by x, see isSortedAscending.
 */
export function lttb(
    xs: ArrayLike<number>,
    ys: ArrayLike<number>,
    threshold: number
): { xs: Float64Array; ys: Float64Array } {
    const n = xs.length;
    if (threshold >= n || threshold < 3) {
        return { xs: Float64Array.from(xs), ys: Float64Array.from(ys) };
    }

    const outX = new Float64Array(threshold);
    const outY = new Float64Array(threshold);
    const every = (n - 2) / (threshold - 2);
    let a = 0;
    outX[0] = xs[0];
    outY[0] = ys[0];

    for (let i = 0; i < threshold - 2; i++) {
        // Average of the next bucket is the third triangle corner.
        let avgStart = Math.floor((i + 1) * every) + 1;
        const avgEnd = Math.min(Math.floor((i + 2) * every) + 1, n);
        const avgLength = avgEnd - avgStart;
        let avgX = 0;
        let avgY = 0;
        for (; avgStart < avgEnd; avgStart++) {
            avgX += xs[avgStart];
            avgY += ys[avgStart];
        }
        avgX /= avgLength;
        avgY /= avgLength;

        // Pick the point in the current bucket that forms the largest triangle with the previous pick and the average.
        let start = Math.floor(i * every) + 1;
        const end = Math.floor((i + 1) * every) + 1;
        const ax = xs[a];
        const ay = ys[a];
        let maxArea = -1;
        let next = start;
        for (; start < end; start++) {
            const area = Math.abs((ax - avgX) * (ys[start] - ay) - (ax - xs[start]) * (avgY - ay)) * 0.5;
            if (area > maxArea) {
                maxArea = area;
                next = start;
            }
        }
        outX[i + 1] = xs[next];
        outY[i + 1] = ys[next];
        a = next;
    }

    outX[threshold - 1] = xs[n - 1];
    outY[threshold - 1] = ys[n - 1];
    return { xs: outX, ys: outY };
}

/** Downsampling assumes x grows along the series. Unsorted data is drawn as-is, in datasource order, like before. */
export function isSortedAscending(xs: ArrayLike<number>): boolean {
    for (let i = 1; i < xs.length; i++) {
        if (!(xs[i] >= xs[i - 1])) {
            return false;
        }
    }
    return true;
}
