import type { Style } from '../styling/Style.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'

export type NamedStyles = { [layer_id: string]: Style }
export type NamedLayers = { [layer_id: string]: Drawable }

export class StyleLayers implements Drawable {
  readonly styles: NamedStyles
  readonly children: NamedLayers[]
  readonly render_order: string[]

  constructor(styles: NamedStyles, render_order: string[], ...children: NamedLayers[]) {
    this.styles = styles
    this.children = children
    this.render_order = render_order

    this.check_layer_ids()
  }

  check_layer_ids() {
    for (const id of this.render_order) {
      // Check that there's a style for this layer
      const style = this.styles[id]
      if (style === undefined) {
        throw new Error(`style layer ${id}: missing style`)
      }

      // Make sure each child has a corresponding drawable
      for (const [i, child] of this.children.entries()) {
        const layer = child[id]
        if (layer === undefined) {
          throw new Error(`child ${i}, style layer ${id}: missing drawable`)
        }
      }
    }
  }

  draw(lib: DrawingLibrary): void {
    for (const layer_id of this.render_order) {
      // these were checked in the constructor
      const style = this.styles[layer_id]
      const layers = this.children.map((child) => child[layer_id])

      lib.begin_style(style)
      layers.forEach((x) => x.draw(lib))
      lib.end_style()
    }
  }
}
