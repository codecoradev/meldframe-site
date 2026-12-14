const toLinear = (channel: number): number =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/**
 * Converts `#rrggbb` to an OKLCH string such as `oklch(0.66 0.18 264.6)`,
 * the form the Meldframe canvas shows for a colour variable.
 * Returns null for anything that is not a 6-digit hex colour.
 */
export function hexToOklch(value: string): string | null {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;

  const [r, g, b] = [0, 2, 4].map((offset) =>
    toLinear(parseInt(match[1].slice(offset, offset + 2), 16) / 255)
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bAxis);
  // Hue is meaningless for a grey; report a neutral axis instead of a random angle.
  const hue = chroma < 0.0005 ? 0 : ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360;

  return `oklch(${lightness.toFixed(2)} ${chroma.toFixed(2)} ${hue.toFixed(1)})`;
}
