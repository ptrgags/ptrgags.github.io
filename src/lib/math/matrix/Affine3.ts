import { Group } from '../abstract/Group.ts'
import type { TransformPoints3 } from '../Transformable3.ts'
import { vec3, VSVec3, type Vec3 } from '../vector/Vec3.ts'
import { Matrix3 } from './Matrix3.ts'

export class Affine3 implements TransformPoints3 {
  a: Matrix3
  d: Vec3

  constructor(a: Matrix3, d: Vec3) {
    if (!a.is_invertible()) {
      throw new Error('a must be an invertible matrix')
    }

    this.a = a
    this.d = d
  }

  compose(other: Affine3): Affine3 {
    const { a: a1, d: d1 } = this
    const { a: a2, d: d2 } = other

    // a1(a2 x + d2) + d1
    // = a1a2 x + (a1 * d2 + d1)
    const a = a1.mul(a2)
    const d = VSVec3.add(a1.transform_point3(d2), d1)
    return new Affine3(a, d)
  }

  inv() {
    const a_inv = this.a.inv()

    const a = a_inv
    const d = a_inv.neg().transform_point3(this.d)
    return new Affine3(a, d)
  }

  transform_point3(p: Vec3): Vec3 {
    const { a, d } = this
    const ap = a.transform_point3(p)
    return VSVec3.add(ap, d)
  }

  static readonly IDENTITY = new Affine3(Matrix3.IDENTITY, vec3(0, 0, 0))
}

export const GAffine3 = new Group({
  mul: (a, b) => a.compose(b),
  identity: () => Affine3.IDENTITY,
  inv: (a) => a.inv(),
})
