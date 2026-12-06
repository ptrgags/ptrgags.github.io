import { vec3 } from '../../math/vector/Vec3.ts'
import { Mesh } from '../Mesh.ts'

export class Pyramid {
  to_mesh(): Mesh {
    const mesh = new Mesh()

    const apex = mesh.add_position(vec3(0, 0, 1))

    const a = mesh.add_position(vec3(1, -1, -1))
    const b = mesh.add_position(vec3(-1, 1, -1))
    const c = mesh.add_position(vec3(-1, 1, -1))
    const d = mesh.add_position(vec3(1, -1, -1))

    mesh.add_triangle({ pos: a }, { pos: b }, { pos: apex })
    mesh.add_triangle({ pos: b }, { pos: c }, { pos: apex })
    mesh.add_triangle({ pos: c }, { pos: d }, { pos: apex })
    mesh.add_triangle({ pos: d }, { pos: a }, { pos: apex })

    mesh.add_quad({ pos: a }, { pos: d }, { pos: c }, { pos: b })

    return mesh.compute_face_normals()
  }
}
