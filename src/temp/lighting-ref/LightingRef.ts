import { SWATCH } from '../../core/dimensions.js'
import type { InputSystem } from '../../lib/input/InputSystem.js'
import { Cone } from '../../lib/mesh/basic_forms/Cone.js'
import { Cube } from '../../lib/mesh/basic_forms/Cube.js'
import { Cylinder } from '../../lib/mesh/basic_forms/Cylinder.js'
import { Pyramid } from '../../lib/mesh/basic_forms/Pyramid.js'
import { Sphere } from '../../lib/mesh/basic_forms/Sphere.js'
import { vec2 } from '../../lib/primitives/Vec2.js'
import type { CyclicCounter } from '../../lib/webgpu/CyclicCounter.js'
import type { GPUPackedMesh } from '../../lib/webgpu/GPUPackedMesh.js'
import type { LazyShader } from '../../lib/webgpu/LazyShader.js'
import type { ShapeMachineSketch } from '../../lib/webgpu/machines/ShapeMachine.js'
import { make_shape_sketch } from '../../lib/webgpu/sketches.js'
import SHADER from './lighting-ref.wgsl?url'

export class LightingRef implements ShapeMachineSketch {
  shader_url: string = SHADER
  imports?: LazyShader[] | undefined
  meshes: GPUPackedMesh[]
  current_mesh?: CyclicCounter | undefined
  configure_input?: ((input: InputSystem) => void) | undefined
  update?: ((time: number) => void) | undefined

  constructor() {
    const cube = new Cube()
    const cylinder = new Cylinder(50)
    const sphere = new Sphere(vec2(50, 25))
    const pyramid = new Pyramid()
    const cone = new Cone(50)

    const shapes = [cube, cylinder, sphere, pyramid, cone]

    this.meshes = shapes.map((x) => x.to_mesh().to_gpu_mesh().pack())
  }
}

export const WEBGPU_SKETCHES = {
  template: make_shape_sketch(SWATCH.dimensions, new LightingRef()),
}
