import type { Vec2 } from '../primitives/Vec2.ts'

export interface Transformation2 {
  transform_point(p: Vec2): Vec2
}

export interface TransformLength2 {
  transform_length(l: number): number
}

export interface TransformAngle2 {
  transform_angle(angle: number): number
  transform_orientation(orientation: 1 | -1): 1 | -1
}

export interface Transformable2<T extends Transformation2> {
  transform(transformation: T): this
}
