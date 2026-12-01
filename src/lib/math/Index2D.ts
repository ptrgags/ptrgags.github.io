/**
 * 2D indices. Often i is row, j is column, but not always.
 */
export interface Index2D {
  i: number
  j: number
}

export function idx2(i: number, j: number) {
  return { i, j }
}
