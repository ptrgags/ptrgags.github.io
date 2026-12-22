import { Point2P } from '../math/pga2d/Point2P.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import { quarter_circle_bezier } from './arc_to_bezier.ts'
import type { BezierCurve } from './BezierCurve.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import { Path } from './Path.ts'
import type { Vec2 } from '../math/vector/Vec2.ts'
import type { TransformPoints2, TransformLengths2 } from '../math/Transformable2.ts'
import type { Equals } from '../types/Equals.ts'
import { is_nearly } from '../math/is_nearly.ts'
import { get_angle } from '../math/get_angle.ts'

export class Circle implements Drawable, Equals<Circle> {
  center: Point2P
  radius: number

  constructor(center: Vec2, radius: number) {
    this.center = Point2P.from_vec2(center)
    this.radius = radius
  }

  static from_two_points(a: Vec2, b: Vec2): Circle {
    const point_a = Point2P.from_vec2(a)
    const point_b = Point2P.from_vec2(b)
    const center = Point2P.lerp(point_a, point_b, 0.5)
    const radius = 0.5 * point_b.sub(point_a).mag()
    return new Circle(center, radius)
  }

  position(angle: number): Point2P {
    const r = this.radius
    const { x, y } = this.center
    return new Point2P(x + r * Math.cos(angle), y + r * Math.sin(angle))
  }

  unit_normal(angle: number): Direction2P {
    return Direction2P.from_angle(angle)
  }

  unit_tangent(angle: number): Direction2P {
    return new Direction2P(-Math.sin(angle), Math.cos(angle))
  }

  to_bezier_curves(): BezierCurve[] {
    return [
      quarter_circle_bezier(this, 0, false),
      quarter_circle_bezier(this, Math.PI / 2, false),
      quarter_circle_bezier(this, Math.PI, false),
      quarter_circle_bezier(this, (3 * Math.PI) / 2, false),
    ]
  }

  to_path(): Path {
    return new Path({
      parts: this.to_bezier_curves(),
      closed: true,
    })
  }

  get_angle(point: Vec2): number {
    const from_center = Point2P.from_vec2(point).sub(this.center)
    return get_angle(from_center)
  }

  draw(lib: DrawingLibrary): void {
    lib.circle(this)
  }

  transform(transform: TransformPoints2 & TransformLengths2): Circle {
    const center = transform.transform_point(this.center)
    const radius = transform.transform_length(this.radius)
    return new Circle(center, radius)
  }

  equals(other: Circle): boolean {
    return is_nearly(this.radius, other.radius) && this.center.equals(other.center)
  }

  static readonly UNIT_CIRCLE = new Circle(Point2P.ORIGIN, 1)
}

export function circle(x: number, y: number, r: number): Circle {
  return new Circle(new Point2P(x, y), r)
}
