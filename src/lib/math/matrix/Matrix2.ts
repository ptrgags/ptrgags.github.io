export type Row2 = [number, number]
export type RowMajor2 = [Row2, Row2]

export class Matrix2 {
  values: RowMajor2
  constructor(values: RowMajor2) {
    this.values = values
  }

  static readonly ZERO = new Matrix2([
    [0, 0],
    [0, 0],
  ])

  static readonly IDENTITY = new Matrix2([
    [1, 0],
    [0, 1],
  ])
}
