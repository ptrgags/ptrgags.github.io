import type { Style } from '../styling/Style.ts'
import type { Drawable } from './Drawable.ts'
import type { DrawingLibrary } from './DrawingLibrary.ts'

export type NamedStyles = { [layer_id: string]: Style }
export type NamedLayers = { [layer_id: string]: Drawable }

export class StyleLayers implements Drawable {
  readonly styles: NamedStyles
  readonly layers: NamedLayers
  readonly render_order: string[]

  constructor(styles: NamedStyles, layers: NamedLayers, render_order: string[]) {
    this.styles = styles
    this.layers = layers
    this.render_order = render_order

    this.check_layer_ids()
  }

  check_layer_ids() {
    for (const id of this.render_order) {
      const style = this.styles[id]
      if (style === undefined) {
        throw new Error(`style layer ${id}: missing style`)
      }

      const layer = this.layers[id]
      if (layer === undefined) {
        throw new Error(`style layer ${id}: missing drawable`)
      }
    }
  }

  draw(lib: DrawingLibrary): void {
    for (const id of this.render_order) {
      // these were checked in the constructor
      const style = this.styles[id]
      const layer = this.layers[id]

      lib.begin_style(style)
      layer.draw(lib)
      lib.end_style()
    }
  }
}
