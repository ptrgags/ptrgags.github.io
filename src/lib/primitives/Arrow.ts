import { Direction2P } from '../math/pga2d/Direction2P.ts'
import type { CRS2 } from '../math/vector/CRS2.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'

/**
 * To draw an arrow, we need a parametric curve that has a well-defined
 * unit normal and unit tangent at the end points
 */
export interface ArrowCompatible {
  get start_frame(): CRS2
  get end_frame(): CRS2
}

export enum ArrowParts {
  // Put the arrow on the side of the curve where the normal points (rotated positive from the tangent)
  ARROW_POSITIVE = 0b0001,
  // Put the arrow on the other side, away from the normal.
  ARROW_NEGATIVE = 0b0010,
  ARROW_BOTH = 0b0011,
  BOUNDARY_POSITIVE = 0b0100,
  BOUNDARY_NEGATIVE = 0b1000,
  BOUNDARY_BOTH = 0b1100,
}

const DEFAULT_RADII = new Direction2P(8, 8)

export interface ArrowOptions {
  curve: Drawable & ArrowCompatible
  // Bit flags from ArrowParts
  tip?: number
  tail?: number
  radii?: Vec2
}

export class Arrow implements Drawable {
  curve: Drawable & ArrowCompatible
  tip: number
  tail: number
  radii: Direction2P

  constructor(options: ArrowOptions) {
    this.curve = options.curve
    this.tip = options.tip ?? ArrowParts.ARROW_BOTH
    this.tail = options.tail ?? 0
    this.radii = options.radii ? Direction2P.from_vec2(options.radii) : DEFAULT_RADII
  }

  draw(lib: DrawingLibrary): void {
    this.curve.draw(lib)

    const { x: rx, y: ry } = this.radii

    if (this.tip > 0) {
      const tip_frame = this.curve.end_frame
      const start = tip_frame.origin

      if ((this.tip & ArrowParts.BOUNDARY_POSITIVE) === ArrowParts.BOUNDARY_POSITIVE) {
        const end = tip_frame.position(new Direction2P(0, ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tip & ArrowParts.BOUNDARY_NEGATIVE) === ArrowParts.BOUNDARY_NEGATIVE) {
        const end = tip_frame.position(new Direction2P(0, -ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tip & ArrowParts.ARROW_NEGATIVE) === ArrowParts.ARROW_NEGATIVE) {
        const end = tip_frame.position(new Direction2P(-rx, -ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tip & ArrowParts.ARROW_POSITIVE) === ArrowParts.ARROW_POSITIVE) {
        const end = tip_frame.position(new Direction2P(-rx, ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }
    }

    if (this.tail > 0) {
      const tail_frame = this.curve.start_frame
      const start = tail_frame.origin

      if ((this.tail & ArrowParts.BOUNDARY_POSITIVE) === ArrowParts.BOUNDARY_POSITIVE) {
        const end = tail_frame.position(new Direction2P(0, ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tail & ArrowParts.BOUNDARY_NEGATIVE) === ArrowParts.BOUNDARY_NEGATIVE) {
        const end = tail_frame.position(new Direction2P(0, -ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tail & ArrowParts.ARROW_NEGATIVE) === ArrowParts.ARROW_NEGATIVE) {
        const end = tail_frame.position(new Direction2P(rx, -ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }

      if ((this.tail & ArrowParts.ARROW_POSITIVE) === ArrowParts.ARROW_POSITIVE) {
        const end = tail_frame.position(new Direction2P(rx, ry))
        lib.segment(start.x, start.y, end.x, end.y)
      }
    }
  }
}

export function arrow(curve: Drawable & ArrowCompatible) {
  return new Arrow({ curve })
}
