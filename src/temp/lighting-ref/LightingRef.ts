import { ATC_SCREEN, SWATCH } from '../../core/dimensions.js'
import { AnalogConst } from '../../lib/input/const_signal.js'
import type { InputSystem } from '../../lib/input/InputSystem.js'
import { ObserverSignal } from '../../lib/input/Signal.js'
import { vec3 } from '../../lib/math/vector/Vec3.js'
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
import { SHADER_LIBRARY } from '../../lib/webgpu/ShaderLibrary.js'
import { make_shape_sketch } from '../../lib/webgpu/sketches.js'
import SHADER from './lighting-ref.wgsl?url'

const LIGHT_DIRECTION_COUNT = 12

export class LightingRef implements ShapeMachineSketch {
  shader_url: string = SHADER
  imports = [
    SHADER_LIBRARY.constants,
    SHADER_LIBRARY.camera,
    SHADER_LIBRARY.ortho,
    SHADER_LIBRARY.xforms,
  ]
  meshes: GPUPackedMesh[]
  current_mesh?: CyclicCounter | undefined

  light_direction_index: number

  constructor() {
    const cube = new Cube()
    const cylinder = new Cylinder(50) // incomplete
    const sphere = new Sphere(vec2(50, 25)) // incomplete
    const pyramid = new Pyramid() // incomplete
    const cone = new Cone(75)

    const shapes = [cube] //[cube, cylinder, sphere, pyramid, cone]

    this.meshes = shapes.map((x) => x.to_mesh().to_gpu_mesh().pack())

    this.light_direction_index = 0
  }

  configure_input(input: InputSystem) {
    const light_direction = 1
    input.configure_uniforms({
      analog: [new ObserverSignal(() => this.light_direction_index)],
    })
  }

  update(time: number) {
    this.light_direction_index = Math.floor(time) % LIGHT_DIRECTION_COUNT
  }
}

export const WEBGPU_SKETCHES = {
  template: make_shape_sketch(ATC_SCREEN.dimensions, new LightingRef()),
}
