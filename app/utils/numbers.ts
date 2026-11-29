/** get random decimal between the given start and stop points (start inclusive, stop exclusive) */
export const randf = (start: number, stop: number) => start + Math.random() * (stop - start);

/** get random integer between the given start and stop points (start inclusive, stop exclusive) */
export const randint = (start: number, stop: number) => Math.floor(randf(start, stop));

/** clamp a number to a given minimum and maximum */
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
