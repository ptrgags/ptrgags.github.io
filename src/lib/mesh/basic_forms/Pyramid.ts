import { vec3 } from '../../math/vector/Vec3.ts'
import { vec2 } from '../../math/vector/Vec2.ts'
import { Mesh } from '../Mesh.ts'

export class Pyramid {
  to_mesh(): Mesh {
    const mesh = new Mesh()

    const apex = mesh.add_position(vec3(0, 0, 1))

    const a = mesh.add_position(vec3(1, 1, -1))
    const b = mesh.add_position(vec3(-1, 1, -1))
    const c = mesh.add_position(vec3(-1, -1, -1))
    const d = mesh.add_position(vec3(1, -1, -1))

    const temp_uv = mesh.add_uv(vec2(0, 0))

    mesh.add_triangle({ pos: a, uv: temp_uv }, { pos: b, uv: temp_uv }, { pos: apex, uv: temp_uv })
    mesh.add_triangle({ pos: b, uv: temp_uv }, { pos: c, uv: temp_uv }, { pos: apex, uv: temp_uv })
    mesh.add_triangle({ pos: c, uv: temp_uv }, { pos: d, uv: temp_uv }, { pos: apex, uv: temp_uv })
    mesh.add_triangle({ pos: d, uv: temp_uv }, { pos: a, uv: temp_uv }, { pos: apex, uv: temp_uv })

    mesh.add_quad(
      { pos: a, uv: temp_uv },
      { pos: d, uv: temp_uv },
      { pos: c, uv: temp_uv },
      { pos: b, uv: temp_uv },
    )

    return mesh.compute_face_normals()
  }
}
