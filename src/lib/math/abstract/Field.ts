import { Group } from './Group.ts'
import { type RingOps } from './Ring.ts'

/**
 * A field is a commutative ring with multiplicative inverses (i.e. division)
 */
export interface FieldOps<F> extends RingOps<F> {
  inv(f: F): F
}

export class Field<F> {
  ops: FieldOps<F>
  readonly add_group: Group<F>
  readonly mul_group: Group<F>

  constructor(ops: FieldOps<F>) {
    this.ops = ops
    this.add_group = new Group<F>({
      identity: ops.zero,
      mul: ops.add,
      inv: ops.neg,
    })
    this.mul_group = new Group<F>({
      identity: ops.one,
      mul: ops.mul,
      inv: ops.inv,
    })
  }

  zero(): F {
    return this.ops.zero()
  }

  one(): F {
    return this.ops.one()
  }

  add(a: F, b: F): F {
    return this.ops.add(a, b)
  }

  mul(a: F, b: F): F {
    return this.ops.mul(a, b)
  }
}
