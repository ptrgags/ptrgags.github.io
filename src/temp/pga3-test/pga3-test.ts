import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { ATC_SCREEN } from '../../core/dimensions.ts'
import { CRS32 } from '../../lib/math/vector/CRS32.ts'
import { vec2, type Vec2 } from '../../lib/primitives/Vec2.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { GridDrawing } from '../../lib/primitives/GridDrawing.ts'
import { Axes3 } from '../../lib/primitives/Axes3.ts'
import { Dots } from '../../lib/primitives/Dots.ts'
import { Style } from '../../lib/styling/Style.ts'
import { point3 } from '../../lib/math/pga3d/Point3P.ts'
import { Line3P } from '../../lib/math/pga3d/Line3P.ts'
import { Plane3P } from '../../lib/math/pga3d/Plane3P.ts'
import { Arrow } from '../../lib/primitives/Arrow.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'

function cube(): Drawable {
  const L = 50
  const ISO_CRS = new CRS32(
    vec2(250, 350),
    Direction2P.from_angle((5 * Math.PI) / 6).scale(L),
    Direction2P.from_angle(Math.PI / 6).scale(L),
    Direction2P.DIR_Y.scale(-L),
  )
  const drawing = new GridDrawing(ISO_CRS)
  const ISO_AXES = new Axes3(ISO_CRS, 1)

  const positions: Vec2[] = []

  // First let's do something really simple: Create points directly and
  // render as dots.
  const point_ppp = point3(1, 1, 1)
  const point_ppn = point3(1, 1, -1)
  const point_pnp = point3(1, -1, 1)
  const point_pnn = point3(1, -1, -1)
  const point_npp = point3(-1, 1, 1)
  const point_npn = point3(-1, 1, -1)
  const point_nnp = point3(-1, -1, 1)
  const point_nnn = point3(-1, -1, -1)
  const vertices = [
    point_ppp,
    point_ppn,
    point_pnp,
    point_pnn,
    point_npp,
    point_npn,
    point_nnp,
    point_nnn,
  ]
  //positions.push(...vertices.map((v) => ISO_CRS.position(v)))

  // draw an oriented line clipped to a finite range
  const range = 3
  const plane_x = new Plane3P(1, 0, 0, range)
  const plane_xn = new Plane3P(1, 0, 0, -range)
  const x_axis = Line3P.X_AXIS
  const point_x_start = x_axis.meet(plane_xn)
  const point_x_end = x_axis.meet(plane_x)
  const axis_arrow = new Arrow({ curve: drawing.segment(point_x_start, point_x_end) })
  positions.push(ISO_CRS.position(point_x_start), ISO_CRS.position(point_x_end))

  const dots = new Dots(positions)

  const lines: Drawable[] = [axis_arrow]

  return group(ISO_AXES, style(Style.DEFAULT_FLAT, dots), style(Style.DEFAULT_LINES, ...lines))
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
