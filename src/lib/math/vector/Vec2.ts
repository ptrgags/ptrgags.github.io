import { is_nearly } from '../is_nearly.ts'
import { VectorSpace } from './VectorSpace.ts'

/**
 * For drawing purposes, we often only care that an object has (x, y)
 * coordinates. There will be multiple possible implementations depending on
 * what area of math I'm exploring. My most common implementation will be
 * 2D Projective Geometric Algebra (see `lib/math/pga2d/`), but there will
 * be others.
 */
export interface Vec2 {
  get x(): number
  get y(): number
}

export function is_vec2(v: any): v is Vec2 {
  return v.x !== undefined && v.y !== undefined
}

export function vec2(x: number): Vec2
export function vec2(x: number, y: number): Vec2
export function vec2(x: number, y?: number): Vec2 {
  y = y ?? x
  return { x, y }
}

export const VSVec2 = new VectorSpace<Vec2>({
  equals: (a: Vec2, b: Vec2) => is_nearly(a.x, b.x) && is_nearly(a.y, b.y),
  zero: () => {
    return vec2(0, 0)
  },
  add: (a: Vec2, b: Vec2) => {
    const { x: ax, y: ay } = a
    const { x: bx, y: by } = b
    return vec2(ax + bx, ay + by)
  },
  neg: (v: Vec2) => {
    const { x, y } = v
    return vec2(-x, -y)
  },
  scale: (k: number, v: Vec2) => {
    const { x, y } = v
    return vec2(k * x, k * y)
  },
  efficient_combo(scalars: number[], vecs: Vec2[]): Vec2 {
    let x = 0
    let y = 0
    for (let i = 0; i < scalars.length; i++) {
      const k = scalars[i]
      const { x: vx, y: vy } = vecs[i]
      x += k * vx
      y += k * vy
    }

    return vec2(x, y)
  },
})
