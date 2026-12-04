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
import { BezierCurve } from '../../lib/primitives/BezierCurve.ts'
import { CircularArc } from '../../lib/primitives/CircularArc.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { AngleOrientation, ArcAngles } from '../../lib/primitives/ArcAngles.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'
import { Path } from '../../lib/primitives/Path.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'

function arrow_thumbnail(): Drawable {
  const line_arrow = new Arrow({
    curve: new LineSegment(vec2(64, 64), vec2(192, 64)),
  })

  const bezier_arrow = new Arrow({
    curve: new BezierCurve(vec2(64, 128), vec2(192, 128), vec2(64, 192), vec2(192, 192)),
    tip: ArrowParts.ARROW_POSITIVE,
    tail: ArrowParts.ARROW_NEGATIVE,
  })

  const arc_arrow = new Arrow({
    curve: new CircularArc(
      new Circle(vec2(128, 128), 64),
      new ArcAngles(0, Math.PI / 4, AngleOrientation.POSITIVE),
    ),
    tip: ArrowParts.ARROW_POSITIVE,
    tail: ArrowParts.BOUNDARY_BOTH,
  })

  const polyline_arrow = new Arrow({
    curve: new Polyline({
      vertices: [vec2(32, 32), vec2(32, 224), vec2(224, 224), vec2(224, 32)],
      closed: false,
    }),
  })

  const path_arrow = new Arrow({
    curve: new Path({
      parts: [
        new LineSegment(vec2(64, 32), vec2(192, 32)),
        new CircularArc(
          new Circle(vec2(192, 32 + 8), 8),
          new ArcAngles(-Math.PI / 2, Math.PI / 2, AngleOrientation.POSITIVE),
        ),
        new BezierCurve(vec2(192, 32 + 16), vec2(128, 32 + 16), vec2(128, 0), vec2(64, 16)),
      ],
      closed: false,
    }),
    tail: ArrowParts.BOUNDARY_BOTH,
    radii: new Direction2P(2, 4),
  })

  return style(
    Style.lines(Color.RED, 2),
    line_arrow,
    bezier_arrow,
    arc_arrow,
    polyline_arrow,
    path_arrow,
  )
}

export const SKETCHES = {
  thumbnail: make_static_sketch(SWATCH.dimensions, arrow_thumbnail()),
}
