import { AngleOrientation, ArcAngles } from '../primitives/ArcAngles.ts'
import { Circle } from '../primitives/Circle.ts'
import { CircularArc } from '../primitives/CircularArc.ts'
import type { Drawable } from '../primitives/Drawable.ts'
import { LineSegment } from '../primitives/LineSegment.ts'
import { Path } from '../primitives/Path.ts'
import { group } from '../primitives/shorthand.ts'
import { mod } from './mod.ts'
import { Direction2P } from './pga2d/Direction2P.ts'
import { Point2P } from './pga2d/Point2P.ts'
import type { RegularPolygon } from './RegularPolygon.ts'

function edge_to_edge(
  polygon: RegularPolygon,
  i: number,
  j: number,
  t: number,
): LineSegment | CircularArc {
  const a = polygon.vertex(i)
  const b = polygon.vertex(i + 1)
  const c = polygon.vertex(j)
  const d = polygon.vertex(j + 1)

  const start = Point2P.lerp(a, b, t)
  const end = Point2P.lerp(c, d, 1 - t)

  const edge_i = polygon.edge(i)
  const edge_j = polygon.edge(j)
  const intersection = edge_i.meet(edge_j)
  if (intersection instanceof Direction2P) {
    return new LineSegment(start, end)
  } else {
    const radius = start.sub(intersection).mag()
    const circle = new Circle(intersection, radius)
    const start_angle = circle.get_angle(start)
    const end_angle = circle.get_angle(end)
    const orientation =
      mod(j - i, polygon.num_sides) < polygon.num_sides / 2
        ? AngleOrientation.NEGATIVE
        : AngleOrientation.POSITIVE
    const angles = new ArcAngles(start_angle, end_angle, orientation)
    return new CircularArc(circle, angles)
  }
}

function thick_edge_to_edge(
  polygon: RegularPolygon,
  i: number,
  j: number,
  t1: number,
  t2: number,
): Path {
  const v1 = polygon.vertex(i)
  const v2 = polygon.vertex(i + 1)
  const v3 = polygon.vertex(j)
  const v4 = polygon.vertex(j + 1)

  const a = Point2P.lerp(v1, v2, t1)
  const b = Point2P.lerp(v1, v2, t2)
  const c = Point2P.lerp(v3, v4, 1 - t2)
  const d = Point2P.lerp(v3, v4, 1 - t1)

  const ab = new LineSegment(a, b)
  const bc = edge_to_edge(polygon, i, j, t2)
  const cd = new LineSegment(c, d)
  const da = edge_to_edge(polygon, j, i, 1 - t1)

  return new Path({ parts: [ab, bc, cd, da], closed: true })
}

export function regular_polygon_paths(
  polygon: RegularPolygon,
  t_values: [number, number],
  connections: [number, number][],
): Drawable {
  const [t1, t2] = t_values
  const paths = connections.map(([i, j]) => {
    return thick_edge_to_edge(polygon, i, j, t1, t2)
  })

  return group(...paths)
}
