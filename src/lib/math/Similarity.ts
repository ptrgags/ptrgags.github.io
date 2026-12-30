import type { DrawingLibrary } from '../primitives/DrawingLibrary.ts'
import type { GraphicsTransformation } from '../primitives/TransformationOp.ts'
import { Complex } from './complex/Complex.ts'
import { Group } from './Group.ts'
import type { TransformAngles2, TransformLengths2, TransformPoints2 } from './Transformable2.ts'
import type { Vec2 } from './vector/Vec2.ts'

export interface SimilarityOptions {
  a?: Vec2
  b?: Vec2
  flip?: boolean
}

/**
 * A similarity represents a transformation with translation
 * Implemented as the function on complex numbers
 * f(z) = a * z + b
 * or
 * f(z) = a * z.conj + b (when flip is true)
 */
export class Similarity
  implements GraphicsTransformation, TransformPoints2, TransformLengths2, TransformAngles2
{
  a: Complex
  b: Complex
  flip: boolean

  constructor(options: SimilarityOptions) {
    this.a = Complex.from_vec2(options.a ?? Complex.ONE)
    this.b = Complex.from_vec2(options.b ?? Complex.ZERO)
    this.flip = options.flip ?? false
  }

  static translation(offset: Vec2): Similarity {
    return new Similarity({ a: Complex.ONE, b: Complex.from_vec2(offset) })
  }

  static rotation(angle: number): Similarity {
    return new Similarity({ a: Complex.from_polar(1, angle) })
  }

  static rot_n(n: number): Similarity {
    return new Similarity({ a: Complex.from_polar(1, (2 * Math.PI) / n) })
  }

  static scale(k: number): Similarity {
    return new Similarity({ a: new Complex(k) })
  }

  static spiral(scale: number, rotation_angle: number): Similarity {
    return new Similarity({ a: Complex.from_polar(scale, rotation_angle) })
  }

  static spiral_n(scale: number, n: number): Similarity {
    return new Similarity({ a: Complex.from_polar(scale, (2 * Math.PI) / n) })
  }

  static reflection(theta: number): Similarity {
    return new Similarity({ flip: true, a: Complex.from_polar(1, theta) })
  }

  compose(other: Similarity): Similarity {
    // this transform is f(z) = az + b
    // the other transform is g(z) = cz + d
    // composition is f . g = a(cz + d) + b = (ac)z + (ad + b)
    // however each flip applies a complex conjugation, see rules below:

    // flip is true when exactly one of the two flip flags is true
    const flip = this.flip !== other.flip

    // The mirror doesn't affect the outer coefficients
    const { a, b } = this

    // An outer mirror flips the inner coefficients. The inner mirror
    // does nothing.
    const c = this.flip ? other.a.conj : other.a
    const d = this.flip ? other.b.conj : other.b

    const result_a = a.mul(c)
    const result_b = a.mul(d).add(b)

    return new Similarity({ a: result_a, b: result_b, flip })
  }

  inv(): Similarity {
    const { a, b, flip } = this

    // w = az + b
    // w - b = az
    // (1/a) w + (-b/a) = z is the inverse
    const c = a.inv
    const d = b.div(a).neg

    // if this transformation includes reflection, then we get the
    // equation
    // (1/a.conj) w + (-b/a).conj instead
    if (flip) {
      return new Similarity({ a: c.conj, b: d.conj, flip })
    } else {
      return new Similarity({ a: c, b: d, flip })
    }
  }

  equals(other: Similarity): boolean {
    return this.a.equals(other.a) && this.b.equals(other.b) && this.flip === other.flip
  }

  transform_point(p: Vec2): Complex {
    const p_complex = Complex.from_vec2(p)
    const z = this.flip ? p_complex.conj : p_complex

    const { a, b } = this
    return a.mul(z).add(b)
  }

  transform_length(l: number): number {
    const scale_factor = this.a.mag

    return scale_factor * l
  }

  transform_angle(angle: number): number {
    const rotation = this.a.arg ?? 0

    if (this.flip) {
      return -angle + rotation
    }

    return angle + rotation
  }

  transform_orientation(orientation: 1 | -1): 1 | -1 {
    if (this.flip) {
      return orientation === -1 ? 1 : -1
    }

    return orientation
  }

  apply_transformation(lib: DrawingLibrary): void {
    const translation = this.b
    const scale = this.a.mag
    const rotation = this.a.arg ?? 0
    lib.begin_xform_similarity(translation, rotation, scale, this.flip)
  }

  static readonly IDENTITY = new Similarity({})
  static readonly FLIP_Y = new Similarity({ flip: true })
}

export const GSimilarity: Group<Similarity> = new Group({
  equals: (a, b) => a.equals(b),
  identity: () => Similarity.IDENTITY,
  mul: (a, b) => a.compose(b),
  inv: (g) => g.inv(),
})
