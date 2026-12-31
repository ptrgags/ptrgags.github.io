import { Ring } from '../abstract/Ring.ts'
import { mod } from '../mod.ts'

function assert_moduli_match(mod_a: number, mod_b: number, label: string) {
  if (mod_a !== mod_b) {
    throw new Error(`${label}: moduli must match!`)
  }
}

/**
 * Integers modulo m, which is also like an unsigned integer (albeit more general)
 */
export class UnsignedInt {
  value: number
  modulus: number
  constructor(value: number, modulus: number) {
    this.value = mod(value, modulus)
    this.modulus = modulus
  }

  static zero(modulus: number): UnsignedInt {
    return new UnsignedInt(0, modulus)
  }

  static one(modulus: number): UnsignedInt {
    return new UnsignedInt(1, modulus)
  }

  neg(): UnsignedInt {
    return new UnsignedInt(-this.value, this.modulus)
  }

  add(other: UnsignedInt): UnsignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'add')
    const value = mod(this.value + other.value, this.modulus)
    return new UnsignedInt(value, this.modulus)
  }

  sub(other: UnsignedInt): UnsignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'sub')
    const value = mod(this.value - other.value, this.modulus)
    return new UnsignedInt(value, this.modulus)
  }

  mul(other: UnsignedInt): UnsignedInt {
    assert_moduli_match(this.modulus, other.modulus, 'mul')
    const value = mod(this.value * other.value, this.modulus)
    return new UnsignedInt(value, this.modulus)
  }
}

/**
 * (UnsignedInt(n), +, *) form a mathematical ring
 * @param modulus Modulus to determine where the integers loop around
 * @returns the ring of signed integers with n distinct values
 */
export function uint_ring(modulus: number): Ring<UnsignedInt> {
  return new Ring({
    add: (a, b) => a.add(b),
    one: () => UnsignedInt.one(modulus),
    neg: (r) => r.neg(),
    mul: (a, b) => a.mul(b),
    zero: () => UnsignedInt.zero(modulus),
  })
}
