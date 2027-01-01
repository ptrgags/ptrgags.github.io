import { Ring } from '../abstract/Ring.ts'
import { is_nearly } from '../is_nearly.ts'
import type { TransformPoints2 } from '../Transformable2.ts'
import { vec2, type Vec2 } from '../vector/Vec2.ts'

export type Row2 = [number, number]
export type RowMajor2 = [Row2, Row2]

function zeros2(): RowMajor2 {
  return [
    [0, 0],
    [0, 0],
  ]
}

const N = 2

export class Matrix2 implements TransformPoints2 {
  values: RowMajor2
  constructor(values: RowMajor2) {
    this.values = values
  }

  add(other: Matrix2): Matrix2 {
    const result = zeros2()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[i][j] + other.values[i][j]
      }
    }
    return new Matrix2(result)
  }

  scale(k: number): Matrix2 {
    const result = zeros2()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = k * this.values[i][j]
      }
    }
    return new Matrix2(result)
  }

  neg(): Matrix2 {
    return this.scale(-1)
  }

  mul(other: Matrix2): Matrix2 {
    const result = zeros2()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let sum = 0
        for (let k = 0; k < N; k++) {
          sum += this.values[i][k] * other.values[k][j]
        }
        result[i][j] = sum
      }
    }
    return new Matrix2(result)
  }

  transpose(): Matrix2 {
    const result = zeros2()
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        result[i][j] = this.values[j][i]
      }
    }
    return new Matrix2(result)
  }

  det(): number {
    const [
      [a, b], //
      [c, d],
    ] = this.values

    return a * d - b * c
  }

  is_invertible(): boolean {
    return !is_nearly(this.det(), 0)
  }

  inv(): Matrix2 {
    const [
      [a, b], //
      [c, d],
    ] = this.values

    const scale = 1 / this.det()

    return new Matrix2([
      [d * scale, -b * scale],
      [-c * scale, a * scale],
    ])
  }

  equals(other: Matrix2): boolean {
    return this.values.every((row, i) => {
      return row.every((x, j) => is_nearly(x, other.values[i][j]))
    })
  }

  transform_point(p: Vec2): Vec2 {
    const [
      [a, b], //
      [c, d],
    ] = this.values
    const { x, y } = p

    return vec2(a * x + b * y, c * x + d * y)
  }

  static readonly ZERO = new Matrix2(zeros2())

  static readonly IDENTITY = new Matrix2([
    [1, 0],
    [0, 1],
  ])
}

export const RMatrix2 = new Ring<Matrix2>({
  add: (a, b) => a.add(b),
  zero: () => Matrix2.ZERO,
  neg: (a) => a.neg(),
  mul: (a, b) => a.mul(b),
  one: () => Matrix2.IDENTITY,
})
