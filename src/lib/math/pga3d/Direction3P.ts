import { is_nearly } from '../is_nearly.ts'
import type { Vec3 } from '../vector/Vec3.ts'
import { VectorSpace } from '../vector/VectorSpace.ts'
import { Horizon3P } from './Horizon3P.ts'
import { Line3P } from './Line3P.ts'
import { Odd3P } from './Odd3P.ts'
import { Plane3P } from './Plane3P.ts'
import { Point3P } from './Point3P.ts'

export class Direction3P implements Vec3 {
  trivec: Odd3P

  constructor(x: number, y: number, z: number) {
    // See Point3P for explanation of the signs
    // The only difference is now the xyz component is 0
    const xyz = 0
    const yzo = -x
    const xzo = y
    const xyo = -z
    this.trivec = new Odd3P(0, 0, 0, 0, xyz, xyo, xzo, yzo)
  }

  static from_vec3(point: Vec3): Direction3P {
    if (point instanceof Direction3P) {
      return point
    }

    const { x, y, z } = point
    return new Direction3P(x, y, z)
  }

  static from_trivec(trivec: Odd3P): Direction3P {
    const { xyz, yzo, xzo, xyo } = trivec
    if (!is_nearly(xyz, 0)) {
      throw new Error('trying to create a direction3 from a point3!')
    }
    // include sign flips to cancel out those in the constructor
    const x = -yzo
    const y = xzo
    const z = -xyo
    return new Direction3P(x, y, z)
  }

  to_point(): Point3P {
    return new Point3P(this.x, this.y, this.z)
  }

  get x() {
    return -this.trivec.yzo
  }

  get y() {
    return this.trivec.xzo
  }

  get z() {
    return -this.trivec.xyo
  }

  scale(scalar: number): Direction3P {
    return new Direction3P(scalar * this.x, scalar * this.y, scalar * this.z)
  }

  dual(): Plane3P {
    const vec = this.trivec.dual()
    return Plane3P.from_vec(vec)
  }

  neg(): Direction3P {
    return new Direction3P(-this.x, -this.y, -this.z)
  }

  add(other: Direction3P): Direction3P {
    const { xyo, xzo, yzo } = this.trivec.add(other.trivec)
    // include sign flips to cancel out those in the constructor
    return new Direction3P(-yzo, xzo, -xyo)
  }

  sub(other: Direction3P): Direction3P {
    const { xyo, xzo, yzo } = this.trivec.sub(other.trivec)
    // include sign flips to cancel out those in the constructor
    return new Direction3P(-yzo, xzo, -xyo)
  }

  mag_sqr(): number {
    const { x, y, z } = this
    return x * x + y * y + z * z
  }

  mag(): number {
    return Math.sqrt(this.mag_sqr())
  }

  normalize(): Direction3P {
    const length = this.mag()
    if (is_nearly(length, 0)) {
      console.warn('trying to normalize null direction')
      return this
    }

    const { x, y, z } = this
    const scale_factor = 1 / length
    return new Direction3P(scale_factor * x, scale_factor * y, scale_factor * z)
  }

  join(other: Point3P): Line3P
  join(other: Direction3P): Horizon3P
  join(other: Line3P): Plane3P
  join(other: Point3P | Direction3P | Line3P): Line3P | Plane3P | Horizon3P {
    if (other instanceof Point3P || other instanceof Direction3P) {
      const bivec = this.trivec.vee(other.trivec)
      return Horizon3P.line_or_horizon(bivec)
    }

    const vec = this.trivec.vee(other.bivec)
    return Plane3P.from_vec(vec)
  }

  equals(other: Direction3P): boolean {
    return this.trivec.equals(other.trivec)
  }

  toString() {
    const x_str = this.x.toPrecision(3)
    const y_str = this.y.toPrecision(3)
    const z_str = this.z.toPrecision(3)
    return `Direction3P(${x_str}, ${y_str}, ${z_str})`
  }

  static dir_or_point(trivec: Odd3P): Direction3P | Point3P {
    if (is_nearly(trivec.xyz, 0)) {
      return Direction3P.from_trivec(trivec)
    }
    return Point3P.from_trivec(trivec)
  }

  static readonly ZERO = new Direction3P(0, 0, 0)
}

export function dir3(x: number, y: number, z: number): Direction3P {
  return new Direction3P(x, y, z)
}

export const VS3P = new VectorSpace<Direction3P>({
  equals(a, b) {
    return a.equals(b)
  },
  zero() {
    return Direction3P.ZERO
  },
  add(a, b) {
    return a.add(b)
  },
  neg(v) {
    return v.neg()
  },
  scale(k, v) {
    return v.scale(k)
  },
  efficient_combo(scalars, vectors) {
    let x = 0
    let y = 0
    let z = 0
    for (let i = 0; i < scalars.length; i++) {
      const k = scalars[i]
      const { x: vx, y: vy, z: vz } = vectors[i]
      x += k * vx
      y += k * vy
      z += k * vz
    }

    return new Direction3P(x, y, z)
  },
})
