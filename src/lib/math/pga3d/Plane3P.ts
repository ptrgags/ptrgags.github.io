import { is_nearly } from '../is_nearly.ts'
import { Horizon3P } from './Horizon3P.ts'
import { Line3P } from './Line3P.ts'
import { Odd3P } from './Odd3P.ts'
import { Point3P } from './Point3P.ts'

export class Plane3P {
  vec: Odd3P
  is_infinite: boolean

  constructor(nx: number, ny: number, nz: number, d: number) {
    const mag_sqr = nx * nx + ny * ny + nz * nz

    this.is_infinite = is_nearly(mag_sqr, 0)

    if (this.is_infinite) {
      this.vec = new Odd3P(0, 0, 0, -d, 0, 0, 0, 0)
    } else {
      const mag = Math.sqrt(mag_sqr)
      this.vec = new Odd3P(nx / mag, ny / mag, nz / mag, -d / mag, 0, 0, 0, 0)
    }
  }

  get nx(): number {
    return this.vec.x
  }

  get ny(): number {
    return this.vec.y
  }

  get nz(): number {
    return this.vec.z
  }

  get d(): number {
    return -this.vec.o
  }

  static from_vec(vec: Odd3P): Plane3P {
    const { x: nx, y: ny, z: nz, o: d } = vec
    return new Plane3P(nx, ny, nz, -d)
  }

  meet(other: Line3P): Point3P
  meet(other: Plane3P): Line3P | Horizon3P
  meet(other: Line3P | Plane3P): Point3P | Line3P | Horizon3P {
    if (other instanceof Plane3P) {
      const bivec = this.vec.wedge(other.vec)
      return Horizon3P.line_or_horizon(bivec)
    }

    // TODO: This could be a Direction3P
    const trivec = this.vec.wedge(other.bivec)
    return Point3P.from_trivec(trivec)
  }

  /**
   * Check if this line is equivalent to another. This uses is_nearly()
   * due to floating point calculations
   * @param {Line2P} other Another line
   * @returns {boolean} true if the lines are equivalent (up to epsilon)
   */
  equals(other: Plane3P): boolean {
    // The constructor normalizes the vector, so we
    // can use an equality test here.
    return this.vec.equals(other.vec)
  }

  toString(): string {
    if (this.is_infinite) {
      return `PlaneAtInfinity(${this.vec.o})`
    }

    return `Plane3P(${this.nx}, ${this.ny}, ${this.nz}, ${this.d})`
  }

  static readonly XY_PLANE = new Plane3P(0, 0, 1, 0)
  static readonly YZ_PLANE = new Plane3P(1, 0, 0, 0)
  static readonly ZX_PLANE = new Plane3P(0, 1, 0, 0)
  static readonly INF_PLANE = new Plane3P(0, 0, 0, -1)
}
