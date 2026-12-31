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
}

export const GAffine2 = new Group({
  mul: (a, b) => a.compose(b),
  identity: () => Affine2.IDENTITY,
  inv: (a) => a.inv(),
})
