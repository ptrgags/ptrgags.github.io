import { Grid } from '../data_structures/Grid.ts'
import type { Index2D } from '../math/Index2D.ts'
import type { CRS2 } from '../math/vector/CRS2.ts'
import type { Drawable } from '../primitives/Drawable.ts'
import type { DrawingLibrary } from '../primitives/DrawingLibrary.ts'
import { Rigid } from '../primitives/Rigid.ts'
import { vec2, VSVec2, type Vec2 } from '../math/vector/Vec2.ts'
import { SymmetryNode } from './SymmetryNode.ts'

type TranslationSlot = Index2D

export type WallpaperP1Slot = TranslationSlot

export interface WallpaperOptions<S> {
  crs: CRS2
  range: [Vec2, Vec2]
  children: Drawable | ((slot: S) => Drawable)
}

export class WallpaperP1 implements Drawable {
  primitive: SymmetryNode

  constructor(options: WallpaperOptions<WallpaperP1Slot>) {
    const crs = options.crs
    const [first, last] = options.range
    const count_x = last.x - first.x + 1
    const count_y = last.y - first.y + 1

    const transformations = new Grid<Rigid>(count_y, count_x)
    transformations.fill(({ i, j }) => {
      const coords = VSVec2.add(first, vec2(j, i))
      const d = crs.position(coords)
      return Rigid.translation(d)
    })

    let children: Drawable | Drawable[]
    if (typeof options.children === 'function') {
      children = transformations.map_array(options.children)
    } else {
      children = options.children
    }

    this.primitive = new SymmetryNode(transformations.values, children)
  }

  draw(lib: DrawingLibrary): void {
    this.primitive.draw(lib)
  }
}
