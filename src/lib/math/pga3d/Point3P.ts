import type { Equals } from '../../types/Equals.ts'
import { is_nearly } from '../is_nearly.ts'
import type { Vec3 } from '../vector/Vec3.ts'
import { Direction3P } from './Direction3P.ts'
import { Line3P } from './Line3P.ts'
import { Odd3P } from './Odd3P.ts'
import { Plane3P } from './Plane3P.ts'

export class Point3P implements Vec3, Equals<Point3P> {
  trivec: Odd3P

  constructor(x: number, y: number, z: number) {
    // Okay the signs here were non-obvious so let me explain.
    // a point in 3D PGA is defined as the intersection of 3 planes.
    // more specifically, axis-aligned planes shifted by the coordinates:
    //
    // if the desired coordinates are (A, B, C) (to avoid confusion with basis vectors)
    // plane_x = x -Ao    plane in +x-direction through +a
    // plane_y = y -Bo    ... and likewise for the other axes
    // plane_z = z -Co
    // then we want to meet the three planes in the order X ^ Y ^ Z
    // I'll save you the algebra, it expands to:
    // 1xyz + -Ayzo + Bxzo + -Cxyo
    //
    // so the x and z coordinates get a negative sign, while y is positive.
    const xyz = 1
    const yzo = -x
    const xzo = y
    const xyo = -z
    this.trivec = new Odd3P(0, 0, 0, 0, xyz, xyo, xzo, yzo)
  }

  static from_vec3(point: Vec3): Point3P {
    if (point instanceof Point3P) {
      return point
    }

    const { x, y, z } = point
    return new Point3P(x, y, z)
  }

  static from_trivec(trivec: Odd3P): Point3P {
    const { xyz, yzo, xzo, xyo } = trivec
    if (is_nearly(xyz, 0)) {
      throw new Error('Trying to create a point from a direction!')
    }

    // Normalize so the xyz component will be exactly 1
    // Also, include the sign flips to cancel out those in the constructor
    const x = -yzo / xyz
    const y = xzo / xyz
    const z = -xyo / xyz
    return new Point3P(x, y, z)
  }

  to_direction() {
    return new Direction3P(this.x, this.y, this.z)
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

  dual(): Plane3P {
    const vec = this.trivec.dual()
    return Plane3P.from_vec(vec)
  }

  add(dir: Direction3P): Point3P {
    const { x: dx, y: dy, z: dz } = dir
    // the xyz component will always be 1 + 0 = 1, so the result will always be a Point.
    return new Point3P(this.x + dx, this.y + dy, this.z + dz)
  }

  sub(other: Point3P): Direction3P {
    const { x, y, z } = other
    // the xyz component will always be 1 - 1 = 0, so the result is always a Direction
    return new Direction3P(this.x - x, this.y - y, this.z - z)
  }

  join(other: Point3P): Line3P
  join(other: Direction3P): Line3P
  join(other: Line3P): Plane3P
  join(other: Point3P | Direction3P | Line3P): Line3P | Plane3P {
    if (other instanceof Point3P || other instanceof Direction3P) {
      const bivec = this.trivec.vee(other.trivec)
      return Line3P.from_bivec(bivec)
    }

    const vec = this.trivec.vee(other.bivec)
    return Plane3P.from_vec(vec)
  }

  equals(other: Point3P): boolean {
    return this.trivec.equals(other.trivec)
  }

  toString() {
    const x_str = this.x.toPrecision(3)
    const y_str = this.y.toPrecision(3)
    const z_str = this.z.toPrecision(3)
    return `Point3P(${x_str}, ${y_str}, ${z_str})`
  }

  static readonly ORIGIN = new Point3P(0, 0, 0)
}

export function point3(x: number, y: number, z: number): Point3P {
  return new Point3P(x, y, z)
}
