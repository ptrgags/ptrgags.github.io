import { ring_tests } from '../abstract/ring_tests.ts'
import { int_ring, SignedInt } from './SignedInt.ts'

function int5(x: number): SignedInt {
  return new SignedInt(x, 5)
}

// This particular example could be a field test, but I don't have
// a simple way of expressing that int_ring(p) where p is prime would be a
// field
ring_tests({
  label: 'SignedInt(5)',
  ring: int_ring(5),
  add: {
    commutativity: {
      a: int5(1),
      b: int5(2),
      ab: int5(-2),
    },
    associativity: {
      a: int5(2),
      b: int5(1),
      c: int5(2),
      abc: int5(0),
    },
    identity: {
      a: int5(-1),
    },
    inverse: {
      a: int5(2),
      inverse: int5(-2),
    },
    inv_product: {
      a: int5(2),
      b: int5(1),
      inv_product: int5(2),
    },
    diff: {
      a: int5(3),
      b: int5(-2),
      diff: int5(0),
    },
  },
  mul: {
    associativity: {
      a: int5(2),
      b: int5(-1),
      c: int5(3),
      abc: int5(-1),
    },
    identity: {
      a: int5(-3),
    },
  },
  distributivity: {
    a: int5(-2),
    b: int5(2),
    c: int5(1),
    ab_plus_ac: int5(-1),
    ba_plus_ca: int5(-1),
  },
  commutator: {
    a: int5(4),
    b: int5(2),
    commutator: int5(0),
  },
})
