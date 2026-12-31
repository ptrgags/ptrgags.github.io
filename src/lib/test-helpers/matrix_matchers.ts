import { expect, type MatcherResult, type MatcherState } from 'vitest'
import { Matrix4 } from '../math/matrix/Matrix4.ts'
import { Matrix2 } from '../math/matrix/Matrix2.ts'
import { Matrix3 } from '../math/matrix/Matrix3.ts'
import { diff_float_property } from './diff_properties.ts'
import { is_nearly } from '../math/is_nearly.ts'
import { custom_equality_matcher } from './matchermaking.ts'

type MatrixType = Matrix2 | Matrix3 | Matrix4

function diff_mat_n<M extends MatrixType>(n: number, Matrix: { new (...args: any[]): M }) {
  return function (diffs: string[], received: unknown, expected: unknown): string[] {
    {
      if (!(received instanceof Matrix)) {
        diffs.push(`received is not a Matrix${n}: ${received}`)
      }

      const received_mat = received as M
      const expected_mat = expected as M

      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const a_ij = received_mat.values[i][j]
          const b_ij = expected_mat.values[i][j]

          if (!is_nearly(a_ij, b_ij)) {
            diffs.push(`M[${i}][${j}]: !is_nearly(${a_ij}, ${b_ij})`)
          }
        }
      }

      return diffs
    }
  }
}

export const diff_mat2 = diff_mat_n(2, Matrix2)
export const diff_mat3 = diff_mat_n(3, Matrix3)
export const diff_mat4 = diff_mat_n(4, Matrix4)

export const MATRIX_MATCHERS = {
  toBeMatrix2(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Matrix2, diff_mat2, received, expected)
  },
  toBeMatrix3(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Matrix3, diff_mat3, received, expected)
  },
  toBeMatrix4(this: MatcherState, received: unknown, expected: unknown): MatcherResult {
    return custom_equality_matcher(Matrix4, diff_mat4, received, expected)
  },
}
