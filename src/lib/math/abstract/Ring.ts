import { Group } from './Group.ts'
import { Monoid } from './Monoid.ts'

export interface RingOps<R> {
  zero(): R
  add(a: R, b: R): R
  neg(r: R): R

  // multiplication operation. It must distribute over addition. It does not
  // need to be commutative
  mul(a: R, b: R): R
  one(): R
}

export class Ring<R> {
  ops: RingOps<R>
  readonly add_group: Group<R>
  readonly mul_monoid: Monoid<R>

  constructor(ops: RingOps<R>) {
    this.ops = ops

    this.add_group = new Group<R>({
      identity: ops.zero,
      mul: ops.add,
      inv: ops.neg,
    })
    this.mul_monoid = new Monoid<R>({
      identity: ops.one,
      mul: ops.mul,
    })
  }

  zero(): R {
    return this.ops.zero()
  }

  add(a: R, b: R): R {
    return this.ops.add(a, b)
  }

  sub(a: R, b: R): R {
    return this.ops.add(a, this.ops.neg(b))
  }

  one(): R {
    return this.ops.one()
  }

  mul(a: R, b: R): R {
    return this.ops.mul(a, b)
  }

  /**
   * Ring commutator, ab - ba
   * @param a
   * @param b
   * @returns
   */
  commutator(a: R, b: R): R {
    const ab = this.ops.mul(a, b)
    const ba = this.ops.mul(b, a)
    return this.sub(ab, ba)
  }
}
