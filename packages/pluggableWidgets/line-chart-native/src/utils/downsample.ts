/**
 * Largest-Triangle-Three-Buckets downsampling (Steinarsson, 2013). Keeps the visual shape of a line while cutting the
 * number of points to `threshold`. Only valid for series sorted by x: sort first with sortByX.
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

/** True when x never decreases along the series, which is what lttb needs (and what sortByX produces). */
export function isSortedAscending(xs: ArrayLike<number>): boolean {
    for (let i = 1; i < xs.length; i++) {
        if (!(xs[i] >= xs[i - 1])) {
            return false;
        }
    }
    return true;
}

/**
 * Orders a series by x, ascending. Points with the same x keep their original order and points whose x is not a
 * number (NaN) go last. VictoryLine did exactly this (its `sortKey` defaults to "x"), so a datasource that is not in
 * x order still draws as one clean line from left to right instead of zig-zagging back over itself.
 */
export function sortByX(xs: ArrayLike<number>, ys: ArrayLike<number>): { xs: Float64Array; ys: Float64Array } {
    const n = xs.length;
    const order = Array.from({ length: n }, (_, i) => i);
    order.sort((a, b) => {
        const xa = xs[a];
        const xb = xs[b];
        if (xa !== xa) {
            return xb !== xb ? a - b : 1;
        }
        if (xb !== xb) {
            return -1;
        }
        return xa < xb ? -1 : xa > xb ? 1 : a - b;
    });

    const sortedX = new Float64Array(n);
    const sortedY = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        sortedX[i] = xs[order[i]];
        sortedY[i] = ys[order[i]];
    }
    return { xs: sortedX, ys: sortedY };
}
