import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import { Arrow, ArrowParts } from '../../lib/primitives/Arrow.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Color } from '../../lib/styling/Color.ts'
import { vec2 } from '../../lib/primitives/Vec2.ts'

function arrow_thumbnail(): Drawable {
  const line_arrow = new Arrow({
    curve: new LineSegment(vec2(64, 64), vec2(192, 64)),
    tip: ArrowParts.ARROW_BOTH,
    tail: ArrowParts.ARROW_BOTH,
  })

  // bezier arrow
  // circular arc arrow

  return style(Style.lines(Color.RED, 2), line_arrow)
}

export const SKETCHES = {
  thumbnail: make_static_sketch(SWATCH.dimensions, arrow_thumbnail()),
}
