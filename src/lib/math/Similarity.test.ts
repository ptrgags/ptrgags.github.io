import { expect } from 'vitest'
import { Complex } from './complex/Complex.ts'
import { GSimilarity, Similarity } from './Similarity.ts'
import { group_tests } from './abstract/group_tests.ts'

group_tests({
  match: (a, b) => expect(a).toBeSimilarity(b),
  label: 'Similarity',
  group: GSimilarity,
  associativity: {
    a: Similarity.FLIP_Y,
    b: Similarity.scale(3),
    c: Similarity.translation(new Complex(1, -1)),
    abc: new Similarity({
      a: new Complex(3),
      // (1, -1) scaled is (3, -3), flipped is (3, 3)
      b: new Complex(3, 3),
      flip: true,
    }),
  },
  identity: { a: Similarity.spiral_n(1.5, 10) },
  inverse: {
    a: new Similarity({ a: new Complex(2), b: new Complex(1, -1), flip: true }),
    inverse: new Similarity({ a: new Complex(0.5), b: new Complex(-0.5, -0.5), flip: true }),
  },
  inv_product: {
    a: Similarity.translation(new Complex(1, 3)),
    b: Similarity.FLIP_Y,
    inv_product: new Similarity({
      b: new Complex(-1, 3),
      flip: true,
    }),
  },
  diff: {
    a: Similarity.rotation(Math.PI / 3),
    b: Similarity.rotation(Math.PI / 4),
    diff: Similarity.rotation(Math.PI / 12),
  },
  sandwich: {
    a: Similarity.translation(new Complex(3, 4)),
    b: Similarity.rot_n(4),
    sandwich: new Similarity({
      b: new Complex(7, 1),
      a: Complex.from_polar(1, Math.PI / 2),
    }),
  },
  commutator: {
    a: Similarity.translation(new Complex(3, 4)),
    b: Similarity.rot_n(4),
    commutator: Similarity.translation(new Complex(7, 1)),
  },
})
