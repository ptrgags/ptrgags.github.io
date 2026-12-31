import type { Vec3 } from './vector/Vec3.ts'

export interface TransformPoints3 {
  transform_point3(p: Vec3): Vec3
}
