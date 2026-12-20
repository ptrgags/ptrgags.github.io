import type { Vec2 } from '../primitives/Vec2.ts'

/**
 * Like atan2, but returns values in [0, 2pi] with the branch cut along the
 * +x axis
 * @param v Vector
 * @returns The angle in radians with the branch cut at 0 radians
 */
export function get_angle(v: Vec2): number {
  return Math.atan2(-v.y, -v.x) + Math.PI
}
