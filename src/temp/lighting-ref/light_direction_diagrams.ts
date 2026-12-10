import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Point2P } from '../../lib/math/pga2d/Point2P.ts'
import { CRS12 } from '../../lib/math/vector/CRS12.ts'
import { CRS32 } from '../../lib/math/vector/CRS32.ts'
import { vec3, type Vec3 } from '../../lib/math/vector/Vec3.ts'
import { Arrow } from '../../lib/primitives/Arrow.ts'
import { Axes3 } from '../../lib/primitives/Axes3.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { GridDrawing } from '../../lib/primitives/GridDrawing.ts'
import { Group } from '../../lib/primitives/Group.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { vec2 } from '../../lib/primitives/Vec2.ts'
import { Color } from '../../lib/styling/Color.ts'
import { Style } from '../../lib/styling/Style.ts'
import { FriezeP1 } from '../../lib/symmetry/frieze_groups.ts'

// these drawings fit in a 200x200 rectangle, like the screenshots, but
// drawn by different means

const ISO_CRS = new CRS32(
  vec2(100, 100),
  Direction2P.from_angle((5 * Math.PI) / 6).scale(50),
  Direction2P.from_angle(Math.PI / 6).scale(50),
  Direction2P.DIR_Y.scale(-50),
)

const ORIGIN = vec3(0, 0, 0)

const DRAWING = new GridDrawing(ISO_CRS)

export const ISO_AXES = new Axes3(ISO_CRS, 2)

const STYLE_LINES = Style.lines(Color.BLACK, 4)

const CUBE_SKETCH: LineSegment[] = [
  // front three edges
  DRAWING.segment(vec3(1, 1, 1), vec3(1, 0, 1)),
  DRAWING.segment(vec3(1, 1, 1), vec3(0, 1, 1)),
  DRAWING.segment(vec3(1, 1, 1), vec3(1, 1, 0)),
  // back six edges
  DRAWING.segment(vec3(0, 0, 1), vec3(1, 0, 1)),
  DRAWING.segment(vec3(1, 0, 0), vec3(1, 0, 1)),
  DRAWING.segment(vec3(0, 0, 1), vec3(0, 1, 1)),
  DRAWING.segment(vec3(0, 1, 0), vec3(0, 1, 1)),
  DRAWING.segment(vec3(1, 0, 0), vec3(1, 1, 0)),
  DRAWING.segment(vec3(0, 1, 0), vec3(1, 1, 0)),
]

const STYLE_LIGHT = Style.lines(new Color(255, 127, 0), 2)

function arrow(a: Vec3, b: Vec3): Arrow {
  const segment = DRAWING.segment(a, b)
  return new Arrow({ curve: segment })
}

const TOP_FACE = group(
  arrow(vec3(0.5, 0.5, 2), vec3(0.5, 0.5, 1)),
  arrow(vec3(0.75, 0.5, 2), vec3(0.75, 0.5, 1)),
  arrow(vec3(0.25, 0.5, 2), vec3(0.25, 0.5, 1)),
)

const LEFT_FACE = group(
  arrow(vec3(2, 0.5, 0.5), vec3(1, 0.5, 0.5)),
  arrow(vec3(2, 0.25, 0.5), vec3(1, 0.25, 0.5)),
  arrow(vec3(2, 0.75, 0.5), vec3(1, 0.75, 0.5)),
)

const TOP_FRONT_EDGE = group(
  arrow(vec3(2, 0.5, 2), vec3(1, 0.5, 1)),
  arrow(vec3(2, 0.25, 2), vec3(1, 0.25, 1)),
  arrow(vec3(2, 0.75, 2), vec3(1, 0.75, 1)),
)

const LEFT_EDGE = group(
  arrow(vec3(1.5, -0.5, 0.25), vec3(1, 0, 0.25)),
  arrow(vec3(1.5, -0.5, 0.5), vec3(1, 0, 0.5)),
  arrow(vec3(1.5, -0.5, 0.75), vec3(1, 0, 0.75)),
)

const RADIUS = 4
const INTO_SCREEN = group(
  new Circle(Point2P.ORIGIN, RADIUS + 2),
  new LineSegment(vec2(-RADIUS, -RADIUS), vec2(RADIUS, RADIUS)),
  new LineSegment(vec2(RADIUS, -RADIUS), vec2(-RADIUS, RADIUS)),
)
const FRONT_CORNER = new FriezeP1({
  crs: new CRS12(vec2(100, 100), vec2(16, 0)),
  x_range: [-1, 1],
  children: INTO_SCREEN,
})

const LEFT_CORNER = group(
  arrow(vec3(1.5, -0.5, 1.5), vec3(1, 0, 1)),
  arrow(vec3(1.5, -0.5, 1), vec3(1, 0, 0.5)),
  arrow(vec3(1.5, -0.5, 2), vec3(0.5, 0.5, 1.0)),
)

export const BASE_DIAGRAM: Drawable = style(
  STYLE_LINES,
  //Rect.from_dimensions(new Direction2P(200, 200)),
  ...CUBE_SKETCH,
)

const LIGHT_ARROWS: { [direction: string]: Drawable } = {
  'top-face': TOP_FACE,
  'left-face': LEFT_FACE,
  'top-front-edge': TOP_FRONT_EDGE,
  'left-edge': LEFT_EDGE,
  'front-corner': FRONT_CORNER,
  'left-corner': LEFT_CORNER,
}

export function light_diagram(direction: string): Drawable {
  return group(BASE_DIAGRAM, style(STYLE_LIGHT, LIGHT_ARROWS[direction]))
}
