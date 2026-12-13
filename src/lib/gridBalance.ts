/** A lone last card in a 3-column grid sits in the center column. */
export function balancedGridItemClass(count: number, index: number): string {
  const center = index === count - 1 && count % 3 === 1 ? "lg:col-start-2" : "";
  return center ? `h-full ${center}` : "h-full";
}
