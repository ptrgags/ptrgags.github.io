import type { Equals } from '../../types/Equals.ts'
import { is_nearly } from '../is_nearly.ts'
import type { Vec3 } from '../vector/Vec3.ts'
import { Even3P } from './Even3P.ts'
import { Line3P } from './Line3P.ts'

/**
 * A line at infinity parallel to any plane with normal (nx, ny, nz)
 */
export class Horizon3P implements Equals<Horizon3P>, Vec3 {
  bivec: Even3P
  /**
   * Constructor
   * @param nx x component of normal
   * @param ny y component of normal
   * @param nz z component of normal
   */
  constructor(nx: number, ny: number, nz: number) {
    this.bivec = new Even3P(0, 0, 0, nx, 0, ny, nz, 0)
  }

  equals(other: Horizon3P): boolean {
    return this.bivec.equals(other.bivec)
  }

  get x() {
    return this.bivec.xo
  }

  get y() {
    return this.bivec.yo
  }

  get z() {
    return this.bivec.zo
  }

  mag_sqr(): number {
    const { x, y, z } = this
    return x * x + y * y + z * z
  }

  mag(): number {
    return Math.sqrt(this.mag_sqr())
  }

  normalize(): Horizon3P {
    const length = this.mag()
    if (is_nearly(length, 0)) {
      console.warn('trying to normalize null horizon')
      return this
    }

    const { x, y, z } = this
    const scale_factor = 1 / length
    return new Horizon3P(scale_factor * x, scale_factor * y, scale_factor * z)
  }

  static line_or_horizon(bivec: Even3P): Line3P | Horizon3P {
    const { xy, xz, xo, yz, yo, zo } = bivec

    // A line at infinity has only bivectors with o in them.
    if (is_nearly(xy, 0) && is_nearly(xz, 0) && is_nearly(yz, 0)) {
      return new Horizon3P(xo, yo, zo)
    }

    return Line3P.from_bivec(bivec)
  }

  static readonly XY_HORIZON = new Horizon3P(0, 0, 1)
  static readonly YZ_HORIZON = new Horizon3P(1, 0, 0)
  static readonly ZX_HORIZON = new Horizon3P(0, 1, 0)
}
