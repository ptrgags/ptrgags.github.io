import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { Point2P } from '../math/pga2d/Point2P.ts'
import type { Dimensionlike } from './Dimensionlike.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'

export type RectHorizontalAlign = 'left' | 'center' | 'right' | number
export type RectVerticalAlign = 'top' | 'center' | 'bottom' | number

function parse_h_align(align: RectHorizontalAlign): number {
  if (align === 'left') {
    return 0
  } else if (align === 'center') {
    return 0.5
  } else if (align === 'right') {
    return 1.0
  }

  return align
}

function parse_v_align(align: RectVerticalAlign): number {
  if (align === 'top') {
    return 0
  } else if (align === 'center') {
    return 0.5
  } else if (align === 'bottom') {
    return 1.0
  }

  return align
}

export class Rect implements Drawable {
  dimensions: Direction2P
  position: Point2P

  constructor(position: Vec2, dimensions: Dimensionlike) {
    this.position = Point2P.from_vec2(position)
    this.dimensions = Direction2P.from_dimensions(dimensions)
  }

  get center(): Point2P {
    return this.position.add(this.dimensions.scale(0.5))
  }

  align(
    other_dimensions: Dimensionlike,
    horizontal_align: RectHorizontalAlign,
    vertical_align: RectVerticalAlign,
  ): Rect {
    const { width, height } = this.dimensions
    const { width: other_width, height: other_height } = other_dimensions

    const margin_x = width - other_width
    const margin_y = height - other_height

    const u = parse_h_align(horizontal_align)
    const v = parse_v_align(vertical_align)

    const { x, y } = this.position

    const position = {
      x: x + u * margin_x,
      y: y + v * margin_y,
    }

    return new Rect(position, other_dimensions)
  }

  transpose(): Rect {
    const { x, y } = this.position
    const { width, height } = this.dimensions
    return new Rect(new Point2P(x, y), new Direction2P(height, width))
  }

  draw(lib: DrawingLibrary): void {
    const { x, y } = this.position
    const { width, height } = this.dimensions
    lib.rect(x, y, width, height)
  }

  equals(other: Rect) {
    return this.position.equals(other.position) && this.dimensions.equals(other.dimensions)
  }

  static from_dimensions(dimensions: Dimensionlike): Rect {
    return new Rect(Point2P.ORIGIN, dimensions)
  }

  static from_center(center: Vec2, dimensions: Dimensionlike): Rect {
    const { x, y } = center
    const { width, height } = dimensions
    const position = {
      x: x - 0.5 * width,
      y: y - 0.5 * height,
    }
    return new Rect(position, dimensions)
  }
}

export function rect(x: number, y: number, width: number, height: number): Rect {
  return new Rect(new Point2P(x, y), new Direction2P(width, height))
}
