import { Ring } from '../abstract/Ring.ts'
import { is_nearly } from '../is_nearly.ts'
import { det3, Matrix3 } from './Matrix3.ts'

export type Row4 = [number, number, number, number]
export type RowMajor4 = [Row4, Row4, Row4, Row4]

function zeros4(): RowMajor4 {
  return [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
}

const N = 4

export class Matrix4 {
  values: RowMajor4
  constructor(values: RowMajor4) {
    this.values = values
  }

  static from_mat3(mat3: Matrix3): Matrix4 {
    const [
      [a, b, c], //
      [d, e, f], //
      [g, h, i], //
    ] = mat3.values

    return new Matrix4([
      [a, b, c, 0],
      [d, e, f, 0],
      [g, h, i, 0],
      [0, 0, 0, 1],
    ])
  }

  add(other: Matrix4): Matrix4 {
    const result = zeros4()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[i][j] + other.values[i][j]
      }
    }
    return new Matrix4(result)
  }

  scale(k: number): Matrix4 {
    const result = zeros4()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = k * this.values[i][j]
      }
    }
    return new Matrix4(result)
  }

  neg(): Matrix4 {
    return this.scale(-1)
  }

  mul(other: Matrix4): Matrix4 {
    const result = zeros4()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let sum = 0
        for (let k = 0; k < N; k++) {
          sum += this.values[i][k] * other.values[k][j]
        }
        result[i][j] = sum
      }
    }
    return new Matrix4(result)
  }

  transpose(): Matrix4 {
    const result = zeros4()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[j][i]
      }
    }
    return new Matrix4(result)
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

  is_invertible(): boolean {
    return !is_nearly(this.det(), 0)
  }

  equals(other: Matrix4): boolean {
    return this.values.every((row, i) => {
      return row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  static readonly ZERO = new Matrix4(zeros4())

  static readonly IDENTITY = new Matrix4([
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ])
}

export const RMatrix4 = new Ring<Matrix4>({
  add: (a, b) => a.add(b),
  zero: () => Matrix4.ZERO,
  neg: (a) => a.neg(),
  mul: (a, b) => a.mul(b),
  one: () => Matrix4.IDENTITY,
})
