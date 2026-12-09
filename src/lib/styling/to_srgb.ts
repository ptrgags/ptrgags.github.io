import { Color } from './Color'
import { Oklch } from './Oklch'

/**
 * Convert from a variety of color formats to a sRGB color
 * @param {Color | Oklch | string} color A color, an Oklch color, or a string hex code
 * @returns {Color}
 */
export function to_srgb(color: Color | Oklch | string): Color {
  if (color instanceof Oklch) {
    return color.to_srgb()
  }

  if (color instanceof Color) {
    return color
  }

  return Color.from_hex_code(color)
}
