export type Row3 = [number, number, number]
export type RowMajor3 = [Row3, Row3, Row3]

export class Matrix3 {
  values: RowMajor3
  constructor(values: RowMajor3) {
    this.values = values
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
