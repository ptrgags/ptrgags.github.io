import { is_nearly } from '../is_nearly.ts'
import { det3 } from './Matrix3.ts'

export type Row4 = [number, number, number, number]
export type RowMajor4 = [Row4, Row4, Row4, Row4]

export class Matrix4 {
  values: RowMajor4
  constructor(values: RowMajor4) {
    this.values = values
  }

  add(other: Matrix4): Matrix4 {
    throw new Error('not implemented')
  }

  mul(other: Matrix4): Matrix4 {
    // c[i][j] = sum_k a[i][k] * b[k][i]
    throw new Error('not implemented')
  }

  transpose(): Matrix4 {
    throw new Error('not implemented')
  }

  det(): number {
    const [
      [a, b, c, d], //
      [e, f, g, h], //,
      [i, j, k, l], //,
      [m, n, o, p], //,
    ] = this.values

    // the determinant are elements from the top row with alternating signs
    // multiplied by the determinants of 3x3 minor matrices (matrix with one row and column removed)
    // then you sum it all up. this implementation does not allocate temporary matrices
    return (
      a * det3(f, g, h, j, k, l, n, o, p) -
      b * det3(e, g, h, i, k, l, m, o, p) +
      c * det3(e, f, h, i, j, l, m, n, p) -
      d * det3(e, f, g, i, j, k, m, n, o)
    )
  }

  equals(other: Matrix4): boolean {
    return this.values.every((row, i) => {
      row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  static readonly ZERO = new Matrix4([
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ])

  static readonly IDENTITY = new Matrix4([
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ])
}
