import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { CRS2 } from '../math/vector/CRS2.ts'
import type { ArrowCompatible } from './Arrow.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import type { Vec2 } from './Vec2.ts'

export class LineSegment implements Drawable, ArrowCompatible {
  start: Vec2
  end: Vec2

  constructor(start: Vec2, end: Vec2) {
    this.start = start
    this.end = end
  }

  reverse(): LineSegment {
    return new LineSegment(this.end, this.start)
  }

  draw(lib: DrawingLibrary): void {
    const { x: x1, y: y1 } = this.start
    const { x: x2, y: y2 } = this.end
    lib.segment(x1, y1, x2, y2)
  }

  get unit_tangent(): Direction2P {
    const a = Direction2P.from_vec2(this.start)
    const b = Direction2P.from_vec2(this.end)
    return b.sub(a).normalize()
  }

  get start_frame(): CRS2 {
    const tangent = this.unit_tangent
    const normal = tangent.rot270()
    return new CRS2(this.start, tangent, normal)
  }

  get end_frame(): CRS2 {
    const tangent = this.unit_tangent
    const normal = tangent.rot270()
    return new CRS2(this.end, tangent, normal)
  }
}
