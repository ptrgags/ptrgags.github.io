import type p5 from 'p5'
import { make_static_sketch } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { style } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import { Style } from '../../lib/styling/Style.ts'
import { render_oscilloscope, WaveType } from '../../lib/animation/render_oscilloscope.ts'
import { Wave } from '../../lib/animation/Wave.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import { Point2P } from '../../lib/math/pga2d/Point2P.ts'
import { StyleLayers } from '../../lib/primitives/StyleLayers.ts'
import { Color } from '../../lib/styling/Color.ts'

function thumbnail(): Drawable {
  const half_dims = SWATCH.dimensions.mul_components(new Direction2P(1, 0.5))
  const top_half = Rect.from_dimensions(half_dims)
  const bottom_half = new Rect(new Point2P(0, 0.5 * SWATCH.dimensions.y), half_dims)

  const graph_size = new Direction2P(200, 100)
  const top_bounds = top_half.align(graph_size, 'center', 'center')
  const bottom_bounds = bottom_half.align(graph_size, 'center', 'center')

  const sine_osc = render_oscilloscope({
    wave: Wave.sine(),
    wave_type: WaveType.BIPOLAR,
    bounds: top_bounds,
    sample_count: 100,
  })
  const square_osc = render_oscilloscope({
    wave: Wave.square(),
    wave_type: WaveType.UNIPOLAR,
    bounds: bottom_bounds,
    sample_count: 100,
  })
  return new StyleLayers(
    { axes: Style.lines(Color.WHITE, 1), curve: Style.lines(Color.RED, 2) },
    ['axes', 'curve'],
    sine_osc,
    square_osc,
  )
}

export const SKETCHES = {
  thumbnail: make_static_sketch(SWATCH.dimensions, thumbnail()),
}
