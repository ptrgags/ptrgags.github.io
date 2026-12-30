import { is_nearly } from '../is_nearly.ts'

export type Row2 = [number, number]
export type RowMajor2 = [Row2, Row2]

function zeros(): RowMajor2 {
  return [
    [0, 0],
    [0, 0],
  ]
}

const N = 2

export class Matrix2 implements Matrix2 {
  values: RowMajor2
  constructor(values: RowMajor2) {
    this.values = values
  }

  add(other: Matrix2): Matrix2 {
    throw new Error('not implemented')
  }

  mul(other: Matrix2): Matrix2 {
    // c[i][j] = sum_k a[i][k] * b[k][i]
    throw new Error('not implemented')
  }

  transpose(): Matrix2 {
    // b[i][j] = a[j][i]
    throw new Error('not implemented')
  }

  det(): number {
    const [
      [a, b], //
      [c, d],
    ] = this.values

    return a * d - b * c
  }

  equals(other: Matrix2): boolean {
    return this.values.every((row, i) => {
      row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  static readonly ZERO = new Matrix2(zeros())

  static readonly IDENTITY = new Matrix2([
    [1, 0],
    [0, 1],
  ])
}
