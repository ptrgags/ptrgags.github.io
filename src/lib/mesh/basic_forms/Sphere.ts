import { Grid, griderator, GridIndex } from '../../data_structures/Grid.ts'
import { vec3 } from '../../math/vector/Vec3.ts'
import { vec2, type Vec2 } from '../../primitives/Vec2.ts'
import { Mesh } from '../Mesh.ts'

export class Sphere {
  // (u_samples, v_samples)
  num_samples: Vec2
  constructor(num_samples: Vec2) {
    this.num_samples = num_samples
  }

  to_mesh(): Mesh {
    const mesh = new Mesh()

    const vertices = new Grid<number>(this.num_samples.y, this.num_samples.x)
    vertices.fill(({ i, j }) => {
      const theta = Math.PI * i - 0.5 * Math.PI
      const phi = 2 * Math.PI * j

      const z = Math.cos(theta)
      const s = Math.sin(theta)
      const x = s * Math.cos(phi)
      const y = s * Math.sin(phi)

      return mesh.add_position(vec3(x, y, z))
    })
    const uvs = vertices.map(({ i, j }) => {
      const u = j / (this.num_samples.x - 1)
      const v = i / (this.num_samples.y - 1)

      return mesh.add_uv(vec2(u, v))
    })

    // TODO: Fenceposts2 would be relevant here, we want to iterate over the
    griderator(this.num_samples.y - 1, this.num_samples.x - 1, (i, j) => {
      const a = new GridIndex(i, j)
      const b = new GridIndex(i + 1, j)
      const c = new GridIndex(i + 1, j + 1)
      const d = new GridIndex(i, j + 1)

      mesh.add_quad(
        {
          pos: vertices.get(a),
          uv: uvs.get(a),
        },
        {
          pos: vertices.get(b),
          uv: uvs.get(b),
        },
        {
          pos: vertices.get(c),
          uv: uvs.get(c),
        },
        {
          pos: vertices.get(d),
          uv: uvs.get(d),
        },
      )
    })

    return mesh.compute_face_normals()
  }
}
