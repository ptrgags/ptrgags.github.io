import type { MultipleStyles } from '../primitives/shorthand.ts'
import { Color } from './Color.ts'
import type { Oklch } from './Oklch.ts'
import { Style } from './Style.ts'
import { TextStyle, type HorizontalTextAlign, type VerticalTextAlign } from './TextStyle.ts'

export interface LabelStyleOptions {
  // Font size in _pixels_
  size: number

  // this is a fill color
  color: Color | Oklch | string
  h_align: HorizontalTextAlign
  v_align: VerticalTextAlign
}

/**
 * Combination of text style and regular style - handy for making labels
 * quickly
 */
export class LabelStyle implements MultipleStyles {
  style: Style
  text_style: TextStyle

  constructor(options?: Partial<LabelStyleOptions>) {
    options = options ?? {}
    const color = options.color ?? Color.WHITE
    const size = options.size ?? 24
    const h_align = options.h_align ?? 'center'
    const v_align = options.v_align ?? 'center'

    this.style = Style.flat(color)
    this.text_style = new TextStyle(size, h_align, v_align)
  }

  static readonly DEFAULT_SCREEN = new LabelStyle()
  static readonly DEFAULT_PRINT = new LabelStyle({ color: Color.BLACK })
}
