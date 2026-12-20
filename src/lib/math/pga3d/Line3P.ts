import type { Equals } from '../../types/Equals.ts'
import { is_nearly } from '../is_nearly.ts'
import { vec3, type Vec3 } from '../vector/Vec3.ts'
import { Direction3P } from './Direction3P.ts'
import { Even3P } from './Even3P.ts'
import { Plane3P } from './Plane3P.ts'
import { Point3P } from './Point3P.ts'

export class Line3P implements Equals<Line3P> {
  bivec: Even3P

  /**
   * A line in 3D PGA is defined by Plücker coordinates.
   * The line will be normalized such that dir will have unit length.
   * @see {@link https://en.wikipedia.org/wiki/Pl%C3%BCcker_coordinates | Plücker coordinates}
   * @param dir Direction the line points (lines are oriented)
   * @param moment
   */
  constructor(dir: Vec3, moment: Vec3) {
    const { x: dx, y: dy, z: dz } = dir
    const { x: mx, y: my, z: mz } = moment

    const mag_sqr = dx * dx + dy * dy + dz * dz
    if (is_nearly(mag_sqr, 0)) {
      throw new Error('trying to create an infinite Line3P! Use Horizon3P instead')
    }

    const mag = Math.sqrt(mag_sqr)
    // double check this...
    const yz = dx / mag
    const xz = -dy / mag
    const xy = dz / mag
    const xo = mx / mag
    const yo = my / mag
    const zo = mz / mag
    this.bivec = new Even3P(0, xy, xz, xo, yz, yo, zo, 0)
  }

  static through_origin(dir: Vec3): Line3P {
    return new Line3P(dir, vec3(0, 0, 0))
  }

  static from_bivec(bivec: Even3P): Line3P {
    const { xy, xz, yz, xo, yo, zo } = bivec
    const dx = yz
    const dy = -xz
    const dz = xy
    const mx = xo
    const my = yo
    const mz = zo

    return new Line3P(vec3(dx, dy, dz), vec3(mx, my, mz))
  }

  get direction(): Vec3 {
    const { xy, xz, yz } = this.bivec
    return { x: yz, y: -xz, z: xy }
  }

  /**
   * Return the moment
   */
  get moment(): Vec3 {
    const { xo, yo, zo } = this.bivec
    return { x: xo, y: yo, z: zo }
  }

  meet(other: Plane3P): Point3P | Direction3P {
    const trivec = this.bivec.wedge(other.vec)
    return Direction3P.dir_or_point(trivec)
  }

  join(other: Point3P | Direction3P): Plane3P {
    const vec = this.bivec.vee(other.trivec)
    return Plane3P.from_vec(vec)
  }

  equals(other: Line3P): boolean {
    return this.bivec.equals(other.bivec)
  }

  toString(): string {
    const { xy, xz, yz, xo, yo, zo } = this.bivec
    const dx = yz.toPrecision(2)
    const dy = (-xz).toPrecision(2)
    const dz = xy.toPrecision(2)
    const mx = xo.toPrecision(2)
    const my = yo.toPrecision(2)
    const mz = zo.toPrecision(2)
    return `Line3P(d=(${dx}, ${-dy}, ${dz}), m=(${mx}, ${my}, ${mz}))`
  }

  // x-axis = yz
  static readonly X_AXIS = Line3P.through_origin(vec3(1, 0, 0))
  // y-axis = zx = -xz
  static readonly Y_AXIS = Line3P.through_origin(vec3(0, 1, 0))
  // z-axis = xy
  static readonly Z_AXIS = Line3P.through_origin(vec3(0, 0, 1))
}
