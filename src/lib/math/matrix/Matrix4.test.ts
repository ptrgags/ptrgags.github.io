import { describe, it, expect } from 'vitest'
import { ring_tests } from '../abstract/ring_tests.ts'
import { Matrix4, RMatrix4 } from './Matrix4.ts'

const MATRIX_A = new Matrix4([
  [1, 2, 3, 4],
  [0, 1, 2, 3],
  [0, 0, 1, 2],
  [0, 0, 0, 1],
])

const MATRIX_B = new Matrix4([
  [0, -1, 0, 1],
  [1, 0, 0, 2],
  [0, 0, -1, 3],
  [0, 0, 0, 1],
])

const MATRIX_C = new Matrix4([
  [1, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 3, 0],
  [0, 0, 0, 4],
])

describe('Matrix4', () => {
  it('determinant computes determinant', () => {
    const result = MATRIX_A.det()

    const expected = 1
    expect(result).toEqual(expected)
  })

  it('transpose computes matrix transpose', () => {
    const result = MATRIX_A.transpose()

    const expected = new Matrix4([
      [1, 0, 0, 0],
      [2, 1, 0, 0],
      [3, 2, 1, 0],
      [4, 3, 2, 1],
    ])
    expect(result).toBeMatrix4(expected)
  })
})

ring_tests({
  match: (a, b) => expect(a).toBeMatrix4(b),
  label: 'Matrix4',
  ring: RMatrix4,
  add: {
    commutativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      ab: new Matrix4([
        [1, 1, 3, 5],
        [1, 1, 2, 5],
        [0, 0, 0, 5],
        [0, 0, 0, 2],
      ]),
    },
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix4([
        [2, 1, 3, 5],
        [1, 3, 2, 5],
        [0, 0, 3, 5],
        [0, 0, 0, 6],
      ]),
    },
    identity: { a: MATRIX_A },
    inverse: {
      a: MATRIX_A,
      inverse: new Matrix4([
        [-1, -2, -3, -4],
        [0, -1, -2, -3],
        [0, 0, -1, -2],
        [0, 0, 0, -1],
      ]),
    },
    inv_product: {
      a: MATRIX_A,
      b: MATRIX_B,
      inv_product: new Matrix4([
        [-1, -1, -3, -5],
        [-1, -1, -2, -5],
        [0, 0, 0, -5],
        [0, 0, 0, -2],
      ]),
    },
    diff: {
      a: MATRIX_A,
      b: MATRIX_B,
      diff: new Matrix4([
        [1, 3, 3, 3],
        [-1, 1, 2, 1],
        [0, 0, 2, -1],
        [0, 0, 0, 0],
      ]),
    },
  },
  mul: {
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix4([
        [2, -2, -9, 72],
        [1, 0, -6, 44],
        [0, 0, -3, 20],
        [0, 0, 0, 4],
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
    ab_plus_ac: new Matrix4([
      [3, 3, 6, 34],
      [1, 2, 4, 23],
      [0, 0, 2, 13],
      [0, 0, 0, 5],
    ]),
    ba_plus_ca: new Matrix4([
      [1, 1, 1, 2],
      [1, 4, 7, 12],
      [0, 0, 2, 7],
      [0, 0, 0, 5],
    ]),
  },
  commutator: {
    a: MATRIX_A,
    b: MATRIX_B,
    commutator: new Matrix4([
      [2, 0, -1, 20],
      [0, -2, -5, 5],
      [0, 0, 0, 4],
      [0, 0, 0, 0],
    ]),
  },
})
