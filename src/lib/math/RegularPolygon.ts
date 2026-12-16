import { Circle } from '../primitives/Circle.ts'
import { Polyline } from '../primitives/Polyline.ts'
import { mod } from './mod.ts'
import { Direction2P } from './pga2d/Direction2P.ts'
import type { Line2P } from './pga2d/Line2P.ts'
import { Point2P } from './pga2d/Point2P.ts'

export class RegularPolygon {
  // How many sides to the polygon. For example, a hexagon is n=6
  num_sides: number
  // Relative to the center, how much you have to turn to go from one
  // vertex to the adjacent vertex (or edge to the adjacent edge)
  rotation_angle: number
  // Distance from center to one of the vertices
  radius: number
  // Length of one of the sides of the polygon
  side_length: number
  // Distance from center to midpoint of each edge
  edge_dist: number

  constructor(num_sides: number, radius: number) {
    this.num_sides = num_sides
    this.rotation_angle = (2 * Math.PI) / num_sides

    this.radius = radius

    const half_angle = 0.5 * this.rotation_angle
    this.side_length = 2 * radius * Math.sin(half_angle)
    this.edge_dist = radius * Math.cos(half_angle)
  }

  static from_side_length(num_sides: number, side_length: number): RegularPolygon {
    const half_angle = Math.PI / num_sides
    const radius = (0.5 * side_length) / Math.sin(half_angle)
    return new RegularPolygon(num_sides, radius)
  }

  static from_edge_dist(num_sides: number, edge_dist: number): RegularPolygon {
    const half_angle = Math.PI / num_sides
    const radius = edge_dist / Math.cos(half_angle)
    return new RegularPolygon(num_sides, radius)
  }

  /**
   * Get the circle tangent to all edges
   * @returns A circle at the origin with radius matching this.edge_length
   */
  make_incircle(): Circle {
    return new Circle(Point2P.ORIGIN, this.edge_dist)
  }

  /**
   * Get the circle that goes through all n vertices
   * @returns A circle at the origin with radius matching this.radius
   */
  make_circumcircle(): Circle {
    return new Circle(Point2P.ORIGIN, this.radius)
  }

  make_polygon(): Polyline {
    const vertices = Direction2P.roots_of_unity(this.num_sides).map((x) => x.scale(this.radius))
    return new Polyline({
      vertices,
      closed: true,
    })
  }

  vertex(index: number): Point2P {
    const angle = this.rotation_angle * mod(index, this.num_sides)
    return Direction2P.from_angle(angle).scale(this.radius).to_point()
  }

  edge(index: number): Line2P {
    const a = this.vertex(index)
    const b = this.vertex(index + 1)
    return a.join(b)
  }
}
