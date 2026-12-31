import { Ring } from '../abstract/Ring.ts'
import { mod } from '../mod.ts'

/**
 * Signed integers are actually pretty similar to modular integers, but the
 * graph of mod(x, m) is shifted so the values go into the negative range
 * See https://www.desmos.com/calculator/bynoohlzlp for a graph
 * @param value
 * @param modulus
 */
function reduce_signed(x: number, m: number): number {
  const halfway = Math.floor(m / 2)
  return mod(x + halfway, m) - halfway
}

function assert_moduli_match(mod_a: number, mod_b: number, label: string) {
  if (mod_a !== mod_b) {
    throw new Error(`${label}: moduli must match!`)
  }
}

/**
 * A signed integer with modulus possible values. This is very similar
 * to UnsignedInt, but values are reduced so about half are negative.
 *
 * This works for arbitrary n, not just powers of two like usual integer
 * types in programming
 */
export class SignedInt {
  value: number
  modulus: number
  constructor(value: number, modulus: number) {
    this.value = reduce_signed(value, modulus)
    this.modulus = modulus
  }

  static zero(modulus: number): SignedInt {
    return new SignedInt(0, modulus)
  }

  static one(modulus: number): SignedInt {
    return new SignedInt(1, modulus)
  }

  neg(): SignedInt {
    return new SignedInt(-this.value, this.modulus)
  }

  add(other: SignedInt): SignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'add')
    const value = reduce_signed(this.value + other.value, this.modulus)
    return new SignedInt(value, this.modulus)
  }

  sub(other: SignedInt): SignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'sub')
    const value = reduce_signed(this.value - other.value, this.modulus)
    return new SignedInt(value, this.modulus)
  }

  mul(other: SignedInt): SignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'mul')
    const value = reduce_signed(this.value * other.value, this.modulus)
    return new SignedInt(value, this.modulus)
  }
}

/**
 * (SignedInt(n), +, *) form a mathematical ring
 * @param modulus Modulus to determine where the integers loop around
 * @returns the ring of signed integers with n distinct values
 */
export function int_ring(modulus: number): Ring<SignedInt> {
  return new Ring({
    add: (a, b) => a.add(b),
    one: () => SignedInt.one(modulus),
    neg: (r) => r.neg(),
    mul: (a, b) => a.mul(b),
    zero: () => SignedInt.zero(modulus),
  })
}
