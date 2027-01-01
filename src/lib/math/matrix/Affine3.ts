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

  static translation(offset: Vec3): Affine3 {
    return new Affine3(Matrix3.IDENTITY, offset)
  }

  static rotation_z(angle: number): Affine3 {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    return new Affine3(
      new Matrix3([
        [cos, -sin, 0],
        [sin, cos, 0],
        [0, 0, 1],
      ]),
      vec3(0, 0, 0),
    )
  }

  static rotation_x(angle: number): Affine3 {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    return new Affine3(
      // TODO: Fix this
      new Matrix3([
        [cos, -sin, 0],
        [sin, cos, 0],
        [0, 0, 1],
      ]),
      vec3(0, 0, 0),
    )
  }

  static rotation_y(angle: number): Affine3 {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    // TODO: Fix this
    return new Affine3(
      new Matrix3([
        [cos, -sin, 0],
        [sin, cos, 0],
        [0, 0, 1],
      ]),
      vec3(0, 0, 0),
    )
  }

  // TODO: fix this
  static rot_n(n: number): Affine3 {
    return Affine3.rotation_z((2 * Math.PI) / n)
  }

  // TODO: reflection is trickier to define in 3D, requires rotating +x to direction

  static shear(xy: number, xz: number, yx: number, yz: number, zx: number, zy: number): Affine3 {
    return new Affine3(
      new Matrix3([
        [1, xy, xz],
        [yx, 1, yz],
        [zx, xy, 1],
      ]),
      vec3(0, 0, 0),
    )
  }

  static scale(s: number): Affine3
  static scale(sx: number, sy: number, sz: number): Affine3
  static scale(sx: number, sy?: number, sz?: number): Affine3 {
    // if sy is omitted, assume we mean scale(sx, sx)
    sy = sy ?? sx
    sz = sz ?? sx
    return new Affine3(
      new Matrix3([
        [sx, 0, 0],
        [0, sy, 0],
        [0, 0, sz],
      ]),
      vec3(0, 0, 0),
    )
  }

  /* TODO: how to parameterize this in 3D?
  static stretch(sx: number): Affine3 {
    return new Affine3(
      new Matrix3([
        [sx, 0],
        [0, 1 / sx],
      ]),
      vec2(0, 0),
    )
  }
    */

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
  static readonly FLIP_X = new Affine3(
    new Matrix3([
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]),
    vec3(0, 0, 0),
  )
  static readonly FLIP_Y = new Affine3(
    new Matrix3([
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ]),
    vec3(0, 0, 0),
  )
  static readonly FLIP_Z = new Affine3(
    new Matrix3([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, -1],
    ]),
    vec3(0, 0, 0),
  )
}

export const GAffine3 = new Group({
  mul: (a, b) => a.compose(b),
  identity: () => Affine3.IDENTITY,
  inv: (a) => a.inv(),
})
