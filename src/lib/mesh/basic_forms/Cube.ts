import { vec3 } from '../../math/vector/Vec3.ts'
import { vec2 } from '../../math/vector/Vec2.ts'
import { Mesh } from '../Mesh.ts'

export class Cube {
  to_mesh(): Mesh {
    const mesh = new Mesh()

    const a = mesh.add_position(vec3(1, 1, 1))
    const b = mesh.add_position(vec3(-1, 1, 1))
    const c = mesh.add_position(vec3(-1, -1, 1))
    const d = mesh.add_position(vec3(1, -1, 1))

    const e = mesh.add_position(vec3(1, 1, -1))
    const f = mesh.add_position(vec3(-1, 1, -1))
    const g = mesh.add_position(vec3(-1, -1, -1))
    const h = mesh.add_position(vec3(1, -1, -1))

    const pos_x = mesh.add_normal(vec3(1, 0, 0))
    const pos_y = mesh.add_normal(vec3(0, 1, 0))
    const pos_z = mesh.add_normal(vec3(0, 0, 1))
    const neg_x = mesh.add_normal(vec3(-1, 0, 0))
    const neg_y = mesh.add_normal(vec3(0, -1, 0))
    const neg_z = mesh.add_normal(vec3(0, 0, -1))

    const uv_00 = mesh.add_uv(vec2(0, 0))
    const uv_10 = mesh.add_uv(vec2(1, 0))
    const uv_11 = mesh.add_uv(vec2(1, 1))
    const uv_01 = mesh.add_uv(vec2(0, 1))

    mesh.add_quad(
      { pos: a, normal: pos_z, uv: uv_00 },
      { pos: b, normal: pos_z, uv: uv_10 },
      { pos: c, normal: pos_z, uv: uv_11 },
      { pos: d, normal: pos_z, uv: uv_01 },
    )
    mesh.add_quad(
      { pos: e, normal: neg_z, uv: uv_00 },
      { pos: h, normal: neg_z, uv: uv_10 },
      { pos: g, normal: neg_z, uv: uv_11 },
      { pos: f, normal: neg_z, uv: uv_01 },
    )
    mesh.add_quad(
      { pos: e, normal: pos_y, uv: uv_00 },
      { pos: f, normal: pos_y, uv: uv_10 },
      { pos: b, normal: pos_y, uv: uv_11 },
      { pos: a, normal: pos_y, uv: uv_01 },
    )
    mesh.add_quad(
      { pos: f, normal: neg_x, uv: uv_00 },
      { pos: g, normal: neg_x, uv: uv_10 },
      { pos: c, normal: neg_x, uv: uv_11 },
      { pos: b, normal: neg_x, uv: uv_01 },
    )
    mesh.add_quad(
      { pos: g, normal: neg_y, uv: uv_00 },
      { pos: h, normal: neg_y, uv: uv_10 },
      { pos: d, normal: neg_y, uv: uv_11 },
      { pos: c, normal: neg_y, uv: uv_01 },
    )
    mesh.add_quad(
      { pos: e, normal: pos_x, uv: uv_00 },
      { pos: a, normal: pos_x, uv: uv_10 },
      { pos: d, normal: pos_x, uv: uv_11 },
      { pos: h, normal: pos_x, uv: uv_01 },
    )

    return mesh
  }
}
