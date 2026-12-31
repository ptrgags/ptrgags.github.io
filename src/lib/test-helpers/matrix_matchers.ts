import { type MatcherResult, type MatcherState } from 'vitest'
import { Matrix4 } from '../math/matrix/Matrix4.ts'
import { Matrix2 } from '../math/matrix/Matrix2.ts'
import { Matrix3 } from '../math/matrix/Matrix3.ts'
import { is_nearly } from '../math/is_nearly.ts'
import { custom_equality_matcher } from './matchermaking.ts'

export function diff_mat2(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Matrix2)) {
    diffs.push(`received is not a Matrix2: ${received}`)
    return diffs
  }

  const expected_mat = expected as Matrix2

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const a_ij = received.values[i][j]
      const b_ij = expected_mat.values[i][j]

      if (!is_nearly(a_ij, b_ij)) {
        diffs.push(`M[${i}][${j}]: !is_nearly(${a_ij}, ${b_ij})`)
      }
    }
  }

  return diffs
}

export function diff_mat3(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Matrix3)) {
    diffs.push(`received is not a Matrix3: ${received}`)
    return diffs
  }

  const expected_mat = expected as Matrix3

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const a_ij = received.values[i][j]
      const b_ij = expected_mat.values[i][j]

      if (!is_nearly(a_ij, b_ij)) {
        diffs.push(`M[${i}][${j}]: !is_nearly(${a_ij}, ${b_ij})`)
      }
    }
  }

  return diffs
}
export function diff_mat4(diffs: string[], received: unknown, expected: unknown): string[] {
  if (!(received instanceof Matrix4)) {
    diffs.push(`received is not a Matrix4: ${received}`)
    return diffs
  }

  const expected_mat = expected as Matrix4

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const a_ij = received.values[i][j]
      const b_ij = expected_mat.values[i][j]

      if (!is_nearly(a_ij, b_ij)) {
        diffs.push(`M[${i}][${j}]: !is_nearly(${a_ij}, ${b_ij})`)
      }
    }
  }

  return diffs
}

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
