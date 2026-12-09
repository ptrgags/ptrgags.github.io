import { ATC_SCREEN, SWATCH } from '../../core/dimensions.js'
import { AnalogConst } from '../../lib/input/const_signal.js'
import { CounterSignal } from '../../lib/input/CounterSignal.js'
import { GamepadButtons } from '../../lib/input/GamepadInput.js'
import type { InputSystem } from '../../lib/input/InputSystem.js'
import { DigitalPriority } from '../../lib/input/priority_signals.js'
import { ObserverSignal, type AnalogSignal } from '../../lib/input/Signal.js'
import { TwoButtonAxis } from '../../lib/input/TwoButtonAxis.js'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.js'
import { vec3 } from '../../lib/math/vector/Vec3.js'
import { Cone } from '../../lib/mesh/basic_forms/Cone.js'
import { Cube } from '../../lib/mesh/basic_forms/Cube.js'
import { Cylinder } from '../../lib/mesh/basic_forms/Cylinder.js'
import { Pyramid } from '../../lib/mesh/basic_forms/Pyramid.js'
import { Sphere } from '../../lib/mesh/basic_forms/Sphere.js'
import { vec2 } from '../../lib/primitives/Vec2.js'
import type { Color } from '../../lib/styling/Color.js'
import type { Oklch } from '../../lib/styling/Oklch.js'
import { CyclicCounter } from '../../lib/webgpu/CyclicCounter.js'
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
  current_mesh: CyclicCounter

  light_index: AnalogSignal = new AnalogConst(0)
  cycle_mesh: AnalogSignal = new AnalogConst(0)
  clear_color = '#ffffff'

  constructor() {
    const cube = new Cube()
    const cylinder = new Cylinder(75)
    const sphere = new Sphere(vec2(400, 200))
    const pyramid = new Pyramid()
    const cone = new Cone(75)

    const shapes = [cone, cube, sphere, cylinder, pyramid]

    this.meshes = shapes.map((x) => x.to_mesh().to_gpu_mesh().pack())
    this.current_mesh = new CyclicCounter(0, shapes.length)
  }

  configure_input(input: InputSystem) {
    const left_button = input.gamepad.digital_button(GamepadButtons.Left)
    const right_button = input.gamepad.digital_button(GamepadButtons.Right)

    const left_key = input.keyboard.digital_key('ArrowLeft')
    const right_key = input.keyboard.digital_key('ArrowRight')

    const VB_DIMENSIONS = vec2(0.3, 1.0)
    const left_vb = input.pointer.virtual_button(vec2(0, 0), VB_DIMENSIONS)
    const right_vb = input.pointer.virtual_button(vec2(1.0 - VB_DIMENSIONS.x, 0), VB_DIMENSIONS)

    const decrement_key = new DigitalPriority([left_button, left_key, left_vb])
    const increment_key = new DigitalPriority([right_button, right_key, right_vb])

    this.cycle_mesh = TwoButtonAxis.make_increment_signal(decrement_key, increment_key)

    const up_button = input.gamepad.digital_button(GamepadButtons.Up)
    const down_button = input.gamepad.digital_button(GamepadButtons.Down)

    const up_key = input.keyboard.digital_key('ArrowUp')
    const down_key = input.keyboard.digital_key('ArrowDown')

    const SMALL_VB_DIMENSIONS = vec2(0.3, 0.25)
    const up_vb = input.pointer.virtual_button(vec2(0.3, 0), SMALL_VB_DIMENSIONS)
    const down_vb = input.pointer.virtual_button(
      vec2(1.0 - SMALL_VB_DIMENSIONS.x, 0),
      SMALL_VB_DIMENSIONS,
    )
    const next_light = new DigitalPriority([up_button, up_key, up_vb])
    const prev_light = new DigitalPriority([down_button, down_key, down_vb])

    // six selected views:
    // top face (0)
    // front face (1)
    // top front edge (3)
    // left edge (5)
    // front corner (7)
    // left corner (8)
    this.light_index = new AnalogConst(8)

    /*new CounterSignal(
      TwoButtonAxis.make_increment_signal(prev_light, next_light),
      8,
    )*/

    input.configure_uniforms({
      analog: [this.light_index],
    })
  }

  update(time: number) {
    //this.light_index.update(time)

    this.cycle_mesh.update(time)
    const places = this.cycle_mesh.value
    this.current_mesh.cycle(places)
  }
}

// Since I'm going to be fitting several screenshots on a page, make a small square
const DIMENSIONS = new Direction2P(200, 200)

export const WEBGPU_SKETCHES = {
  template: make_shape_sketch(DIMENSIONS, new LightingRef()),
}
