/** Shared by the color utils; safe in apps (no build-time code). */
export type OpacityOptions = { opacity?: number };

/** `opacity` < 1 mixes the color with transparent. */
export function withOpacity(ref: string, opacity = 1): string {
  if (opacity === 1) return ref;
  return `color-mix(in oklch, ${ref}, transparent ${parseFloat(((1 - opacity) * 100).toFixed(4))}%)`;
}
