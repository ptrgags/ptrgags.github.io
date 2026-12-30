import { expect } from 'vitest'
import { group_tests } from '../test-helpers/group_tests.ts'
import { Complex } from './complex/Complex.ts'
import { GSimilarity, Similarity } from './Similarity.ts'

group_tests({
  match: (a, b) => expect(a).toBeSimilarity(b),
  label: 'Similarity',
  group: GSimilarity,
  associativity: [
    Similarity.FLIP_Y,
    Similarity.scale(3),
    Similarity.translation(new Complex(1, -1)),
    new Similarity({
      a: new Complex(3),
      // (1, -1) scaled is (3, -3), flipped is (3, 3)
      b: new Complex(3, 3),
      flip: true,
    }),
  ],
  identity_law: Similarity.spiral_n(1.5, 10),
  inverse: [
    new Similarity({ a: new Complex(2), b: new Complex(1, -1), flip: true }),
    new Similarity({ a: new Complex(0.5), b: new Complex(-0.5, -0.5), flip: true }),
  ],
  inv_product: [
    Similarity.translation(new Complex(1, 3)),
    Similarity.FLIP_Y,
    new Similarity({
      b: new Complex(-1, 3),
      flip: true,
    }),
  ],
  diff: [
    Similarity.rotation(Math.PI / 3),
    Similarity.rotation(Math.PI / 4),
    Similarity.rotation(Math.PI / 12),
  ],
  sandwich: [
    Similarity.translation(new Complex(3, 4)),
    Similarity.rot_n(4),
    new Similarity({
      b: new Complex(7, 1),
      a: Complex.from_polar(1, Math.PI / 2),
    }),
  ],
  commutator: [
    Similarity.translation(new Complex(3, 4)),
    Similarity.rot_n(4),
    Similarity.translation(new Complex(7, 1)),
  ],
})
