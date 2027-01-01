import { expect } from 'vitest'
import { ring_tests } from '../abstract/ring_tests.ts'
import { Matrix2, RMatrix2 } from './Matrix2.ts'

const MATRIX_A = new Matrix2([
  [1, 2],
  [0, 1],
])

const MATRIX_B = new Matrix2([
  [0, -1],
  [1, 0],
])

const MATRIX_C = new Matrix2([
  [1, 0],
  [0, 2],
])

ring_tests({
  match: (a, b) => expect(a).toBeMatrix2(b),
  label: 'Matrix2',
  ring: RMatrix2,
  add: {
    commutativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      ab: new Matrix2([
        [1, 1],
        [1, 1],
      ]),
    },
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix2([
        [2, 1],
        [1, 3],
      ]),
    },
    identity: { a: MATRIX_A },
    inverse: {
      a: MATRIX_A,
      inverse: new Matrix2([
        [-1, -2],
        [0, -1],
      ]),
    },
    inv_product: {
      a: MATRIX_A,
      b: MATRIX_B,
      inv_product: new Matrix2([
        [-1, -1],
        [-1, -1],
      ]),
    },
    diff: {
      a: MATRIX_A,
      b: MATRIX_B,
      diff: new Matrix2([
        [1, 3],
        [-1, 1],
      ]),
    },
  },
  mul: {
    associativity: {
      a: MATRIX_A,
      b: MATRIX_B,
      c: MATRIX_C,
      abc: new Matrix2([
        [2, -2],
        [1, 0],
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
    ab_plus_ac: new Matrix2([
      [3, 3],
      [1, 2],
    ]),
    ba_plus_ca: new Matrix2([
      [1, 1],
      [1, 4],
    ]),
  },
  commutator: {
    a: MATRIX_A,
    b: MATRIX_B,
    commutator: new Matrix2([
      [2, 0],
      [0, -2],
    ]),
  },
})
