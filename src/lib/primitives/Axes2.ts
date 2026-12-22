import { Point2P } from '../math/pga2d/Point2P.ts'
import type { CRS2 } from '../math/vector/CRS2.ts'
import { Color } from '../styling/Color.ts'
import { Style } from '../styling/Style.ts'
import { Arrow } from './Arrow.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import { GridDrawing } from './GridDrawing.ts'
import { group, style } from './shorthand.ts'
import { vec2 } from '../math/vector/Vec2.ts'

export class Axes2 implements Drawable {
  primitive: Drawable
  constructor(crs: CRS2) {
    const drawing = new GridDrawing(crs)

    const x_axis = new Arrow({ curve: drawing.segment(Point2P.ORIGIN, vec2(1, 0)) })
    const y_axis = new Arrow({ curve: drawing.segment(Point2P.ORIGIN, vec2(0, 1)) })

    this.primitive = group(
      style(Style.lines(Color.RED, 2), x_axis),
      style(Style.lines(Color.GREEN, 2), y_axis),
    )
  }

  draw(lib: DrawingLibrary): void {
    this.primitive.draw(lib)
  }
}
