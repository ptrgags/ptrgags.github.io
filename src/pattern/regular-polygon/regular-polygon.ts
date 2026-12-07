import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style, xform } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import { RegularPolygon } from '../../lib/math/RegularPolygon.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { Style } from '../../lib/styling/Style.ts'
import { regular_polygon_paths } from '../../lib/math/RegularPolygonPaths.ts'
import { Color } from '../../lib/styling/Color.ts'

function bestagon(): Drawable {
  const hex1 = new RegularPolygon(6, 64).make_polygon()
  const hex2 = new RegularPolygon(6, 32).make_polygon()

  return xform(
    Rigid.translation(SWATCH.center),
    style(Style.DEFAULT_LINES, hex1, xform(Rigid.rot_n(12), hex2)),
  )
}

function paths(): Drawable {
  const hex = new RegularPolygon(6, 64)

  const connections: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [2, 4],
    [0, 5],
  ]

  return xform(
    Rigid.translation(SWATCH.center),
    style(Style.DEFAULT_FLAT, regular_polygon_paths(hex, [0.25, 0.75], connections)),
    style(Style.flat(Color.BLUE), regular_polygon_paths(hex, [0.6, 0.7], connections)),
    style(Style.DEFAULT_LINES, hex.make_polygon()),
  )
}

export const SKETCHES = {
  template: make_static_sketch(SWATCH.dimensions, bestagon()),
  paths: make_static_sketch(SWATCH.dimensions, paths()),
}
