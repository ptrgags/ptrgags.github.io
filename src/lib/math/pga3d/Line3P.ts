import type { Equals } from '../../types/Equals.ts'
import { Direction3P } from './Direction3P.ts'
import { Even3P } from './Even3P.ts'
import { Plane3P } from './Plane3P.ts'
import { Point3P } from './Point3P.ts'

export class Line3P implements Equals<Line3P> {
  bivec: Even3P

  /**
   * Do not construct directly, compute either from joining two points
   * or meeting two planes
   * @param bivec
   */
  constructor(bivec: Even3P) {
    this.bivec = bivec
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
  static readonly X_AXIS = new Line3P(new Even3P(0, 0, 0, 0, 1, 0, 0, 0))
  // y-axis = zx = -xz
  static readonly Y_AXIS = new Line3P(new Even3P(0, 0, -1, 0, 0, 0, 0, 0))
  // z-axis = xy
  static readonly Z_AXIS = new Line3P(new Even3P(0, 1, 0, 0, 0, 0, 0, 0))
}
