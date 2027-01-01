import { Ring } from '../abstract/Ring.ts'
import { is_nearly } from '../is_nearly.ts'
import type { TransformPoints3 } from '../Transformable3.ts'
import { vec3, type Vec3 } from '../vector/Vec3.ts'
import type { Matrix2 } from './Matrix2.ts'

export type Row3 = [number, number, number]
export type RowMajor3 = [Row3, Row3, Row3]

function zeros3(): RowMajor3 {
  return [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
}

// Exposed so it can be used in Matrix4 version
export function det3(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
  g: number,
  h: number,
  i: number,
): number {
  /*
   * take diagonals of 3 elements (wrapping around horizontally) and multiply
   * them together. Start with the elements at the top row.
   *
   * Do this both to the right and to the left
   *
   *   a b c
   *   d e f
   *   g h i
   *  /     \
   * -       +
   */

  return (
    // diagonals down and to the right are positive products
    a * e * i +
    b * f * g +
    c * d * h -
    // diagonals down and to the left are negative products
    a * f * h -
    b * d * i -
    c * e * g
  )
}

const N = 3

export class Matrix3 implements TransformPoints3 {
  values: RowMajor3
  constructor(values: RowMajor3) {
    this.values = values
  }

  static from_mat2(mat2: Matrix2): Matrix3 {
    const [
      [a, b], //
      [c, d], //
    ] = mat2.values

    return new Matrix3([
      [a, b, 0],
      [c, d, 0],
      [0, 0, 1],
    ])
  }

  add(other: Matrix3): Matrix3 {
    const result = zeros3()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[i][j] + other.values[i][j]
      }
    }
    return new Matrix3(result)
  }

  scale(k: number): Matrix3 {
    const result = zeros3()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = k * this.values[i][j]
      }
    }
    return new Matrix3(result)
  }

  neg(): Matrix3 {
    return this.scale(-1)
  }

  mul(other: Matrix3): Matrix3 {
    const result = zeros3()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let sum = 0
        for (let k = 0; k < N; k++) {
          sum += this.values[i][k] * other.values[k][j]
        }
        result[i][j] = sum
      }
    }
    return new Matrix3(result)
  }

  transpose(): Matrix3 {
    const result = zeros3()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[j][i]
      }
    }
    return new Matrix3(result)
  }

  det(): number {
    const [
      [a, b, c], //
      [d, e, f], //
      [g, h, i],
    ] = this.values

    return det3(a, b, c, d, e, f, g, h, i)
  }

  inv(): Matrix3 {
    const [
      [a, b, c], //
      [d, e, f], //
      [g, h, i],
    ] = this.values

    // compute minor determinants (determinants with 1 row and 1 col removed)
    const m11 = e * i - f * h
    const m12 = d * i - f * g
    const m13 = d * h - e * g
    const m21 = b * i - c * h
    const m22 = a * i - c * g
    const m23 = a * h - b * g
    const m31 = b * f - c * e
    const m32 = a * f - c * d
    const m33 = a * e - b * d

    // the cofactor matrix are these minor determinants with alternating
    // signs. However, the inverse is the _transpose_ of that divided by 1/det(A)
    const scale = 1 / this.det()
    return new Matrix3([
      [m11 * scale, -m21 * scale, m31 * scale],
      [-m12 * scale, m22 * scale, -m32 * scale],
      [m13 * scale, -m23 * scale, m33 * scale],
    ])
  }

  is_invertible(): boolean {
    return !is_nearly(this.det(), 0)
  }

  equals(other: Matrix3): boolean {
    return this.values.every((row, i) => {
      return row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  transform_point3(p: Vec3): Vec3 {
    const [
      [a, b, c], //
      [d, e, f], //
      [g, h, i],
    ] = this.values
    const { x, y, z } = p

    return vec3(a * x + b * y + c * z, d * x + e * y + f * z, g * x + h * y + i * z)
  }

  static readonly ZERO = new Matrix3(zeros3())

  static readonly IDENTITY = new Matrix3([
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ])
}

export const RMatrix3 = new Ring<Matrix3>({
  add: (a, b) => a.add(b),
  zero: () => Matrix3.ZERO,
  neg: (a) => a.neg(),
  mul: (a, b) => a.mul(b),
  one: () => Matrix3.IDENTITY,
})
