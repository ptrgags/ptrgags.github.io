export interface SemigroupOps<S> {
  // A semigroup has a multiplication operation with closure and associativity.
  mul(a: S, b: S): S
}

export class Semigroup<S> {
  ops: SemigroupOps<S>

  constructor(ops: SemigroupOps<S>) {
    this.ops = ops
  }

  mul(a: S, b: S): S {
    return this.ops.mul(a, b)
  }
}
