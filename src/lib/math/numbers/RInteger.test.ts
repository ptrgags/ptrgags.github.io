import { ring_tests } from '../abstract/ring_tests.ts'
import { RInteger } from './RInteger.ts'

ring_tests({
  label: 'Integer',
  ring: RInteger,
  add: {
    commutativity: {
      a: 3,
      b: 4,
      ab: 7,
    },
    associativity: {
      a: 3,
      b: 7,
      c: -2,
      abc: 8,
    },
    identity: {
      a: 5,
    },
    inverse: {
      a: 5,
      inverse: -5,
    },
    inv_product: {
      a: 2,
      b: -7,
      inv_product: 5,
    },
    diff: {
      a: 3,
      b: 9,
      diff: -6,
    },
  },
  mul: {
    associativity: {
      a: 3,
      b: 4,
      c: 5,
      abc: 60,
    },
    identity: {
      a: 5,
    },
  },
  distributivity: {
    a: 4,
    b: -2,
    c: 5,
    // 4(-2 + 5) = 4(3) = 12
    ab_plus_ac: 12,
    ba_plus_bc: 12,
  },
  commutator: {
    a: 4,
    b: -3,
    commutator: 0,
  },
})
