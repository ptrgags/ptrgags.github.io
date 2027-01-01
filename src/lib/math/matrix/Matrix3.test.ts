import { describe, it, expect } from 'vitest'
import { ring_tests } from '../abstract/ring_tests.ts'
import { Matrix3, RMatrix3 } from './Matrix3.ts'

const MATRIX_A = new Matrix3([
  [1, 2, 3],
  [0, 1, 2],
  [0, 0, 1],
])

const MATRIX_B = new Matrix3([
  [0, -1, 1],
  [1, 0, 2],
  [0, 0, 1],
])

const MATRIX_C = new Matrix3([
  [1, 0, 0],
  [0, 2, 0],
  [0, 0, 3],
])

describe('Matrix3', () => {
  it('determinant computes determinant', () => {
    const result = MATRIX_A.det()

    const expected = 1
    expect(result).toEqual(expected)
  })

  it('transpose computes matrix transpose', () => {
    const result = MATRIX_A.transpose()

    const expected = new Matrix3([
      [1, 0, 0],
      [2, 1, 0],
      [3, 2, 1],
    ])
    expect(result).toBeMatrix3(expected)
  })
})

ring_tests({
  match: (a, b) => expect(a).toBeMatrix3(b),
  label: 'Matrix3',
  ring: RMatrix3,
  add: {
    commutativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      ab: new Matrix3([
        [1, 1, 4],
        [1, 1, 4],
        [0, 0, 2],
      ]),
    },
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix3([
        [2, 1, 4],
        [1, 3, 4],
        [0, 0, 5],
      ]),
    },
    identity: { a: MATRIX_A },
    inverse: {
      a: MATRIX_A,
      inverse: new Matrix3([
        [-1, -2, -3],
        [0, -1, -2],
        [0, 0, -1],
      ]),
    },
    inv_product: {
      a: MATRIX_A,
      b: MATRIX_B,
      inv_product: new Matrix3([
        [-1, -1, -4],
        [-1, -1, -4],
        [0, 0, -2],
      ]),
    },
    diff: {
      a: MATRIX_A,
      b: MATRIX_B,
      diff: new Matrix3([
        [1, 3, 2],
        [-1, 1, 0],
        [0, 0, 0],
      ]),
    },
  },
  mul: {
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix3([
        [2, -2, 24],
        [1, 0, 12],
        [0, 0, 3],
      ]),
    },
    identity: {
      a: MATRIX_A,
    },
  },
  distributivity: {
    a: MATRIX_A,
    b: MATRIX_B,
    c: MATRIX_C,
    ab_plus_ac: new Matrix3([
      [3, 3, 17],
      [1, 2, 10],
      [0, 0, 4],
    ]),
    ba_plus_ca: new Matrix3([
      [1, 1, 2],
      [1, 4, 9],
      [0, 0, 4],
    ]),
  },
  commutator: {
    a: MATRIX_A,
    b: MATRIX_B,
    commutator: new Matrix3([
      [2, 0, 9],
      [0, -2, -1],
      [0, 0, 0],
    ]),
  },
})
