import type { Vec2 } from '../../primitives/Vec2.ts'
import { Direction2P, VS2P } from '../pga2d/Direction2P.ts'
import { Point2P } from '../pga2d/Point2P.ts'
import type { CRS } from './CRS.ts'

export class CRS2 implements CRS<Vec2, Vec2> {
  origin: Point2P
  basis_x: Direction2P
  basis_y: Direction2P
  constructor(origin: Vec2, basis_x: Vec2, basis_y: Vec2) {
    this.origin = Point2P.from_vec2(origin)
    this.basis_x = Direction2P.from_vec2(basis_x)
    this.basis_y = Direction2P.from_vec2(basis_y)
  }

  /**
   * Compute a tangent frame with
   * origin = origin
   * x = unit_tangent
   * y = unit_normal = rot4(unit_tangent)
   *
   * NOTE: the y direction is always rotated in the positive direction from
   * the x-axis. On the screen, this will be CLOCKWISE
   * @param origin Origin of the basis
   * @param unit_tangent Tangent direction
   * @returns CRS with both tangent and normal
   */
  static tangent_frame(origin: Vec2, unit_tangent: Vec2): CRS2 {
    const tangent_dir = Direction2P.from_vec2(unit_tangent)
    const normal_dir = tangent_dir.rot90()
    return new CRS2(origin, tangent_dir, normal_dir)
  }

  position(coords: Vec2): Point2P {
    return this.origin.add(this.offset(coords))
  }

  offset(coords: Vec2): Direction2P {
    const { x, y } = coords
    return VS2P.combo([x, y], [this.basis_x, this.basis_y])
  }
}
