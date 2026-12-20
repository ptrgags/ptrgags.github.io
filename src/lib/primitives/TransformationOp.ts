import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'

/**
 * A transformation that can be turned into a matrix transform for 2D graphics
 * libraries (p5, SVG, PDF, etc.) This is for use for rendering. This is not
 * to be confused for Transformable2, which is for computing transformed
 * shapes on the CPU.
 * @see Transformable2
 */
export interface GraphicsTransformation {
  /**
   * Apply a transformation. This should ultimately call one of the
   * lib.begin_xform_XXX functions
   * @param lib Drawing library
   */
  apply_transformation(lib: DrawingLibrary): void
}

export class TransformationOp implements Drawable {
  transformation: GraphicsTransformation
  child: Drawable

  constructor(transformation: GraphicsTransformation, child: Drawable) {
    this.transformation = transformation
    this.child = child
  }

  draw(lib: DrawingLibrary): void {
    this.transformation.apply_transformation(lib)
    this.child.draw(lib)
    lib.end_xform()
  }
}
