import { mod } from './mod.ts'

function assert_moduli_match(mod_a: number, mod_b: number, label: string) {
  if (mod_a !== mod_b) {
    throw new Error(`${label}: moduli must match!`)
  }
}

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
