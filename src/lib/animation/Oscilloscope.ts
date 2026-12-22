import { Fenceposts } from '../math/Fenceposts.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import type { Drawable } from '../primitives/Drawable.ts'
import { LineSegment } from '../primitives/LineSegment.ts'
import { Polyline } from '../primitives/Polyline.ts'
import type { Rect } from '../primitives/Rect.ts'
import { group } from '../primitives/shorthand.ts'
import type { LayeredDrawable } from '../primitives/StyleLayers.ts'
import { vec2, type Vec2 } from '../math/vector/Vec2.ts'
import type { Wave } from './Wave.ts'

export enum WaveType {
  UNIPOLAR,
  BIPOLAR,
}

export interface OscilloscopeOptions {
  bounds: Rect
  wave: Wave
  wave_type: WaveType
  sample_count: number
}

function render_bipolar_wave(wave: Wave, sample_count: number, bounds: Rect): Polyline {
  const fenceposts = Fenceposts.from_posts_length(sample_count, 1.0)

  const vertices: Vec2[] = []
  for (const { u } of fenceposts.iter_posts()) {
    const v = wave.unipolar(u)
    const offset = new Direction2P(u, 1 - v).mul_components(bounds.dimensions)
    vertices.push(bounds.position.add(offset))
  }

  return new Polyline({ vertices, closed: false })
}

function render_unipolar_wave(wave: Wave, sample_count: number, bounds: Rect): Polyline {
  const fenceposts = Fenceposts.from_posts_length(sample_count, 1.0)
  const { width, height } = bounds.dimensions
  const bipolar_bounds = new Direction2P(width, height * 0.5)

  const vertices: Vec2[] = []
  for (const { u } of fenceposts.iter_posts()) {
    const v = wave.bipolar(u)
    const offset = new Direction2P(u, 1 - v).mul_components(bipolar_bounds)
    vertices.push(bounds.position.add(offset))
  }
  return new Polyline({ vertices, closed: false })
}

function bipolar_axes(bounds: Rect): Drawable {
  const { x, y } = bounds.position
  const { width, height } = bounds.dimensions
  const x_right = x + width
  const y_bottom = y + height
  const y_mid = y + 0.5 * height

  return group(
    new LineSegment(vec2(x, y), vec2(x, y_bottom)),
    new LineSegment(vec2(x, y_mid), vec2(x_right, y_mid)),
  )
}

function unipolar_axes(bounds: Rect): Drawable {
  const { x, y } = bounds.position
  const { width, height } = bounds.dimensions
  const x_right = x + width
  const y_bottom = y + height

  return group(
    new LineSegment(vec2(x, y), vec2(x, y_bottom)),
    new LineSegment(vec2(x, y_bottom), vec2(x_right, y_bottom)),
  )
}

/**
 * Draw a single cycle of a Wave
 * @see Wave
 */
export class Oscilloscope implements LayeredDrawable {
  axes: Drawable
  curve: Drawable

  constructor(options: OscilloscopeOptions) {
    const wave = options.wave
    const sample_count = options.sample_count
    const bounds = options.bounds

    this.curve =
      options.wave_type === WaveType.UNIPOLAR
        ? render_unipolar_wave(wave, sample_count, bounds)
        : render_bipolar_wave(wave, sample_count, bounds)
    this.axes =
      options.wave_type === WaveType.UNIPOLAR ? unipolar_axes(bounds) : bipolar_axes(bounds)
  }

  get layers(): Drawable[] {
    return [this.axes, this.curve]
  }
}
