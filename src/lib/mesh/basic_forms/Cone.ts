import { mod } from '../../math/mod.ts'
import { Direction2P } from '../../math/pga2d/Direction2P.ts'
import { vec3 } from '../../math/vector/Vec3.ts'
import { vec2 } from '../../math/vector/Vec2.ts'
import { Mesh } from '../Mesh.ts'

/**
 * Cone with base in the plane parallel to the xy-plane at -1
 * and apex at (0, 0, 1)
 */
export class Cone {
  num_samples: number
  constructor(num_samples: number) {
    this.num_samples = num_samples
  }

  to_mesh(): Mesh {
    const mesh = new Mesh()
    const apex = mesh.add_position(vec3(0, 0, 1))
    const base_vertices = Direction2P.roots_of_unity(this.num_samples).map((dir) => {
      return mesh.add_position(vec3(dir.x, dir.y, -1))
    })
    const base_center = mesh.add_position(vec3(0, 0, -1))

    // TODO: I haven't yet figured out how I want the UV map to look, but not
    // necessary for right now.
    const uv_a = mesh.add_uv(vec2(0, 0))
    const uv_b = mesh.add_uv(vec2(1, 0))
    const uv_c = mesh.add_uv(vec2(0, 1))

    for (let i = 0; i < this.num_samples; i++) {
      const a = base_vertices[i]
      const b = base_vertices[mod(i + 1, this.num_samples)]
      mesh.add_triangle({ pos: a, uv: uv_a }, { pos: b, uv: uv_b }, { pos: apex, uv: uv_c })
    }

    // Also add a triangle fan for the base
    for (let i = 0; i < this.num_samples; i++) {
      const a = base_vertices[i]
      const b = base_vertices[mod(i + 1, this.num_samples)]
      mesh.add_triangle({ pos: b, uv: uv_a }, { pos: a, uv: uv_b }, { pos: base_center, uv: uv_c })
    }

    return mesh.compute_face_normals()
  }
}
