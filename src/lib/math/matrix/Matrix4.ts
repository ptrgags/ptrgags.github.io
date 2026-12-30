export type Row4 = [number, number, number, number]
export type RowMajor4 = [Row4, Row4, Row4, Row4]

export class Matrix4 {
  values: RowMajor4
  constructor(values: RowMajor4) {
    this.values = values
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
