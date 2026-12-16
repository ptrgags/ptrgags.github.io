import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Point2P } from '../../lib/math/pga2d/Point2P.ts'
import { AngleOrientation, ArcAngles } from '../../lib/primitives/ArcAngles.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { CircularArc } from '../../lib/primitives/CircularArc.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import type { DrawingLibrary } from '../../lib/primitives/DrawingLibrary.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { ParametricCurve } from '../../lib/primitives/ParametricCurve.ts'
import { Path } from '../../lib/primitives/Path.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import type { Vec2 } from '../../lib/primitives/Vec2.ts'

// 20 degrees is a common value for this
const DEFAULT_PRESSURE_ANGLE = (20 * Math.PI) / 180

function alpha(radius: number, base_circle_radius: number): number {
  return Math.acos(base_circle_radius / radius)
}

function involute_size(alpha: number): number {
  return Math.tan(alpha) - alpha
}

function involute_pos(
  radius_base: number,
  angle_range: number,
  phase: number,
): (t: number) => Vec2 {
  return (t) => {
    // In the desmos graph the function was:
    // r_b C(theta + d) + theta * r_b * C(theta - pi/2 + d)
    // where theta is the angle in radians and d is the phase

    const theta = angle_range * t
    const a = Direction2P.from_angle(theta + phase).scale(radius_base)
    const b = Direction2P.from_angle(theta + phase - 0.5 * Math.PI).scale(theta * radius_base)

    return a.add(b)
  }
}

function involute_neg(
  radius_base: number,
  // maximum angle used to sample the involute curve (ignoring phase)
  angle_range: number,
  // size of the involute curve since this is already computed by the time we get here. This is
  // smaller than angle_range
  inv_size: number,
  phase: number,
): (t: number) => Vec2 {
  return (t) => {
    // In the desmos graph the function was:
    // r_b C(-theta + d) - theta * r_b * C(-theta - pi/2 + d)
    // where theta is the angle in radians and d is the phase

    const theta = -angle_range * (1 - t)
    const a = Direction2P.from_angle(theta + phase + inv_size).scale(radius_base)
    const b = Direction2P.from_angle(theta + phase + inv_size - 0.5 * Math.PI).scale(
      theta * radius_base,
    )

    return a.add(b)
  }
}

function tooth_thickness(
  radius: number,
  module: number,
  reference_pitch_radius: number,
  base_circle_radius: number,
  pressure_angle: number,
): number {
  const s0 = Math.PI * module * 0.5
  return (
    2 *
    radius *
    ((0.5 * s0) / reference_pitch_radius +
      involute_size(pressure_angle) -
      involute_size(alpha(radius, base_circle_radius)))
  )
}

const INVOLUTE_SAMPLES = 5

interface InvoluteGearOptions {
  module: number
  teeth: number
  pressure_angle?: number
}

// See https://www.desmos.com/calculator/zim3g3v74v
// which further links to https://www.youtube.com/watch?v=_C8hu5aZjCA
// and https://www.youtube.com/watch?v=fpZQPr3BWcU
export class InvoluteGear implements Drawable {
  primitive: Drawable

  constructor(options: InvoluteGearOptions) {
    const module = options.module
    const teeth = options.teeth
    const pressure_angle = options.pressure_angle ?? DEFAULT_PRESSURE_ANGLE
    const clearance_height = 0.25 * module
    const reference_pitch_radius = 0.5 * module * teeth
    const base_circle_radius = reference_pitch_radius * Math.cos(pressure_angle)
    const root_circle_radius = reference_pitch_radius - module - clearance_height
    const tip_circle_radius = reference_pitch_radius + module

    const reference_circle = new Circle(Point2P.ORIGIN, reference_pitch_radius)
    const base_circle = new Circle(Point2P.ORIGIN, base_circle_radius)
    const root_circle = new Circle(Point2P.ORIGIN, root_circle_radius)
    const tip_circle = new Circle(Point2P.ORIGIN, tip_circle_radius)

    const a = alpha(tip_circle_radius, base_circle_radius)
    const thickness = tooth_thickness(
      tip_circle_radius,
      module,
      reference_pitch_radius,
      base_circle_radius,
      pressure_angle,
    )
    const inv_size = involute_size(a)

    const base_start_angle = 0
    const tooth_start_angle = inv_size
    const tooth_end_angle = inv_size + thickness / tip_circle_radius
    const base_end_angle = tooth_end_angle + inv_size
    const pitch_end_angle = (2 * Math.PI) / teeth

    const tip_arc_angles = new ArcAngles(
      tooth_start_angle,
      tooth_end_angle,
      AngleOrientation.POSITIVE,
    )
    const root_arc_angles = new ArcAngles(
      base_end_angle,
      pitch_end_angle,
      AngleOrientation.POSITIVE,
    )

    const parts = []

    const angular_stride = pitch_end_angle
    for (let i = 0; i < teeth; i++) {
      const phase = i * angular_stride

      // This is the maximum angle input to the involute curve. NOTE
      // this is a larger angle than the involute takes up
      const angle_range = inv_size + a

      // addendum
      // - involute
      const inv1 = new ParametricCurve(
        INVOLUTE_SAMPLES,
        involute_pos(base_circle_radius, angle_range, phase),
      )

      // - circular arc along the top
      const tip_arc = new CircularArc(tip_circle, tip_arc_angles.phase_shift(phase))

      // - Same kind of involute curve, but traced backwards
      const inv2 = new ParametricCurve(
        INVOLUTE_SAMPLES,
        involute_neg(base_circle_radius, angle_range, inv_size, phase + tooth_end_angle),
      )

      // radial line from the involute to the root
      const dir1 = Direction2P.from_angle(base_end_angle + phase)
      const line1 = new LineSegment(dir1.scale(base_circle_radius), dir1.scale(root_circle_radius))

      // bottom land
      const root_arc = new CircularArc(root_circle, root_arc_angles.phase_shift(phase))

      // radial line to the start of the next angle
      const dir2 = Direction2P.from_angle(pitch_end_angle + phase)
      const line2 = new LineSegment(dir2.scale(root_circle_radius), dir2.scale(base_circle_radius))

      parts.push(...inv1.to_segments(), tip_arc, ...inv2.to_segments(), line1, root_arc, line2)
    }

    this.primitive = new Path({ parts, closed: true })
  }

  draw(lib: DrawingLibrary): void {
    this.primitive.draw(lib)
  }
}
