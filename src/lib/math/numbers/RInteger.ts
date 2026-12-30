import { Ring } from '../abstract/Ring.ts'

/**
 * Ring of integers. Only use this in cases where the values are indeed integers
 */
export const RInteger = new Ring<number>({
  add: (a, b) => a + b,
  zero: () => 0,
  neg: (r) => -r,

  mul: (a, b) => a * b,
  one: () => 1,
})
