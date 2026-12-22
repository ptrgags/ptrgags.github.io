import type { CRS } from '../math/vector/CRS.ts'
import { BezierCurve } from './BezierCurve.ts'
import { Circle } from './Circle.ts'
import { LineSegment } from './LineSegment.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'

const DEFAULT_RADIUS = 4

export class GridDrawing<I> {
  crs: CRS<I, Vec2>
  constructor(crs: CRS<I, Vec2>) {
    this.crs = crs
  }

  dot(position: I, radius: number = DEFAULT_RADIUS): Circle {
    const center = this.crs.position(position)
    return new Circle(center, radius)
  }

  segment(start: I, end: I): LineSegment {
    const a = this.crs.position(start)
    const b = this.crs.position(end)
    return new LineSegment(a, b)
  }

  bezier(pos_a: I, pos_b: I, pos_c: I, pos_d: I): BezierCurve {
    const a = this.crs.position(pos_a)
    const b = this.crs.position(pos_b)
    const c = this.crs.position(pos_c)
    const d = this.crs.position(pos_d)
    return new BezierCurve(a, b, c, d)
  }
}
