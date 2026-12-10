import type { CRS32 } from '../math/vector/CRS32.ts'
import { vec3 } from '../math/vector/Vec3.ts'
import { Color } from '../styling/Color.ts'
import { Style } from '../styling/Style.ts'
import { Arrow } from './Arrow.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'
import { GridDrawing } from './GridDrawing.ts'
import { group, style } from './shorthand.ts'

export class Axes3 implements Drawable {
  primitive: Drawable
  constructor(crs: CRS32, length: number) {
    const drawing = new GridDrawing(crs)

    const origin = vec3(0, 0, 0)

    const x_axis = new Arrow({ curve: drawing.segment(origin, vec3(length, 0, 0)) })
    const y_axis = new Arrow({ curve: drawing.segment(origin, vec3(0, length, 0)) })
    const z_axis = new Arrow({ curve: drawing.segment(origin, vec3(0, 0, length)) })

    this.primitive = group(
      style(Style.lines(Color.RED, 2), x_axis),
      style(Style.lines(Color.GREEN, 2), y_axis),
      style(Style.lines(Color.BLUE, 2), z_axis),
    )
  }

  draw(lib: DrawingLibrary): void {
    this.primitive.draw(lib)
  }
}
