import type { TransformPoints2 } from '../math/Transformable2.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { CRS2 } from '../math/vector/CRS2.ts'
import type { Equals } from '../types/Equals.ts'
import type { ArrowCompatible } from './Arrow.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import { vec2, VSVec2, type Vec2 } from '../math/vector/Vec2.ts'

export class LineSegment implements Drawable, ArrowCompatible, Equals<LineSegment> {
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

  get unit_tangent(): Direction2P {
    const a = Direction2P.from_vec2(this.start)
    const b = Direction2P.from_vec2(this.end)
    return b.sub(a).normalize()
  }

  get start_frame(): CRS2 {
    return CRS2.tangent_frame(this.start, this.unit_tangent)
  }

  get end_frame(): CRS2 {
    return CRS2.tangent_frame(this.end, this.unit_tangent)
  }

  equals(other: LineSegment): boolean {
    return VSVec2.equals(this.start, other.start) && VSVec2.equals(this.end, other.end)
  }
}

export function segment(x1: number, y1: number, x2: number, y2: number): LineSegment {
  return new LineSegment(vec2(x1, y1), vec2(x2, y2))
}

export function hseg(y: number, x1: number, x2: number): LineSegment {
  return new LineSegment(vec2(x1, y), vec2(x2, y))
}

export function vseg(x: number, y1: number, y2: number): LineSegment {
  return new LineSegment(vec2(x, y1), vec2(x, y2))
}
