import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group } from '../../lib/primitives/shorthand.ts'
import { ATC_SCREEN } from '../../core/dimensions.ts'
import { CRS32 } from '../../lib/math/vector/CRS32.ts'
import { vec2 } from '../../lib/primitives/Vec2.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { GridDrawing } from '../../lib/primitives/GridDrawing.ts'
import { Axes3 } from '../../lib/primitives/Axes3.ts'

function cube(): Drawable {
  const L = 50
  const ISO_CRS = new CRS32(
    vec2(250, 350),
    Direction2P.from_angle((5 * Math.PI) / 6).scale(L),
    Direction2P.from_angle(Math.PI / 6).scale(L),
    Direction2P.DIR_Y.scale(-L),
  )
  const drawing = new GridDrawing(ISO_CRS)
  const ISO_AXES = new Axes3(ISO_CRS, 2)

  return group(ISO_AXES)
}

class TEMPLATE implements SceneP5 {
  primitive: Drawable

  constructor() {
    this.primitive = group()
  }

  update(p: p5): void {}

  draw(lib: DrawP5): void {
    this.primitive.draw(lib)
  }
}

export const SKETCHES = {
  template: make_static_sketch(ATC_SCREEN.dimensions, cube()),
}
