import type { TransformPoints2 } from '../math/Transformable2.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import type { Vec2 } from './Vec2.ts'

export class LineSegment implements Drawable {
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

  transform(transformation: TransformPoints2): LineSegment {
    const start = transformation.transform_point(this.start)
    const end = transformation.transform_point(this.end)
    return new LineSegment(start, end)
  }
}
