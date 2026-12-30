import type { SemigroupOps } from './Semigroup.ts'

export interface MonoidOps<M> extends SemigroupOps<M> {
  // a monoid has multiplication with closure, associativity, and identity
  identity(): M
}

export class Monoid<M> {
  ops: MonoidOps<M>

  constructor(ops: MonoidOps<M>) {
    this.ops = ops
  }

  mul(a: M, b: M): M {
    return this.ops.mul(a, b)
  }

  identity(): M {
    return this.ops.identity()
  }
}
