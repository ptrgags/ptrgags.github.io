import { is_nearly } from '../is_nearly.ts'

export type Row3 = [number, number, number]
export type RowMajor3 = [Row3, Row3, Row3]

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

export class Matrix3 {
  values: RowMajor3
  constructor(values: RowMajor3) {
    this.values = values
  }

  add(other: Matrix3): Matrix3 {
    throw new Error('not implemented')
  }

  mul(other: Matrix3): Matrix3 {
    // c[i][j] = sum_k a[i][k] * b[k][i]
    throw new Error('not implemented')
  }

  transpose(): Matrix3 {
    throw new Error('not implemented')
  }

  det(): number {
    const [
      [a, b, c], //
      [d, e, f], //
      [g, h, i],
    ] = this.values

    return det3(a, b, c, d, e, f, g, h, i)
  }

  equals(other: Matrix3): boolean {
    return this.values.every((row, i) => {
      row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  static readonly ZERO = new Matrix3([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ])

  static readonly IDENTITY = new Matrix3([
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ])
}
