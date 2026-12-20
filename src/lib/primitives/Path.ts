import type { CRS2 } from '../math/vector/CRS2.ts'
import type { ArrowCompatible } from './Arrow.ts'
import type { BezierCurve } from './BezierCurve.ts'
import { CircularArc } from './CircularArc.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import type { LineSegment } from './LineSegment.ts'

export interface PathOptions {
  parts: (LineSegment | BezierCurve | CircularArc)[]
  closed: boolean
}

export class Path implements Drawable, ArrowCompatible {
  parts: (LineSegment | BezierCurve)[]
  closed: boolean

  constructor(options: PathOptions) {
    this.parts = options.parts.flatMap((x) => {
      if (x instanceof CircularArc) {
        return x.to_bezier_curves()
      }

      return x
    })
    this.closed = options.closed
  }

  draw(lib: DrawingLibrary): void {
    lib.path(this.parts, this.closed)
  }

  get start_frame(): CRS2 {
    if (this.parts.length === 0) {
      throw new Error("can't compute tangent frame for empty path")
    }
    return this.parts[0].start_frame
  }

  get end_frame(): CRS2 {
    if (this.parts.length === 0) {
      throw new Error("can't compute tangent frame for empty path")
    }
    return this.parts[this.parts.length - 1].end_frame
  }
}
