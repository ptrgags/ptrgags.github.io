import { mod } from '../../math/mod.ts'
import { Direction2P } from '../../math/pga2d/Direction2P.ts'
import { vec3 } from '../../math/vector/Vec3.ts'
import { vec2 } from '../../math/vector/Vec2.ts'
import { Mesh } from '../Mesh.ts'

export class Cylinder {
  num_samples: number

  constructor(num_samples: number) {
    this.num_samples = num_samples
  }

  to_mesh(): Mesh {
    const mesh = new Mesh()

    const side_directions = Direction2P.roots_of_unity(this.num_samples)

    const top_vertices = side_directions.map((dir) => {
      return mesh.add_position(vec3(dir.x, dir.y, 1))
    })
    const bottom_vertices = side_directions.map((dir) => {
      return mesh.add_position(vec3(dir.x, dir.y, -1))
    })

    const top_normal = mesh.add_normal(vec3(0, 0, 1))
    const bottom_normal = mesh.add_normal(vec3(0, 0, -1))

    // I don't need UVs yet so just set them all to (0, 0)
    const temp_uv = mesh.add_uv(vec2(0, 0))

    // top face is an n-gon
    mesh.add_ngon(
      top_vertices.map((x, i) => {
        return { pos: x, uv: temp_uv }
      }),
    )

    // bottom face is an n-gon,
    mesh.add_ngon(
      bottom_vertices.toReversed().map((x, i) => {
        return { pos: x, uv: temp_uv }
      }),
    )

    const uv_00 = mesh.add_uv(vec2(0, 0))
    const uv_10 = mesh.add_uv(vec2(1, 0))
    const uv_11 = mesh.add_uv(vec2(1, 1))
    const uv_01 = mesh.add_uv(vec2(0, 1))

    for (let i = 0; i < this.num_samples; i++) {
      const top_a = top_vertices[i]
      const top_b = top_vertices[mod(i + 1, this.num_samples)]
      const bottom_a = bottom_vertices[i]
      const bottom_b = bottom_vertices[mod(i + 1, this.num_samples)]

      mesh.add_quad(
        { pos: bottom_a, uv: uv_00 },
        { pos: bottom_b, uv: uv_10 },
        { pos: top_b, uv: uv_11 },
        { pos: top_a, uv: uv_01 },
      )
    }

    return mesh.compute_face_normals()
  }
}
