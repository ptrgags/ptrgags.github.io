import { by_pairs } from '../iteration/by_pairs.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { CRS2 } from '../math/vector/CRS2.ts'
import type { ArrowCompatible } from './Arrow.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import { LineSegment } from './LineSegment.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'

export interface PolylineOptions {
  vertices: Vec2[]
  closed: boolean
}

export class Polyline implements Drawable, ArrowCompatible {
  points: Vec2[]
  closed: boolean
  constructor(options: PolylineOptions) {
    this.points = options.vertices
    this.closed = options.closed
  }

  draw(lib: DrawingLibrary): void {
    lib.polyline(this.points, this.closed)
  }

  to_segments(): LineSegment[] {
    return by_pairs(this.points)
      .map((x) => new LineSegment(...x))
      .toArray()
  }

  get start_frame(): CRS2 {
    if (this.points.length < 2) {
      throw new Error('Polyline tangent frames require at least 2 points')
    }

    const unit_tangent = Direction2P.direction_between(this.points[0], this.points[1])
    return CRS2.tangent_frame(this.points[0], unit_tangent)
  }

  get end_frame(): CRS2 {
    if (this.points.length < 2) {
      throw new Error('Polyline tangent frames require at least 2 points')
    }

    const last = this.points[this.points.length - 1]
    const next_to_last = this.points[this.points.length - 2]

    const unit_tangent = Direction2P.direction_between(next_to_last, last)
    return CRS2.tangent_frame(last, unit_tangent)
  }
}
