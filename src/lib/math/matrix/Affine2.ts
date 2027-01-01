import { Group } from '../abstract/Group.ts'
import type { TransformPoints2 } from '../Transformable2.ts'
import { vec2, VSVec2, type Vec2 } from '../vector/Vec2.ts'
import { Matrix2 } from './Matrix2.ts'

export class Affine2 implements TransformPoints2 {
  a: Matrix2
  d: Vec2

  constructor(a: Matrix2, d: Vec2) {
    if (!a.is_invertible()) {
      throw new Error('a must be an invertible matrix')
    }

    this.a = a
    this.d = d
  }

  static translation(offset: Vec2): Affine2 {
    return new Affine2(Matrix2.IDENTITY, offset)
  }

  static rotation(angle: number): Affine2 {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    return new Affine2(
      new Matrix2([
        [cos, -sin],
        [sin, cos],
      ]),
      vec2(0, 0),
    )
  }

  static rot_n(n: number): Affine2 {
    return Affine2.rotation((2 * Math.PI) / n)
  }

  static reflection(angle: number): Affine2 {
    const double_angle = 2 * angle
    const c = Math.cos(double_angle)
    const s = Math.sin(double_angle)

    // rotation(theta) sandwich FLIP_X
    // expanded by hand and simplified with trig identities gives:
    // [-cos(2 theta) -sin(2 theta)]
    // [-sin(2 theta)  cos(2 theta)]
    return new Affine2(
      new Matrix2([
        [-c, -s],
        [-s, c],
      ]),
      vec2(0, 0),
    )
  }

  static shear(xy: number, yx: number): Affine2 {
    return new Affine2(
      new Matrix2([
        [1, xy],
        [yx, 1],
      ]),
      vec2(0, 0),
    )
  }

  static scale(s: number): Affine2
  static scale(sx: number, sy: number): Affine2
  static scale(sx: number, sy?: number): Affine2 {
    // if sy is omitted, assume we mean scale(sx, sx)
    sy = sy ?? sx
    return new Affine2(
      new Matrix2([
        [sx, 0],
        [0, sy],
      ]),
      vec2(0, 0),
    )
  }

  /**
   * Stretch in the x direction, squeeze in the y direction so
   * area is preserved (i.e. det(Stretch(sx)) = 1)
   * @param sx Stretch factor
   */
  static stretch(sx: number): Affine2 {
    return new Affine2(
      new Matrix2([
        [sx, 0],
        [0, 1 / sx],
      ]),
      vec2(0, 0),
    )
  }

  compose(other: Affine2): Affine2 {
    const { a: a1, d: d1 } = this
    const { a: a2, d: d2 } = other

    // a1(a2 x + d2) + d1
    // = a1a2 x + (a1 * d2 + d1)
    const a = a1.mul(a2)
    const d = VSVec2.add(a1.transform_point(d2), d1)
    return new Affine2(a, d)
  }

  inv() {
    const a_inv = this.a.inv()

    const a = a_inv
    const d = a_inv.neg().transform_point(this.d)
    return new Affine2(a, d)
  }

  transform_point(p: Vec2): Vec2 {
    const { a, d } = this
    const ap = a.transform_point(p)
    return VSVec2.add(ap, d)
  }

  static readonly IDENTITY = new Affine2(Matrix2.IDENTITY, vec2(0, 0))
  static readonly FLIP_X = new Affine2(
    new Matrix2([
      [-1, 0],
      [0, 1],
    ]),
    vec2(0, 0),
  )
  static readonly FLIP_Y = new Affine2(
    new Matrix2([
      [1, 0],
      [0, -1],
    ]),
    vec2(0, 0),
  )
}

export const GAffine2 = new Group({
  mul: (a, b) => a.compose(b),
  identity: () => Affine2.IDENTITY,
  inv: (a) => a.inv(),
})
