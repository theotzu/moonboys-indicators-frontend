/** A pair uses the same card width as a 3-column row and sits in the center. */
export function balancedGridClass(count: number): string {
  if (count === 2) return "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6";
  return "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";
}

/** A lone last card in a 3-column grid sits in the center column. */
export function balancedGridItemClass(count: number, index: number): string {
  if (count === 2) {
    return index === 0 ? "h-full lg:col-span-2 lg:col-start-2" : "h-full lg:col-span-2";
  }
  const center = index === count - 1 && count % 3 === 1 ? "lg:col-start-2" : "";
  return center ? `h-full ${center}` : "h-full";
}
