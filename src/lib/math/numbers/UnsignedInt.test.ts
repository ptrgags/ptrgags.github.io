import { ring_tests } from '../abstract/ring_tests.ts'
import { uint_ring, UnsignedInt } from './UnsignedInt.ts'

function uint5(x: number): UnsignedInt {
  return new UnsignedInt(x, 5)
}

// This particular example could be a field test, but I don't have
// a simple way of expressing that uint_ring(p) where p is prime would be a
// field
ring_tests({
  label: 'UnsignedInt(5)',
  ring: uint_ring(5),
  add: {
    commutativity: {
      a: uint5(1),
      b: uint5(2),
      ab: uint5(3),
    },
    associativity: {
      a: uint5(2),
      b: uint5(1),
      c: uint5(2),
      abc: uint5(0),
    },
    identity: {
      a: uint5(4),
    },
    inverse: {
      a: uint5(2),
      inverse: uint5(3),
    },
    inv_product: {
      a: uint5(2),
      b: uint5(1),
      inv_product: uint5(2),
    },
    diff: {
      a: uint5(3),
      b: uint5(3),
      diff: uint5(0),
    },
  },
  mul: {
    associativity: {
      a: uint5(2),
      b: uint5(4),
      c: uint5(3),
      abc: uint5(4),
    },
    identity: {
      a: uint5(2),
    },
  },
  distributivity: {
    a: uint5(3),
    b: uint5(2),
    c: uint5(1),
    ab_plus_ac: uint5(4),
    ba_plus_bc: uint5(4),
  },
  commutator: {
    a: uint5(4),
    b: uint5(2),
    commutator: uint5(0),
  },
})
