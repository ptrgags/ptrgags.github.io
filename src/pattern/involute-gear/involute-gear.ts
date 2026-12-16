import type p5 from 'p5'
import { make_static_sketch } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { style, xform } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { Style } from '../../lib/styling/Style.ts'
import { InvoluteGear } from './InvoluteGear.ts'

function thumbnail(): Drawable {
  return style(
    Style.DEFAULT_LINES,
    xform(
      Rigid.translation(SWATCH.center),
      new InvoluteGear({
        module: 8,
        teeth: 20,
      }),
    ),
  )
}

export const SKETCHES = {
  thumbnail: make_static_sketch(SWATCH.dimensions, thumbnail()),
}
