import { mod } from '../math/mod.ts'
import type { TransformAngles2 } from '../math/Transformable2.ts'
import { Direction2P } from '../math/pga2d/Direction2P.ts'

export enum AngleOrientation {
  NEGATIVE = -1,
  POSITIVE = 1,
}

export class ArcAngles {
  start_angle: number
  end_angle: number
  orientation: AngleOrientation

  constructor(start_angle: number, end_angle: number, orientation: AngleOrientation) {
    this.start_angle = start_angle
    this.end_angle = end_angle
    this.orientation = orientation
  }

  get subtended_angle(): number {
    const angle_diff = this.orientation * (this.end_angle - this.start_angle)

    return mod(angle_diff, 2.0 * Math.PI)
  }

  unit_tangent(t: number): Direction2P {
    const angle = this.angle(t)
    const outwards = Direction2P.from_angle(angle)
    return this.orientation === AngleOrientation.POSITIVE ? outwards.rot90() : outwards.rot270()
  }

  angle(t: number): number {
    return mod(this.start_angle + t * this.orientation * this.subtended_angle, 2.0 * Math.PI)
  }

  swap(): ArcAngles {
    return new ArcAngles(this.end_angle, this.start_angle, this.orientation)
  }

  reverse_angles(): ArcAngles {
    return new ArcAngles(-this.start_angle, -this.end_angle, -this.orientation)
  }

  reverse_orientation(): ArcAngles {
    return new ArcAngles(this.start_angle, this.end_angle, -this.orientation)
  }

  phase_shift(delta: number): ArcAngles {
    return new ArcAngles(this.start_angle + delta, this.end_angle + delta, this.orientation)
  }

  transform(transformation: TransformAngles2): ArcAngles {
    const start_angle = transformation.transform_angle(this.start_angle)
    const end_angle = transformation.transform_angle(this.end_angle)
    const orientation = transformation.transform_orientation(this.orientation)
    return new ArcAngles(start_angle, end_angle, orientation)
  }

  static readonly SEMICIRCLES: [ArcAngles, ArcAngles] = [
    new ArcAngles(0, Math.PI, AngleOrientation.POSITIVE),
    new ArcAngles(Math.PI, 2.0 * Math.PI, AngleOrientation.POSITIVE),
  ]
}
