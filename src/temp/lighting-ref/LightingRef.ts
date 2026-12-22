import { ATC_SCREEN } from '../../core/dimensions.js'
import { AnalogConst } from '../../lib/input/const_signal.js'
import { CounterSignal } from '../../lib/input/CounterSignal.js'
import { GamepadButtons } from '../../lib/input/GamepadInput.js'
import type { InputSystem } from '../../lib/input/InputSystem.js'
import { DigitalPriority } from '../../lib/input/priority_signals.js'
import { type AnalogSignal } from '../../lib/input/Signal.js'
import { TwoButtonAxis } from '../../lib/input/TwoButtonAxis.js'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.js'
import { CRS2 } from '../../lib/math/vector/CRS2.js'
import { Cone } from '../../lib/mesh/basic_forms/Cone.js'
import { Cube } from '../../lib/mesh/basic_forms/Cube.js'
import { Cylinder } from '../../lib/mesh/basic_forms/Cylinder.js'
import { Pyramid } from '../../lib/mesh/basic_forms/Pyramid.js'
import { Sphere } from '../../lib/mesh/basic_forms/Sphere.js'
import { ImageLibraryPDF } from '../../lib/pdf/ImageLibraryPDF.js'
import type { Drawable } from '../../lib/primitives/Drawable.js'
import { Group } from '../../lib/primitives/Group.js'
import type { ImageManifest } from '../../lib/primitives/ImageManifest.js'
import { Rigid } from '../../lib/primitives/Rigid.js'
import { group, style, xform } from '../../lib/primitives/shorthand.js'
import { Text } from '../../lib/primitives/Text.js'
import { vec2 } from '../../lib/math/vector/Vec2.js'
import { US_LETTER_INCHES } from '../../lib/printables/dimensions.js'
import type { Printable, PrintablePage } from '../../lib/printables/Printable.js'
import { TradingCard } from '../../lib/printables/TradingCard.js'
import { Zine } from '../../lib/printables/Zine.js'
import { Color } from '../../lib/styling/Color.js'
import { Style } from '../../lib/styling/Style.js'
import { TextStyle } from '../../lib/styling/TextStyle.js'
import { WallpaperP1 } from '../../lib/symmetry/wallpaper_groups.js'
import { CyclicCounter } from '../../lib/webgpu/CyclicCounter.js'
import type { GPUPackedMesh } from '../../lib/webgpu/GPUPackedMesh.js'
import type { ShapeMachineSketch } from '../../lib/webgpu/machines/ShapeMachine.js'
import { SHADER_LIBRARY } from '../../lib/webgpu/ShaderLibrary.js'
import { make_shape_sketch } from '../../lib/webgpu/sketches.js'
import { light_diagram } from './light_direction_diagrams.js'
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
    //this.light_index = new AnalogConst(8)

    this.light_index = new CounterSignal(
      TwoButtonAxis.make_increment_signal(prev_light, next_light),
      8,
    )

    input.configure_uniforms({
      analog: [this.light_index],
    })
  }

  update(time: number) {
    this.light_index.update(time)

    this.cycle_mesh.update(time)
    const places = this.cycle_mesh.value
    this.current_mesh.cycle(places)
  }
}

const DIRECTION_NAMES = [
  'front-corner',
  'left-corner',
  'left-edge',
  'left-face',
  'top-face',
  'top-front-edge',
]
const SHAPE_NAMES = ['sphere', 'cube', 'cylinder', 'pyramid', 'cone']

const MANIFEST: ImageManifest = {
  monogram: '/assets/local/lighting-ref/monogram.png',
}

DIRECTION_NAMES.forEach((direction) => {
  SHAPE_NAMES.forEach((shape) => {
    const id = `${direction}-${shape}`
    MANIFEST[id] = `/assets/local/lighting-ref/${id}.png`
  })
})

const IMAGES = new ImageLibraryPDF(MANIFEST)

const PAGE_CRS = new CRS2(vec2(50, 50), vec2(200, 0), vec2(0, 200))

const STYLE_OUTLINE = Style.lines(Color.BLACK, 2)

const PPI = 200
const LABEL_PLACEHOLDER_DIMENSIONS = new Direction2P(1, 2.75).scale(PPI)
const LABEL_PLACEHOLDER = ATC_SCREEN.align(LABEL_PLACEHOLDER_DIMENSIONS, 'right', 'top')

function make_title_page(subtitle: string, diagrams: [Drawable, Drawable]): Drawable {
  const title = new Text('Lighting Reference:', vec2(250, 64))
  const sub = new Text(subtitle, vec2(250, 112))

  const byline = new Text('by Peter Gagliardi', vec2(250, 500))

  const STYLE_TEXT = Style.flat(Color.BLACK)
  const TEXT_STYLE_BIG = new TextStyle(48, 'center', 'baseline')
  const TEXT_STYLE_MEDIUM = new TextStyle(40, 'center', 'baseline')

  const T_LEFT = Rigid.translation(vec2(50, 200))
  const T_RIGHT = Rigid.translation(vec2(250, 200))
  const [diagram_left, diagram_right] = diagrams

  return group(
    style(
      STYLE_OUTLINE,
      TradingCard.BLANK,
      xform(T_LEFT, diagram_left),
      xform(T_RIGHT, diagram_right),
    ),
    style(
      {
        text_style: TEXT_STYLE_BIG,
        style: STYLE_TEXT,
      },
      title,
    ),
    style(
      {
        text_style: TEXT_STYLE_MEDIUM,
        style: STYLE_TEXT,
      },
      sub,
      byline,
    ),
  )
}

function make_light_direction_page(): Drawable {
  const wallpaper = new WallpaperP1({
    crs: PAGE_CRS,
    range: [vec2(0, 0), vec2(1, 2)],
    children: (slot) => {
      if (slot.i === 0 && slot.j == 0) {
        return light_diagram('top-face')
      }

      if (slot.i === 0 && slot.j == 1) {
        return light_diagram('left-face')
      }

      if (slot.i === 1 && slot.j == 0) {
        return light_diagram('top-front-edge')
      }

      if (slot.i === 1 && slot.j == 1) {
        return light_diagram('left-edge')
      }

      if (slot.i === 2 && slot.j == 0) {
        return light_diagram('front-corner')
      }

      if (slot.i === 2 && slot.j == 1) {
        return light_diagram('left-corner')
      }

      return Group.EMPTY
    },
  })

  return group(wallpaper, style(STYLE_OUTLINE, TradingCard.BLANK))
}

function make_shape_page(image_library: ImageLibraryPDF, shape: string): Drawable {
  const wallpaper = new WallpaperP1({
    crs: PAGE_CRS,
    range: [vec2(0, 0), vec2(1, 2)],
    children: (slot) => {
      if (slot.i === 0 && slot.j == 0) {
        return image_library.make_image(`top-face-${shape}`)
      }

      if (slot.i === 0 && slot.j == 1) {
        return image_library.make_image(`left-face-${shape}`)
      }

      if (slot.i === 1 && slot.j == 0) {
        return image_library.make_image(`top-front-edge-${shape}`)
      }

      if (slot.i === 1 && slot.j == 1) {
        return image_library.make_image(`left-edge-${shape}`)
      }

      if (slot.i === 2 && slot.j == 0) {
        return image_library.make_image(`front-corner-${shape}`)
      }

      if (slot.i === 2 && slot.j == 1) {
        return image_library.make_image(`left-corner-${shape}`)
      }

      return Group.EMPTY
    },
  })

  return group(wallpaper, style(STYLE_OUTLINE, TradingCard.BLANK))
}

const PRINT_AREA = ATC_SCREEN.dimensions.mul_components(new Direction2P(4, 2))

function by_shape_pages(image_library: ImageLibraryPDF): PrintablePage[] {
  const diagrams: [Drawable, Drawable] = [
    image_library.make_image('left-corner-sphere'),
    image_library.make_image('left-corner-cylinder'),
  ]

  const monogram = image_library.make_image('monogram')

  const zine = new Zine({
    pages: {
      front: make_title_page('By Shape', diagrams),
      page1: make_light_direction_page(),
      page2: make_shape_page(image_library, 'sphere'),
      page3: make_shape_page(image_library, 'cube'),
      page4: make_shape_page(image_library, 'cylinder'),
      page5: make_shape_page(image_library, 'pyramid'),
      page6: make_shape_page(image_library, 'cone'),
      back: group(monogram, style(STYLE_OUTLINE, TradingCard.BLANK, LABEL_PLACEHOLDER)),
    },
  })

  return [
    {
      scene: zine,
      dimensions: PRINT_AREA,
    },
  ]
}

function by_shape(): Printable {
  return {
    filename: 'lighting-ref-by-shape.pdf',
    pixels_per_inch: PPI,
    page_size_inches: US_LETTER_INCHES.transpose().dimensions,
    pages: { images: IMAGES, make_pages: by_shape_pages },
  }
}

function make_light_dir_page(image_library: ImageLibraryPDF, direction: string): Drawable {
  const wallpaper = new WallpaperP1({
    crs: PAGE_CRS,
    range: [vec2(0, 0), vec2(1, 2)],
    children: (slot) => {
      if (slot.i === 0 && slot.j == 0) {
        return light_diagram(direction)
      }

      if (slot.i === 0 && slot.j == 1) {
        return image_library.make_image(`${direction}-sphere`)
      }

      if (slot.i === 1 && slot.j == 0) {
        return image_library.make_image(`${direction}-cube`)
      }

      if (slot.i === 1 && slot.j == 1) {
        return image_library.make_image(`${direction}-cylinder`)
      }

      if (slot.i === 2 && slot.j == 0) {
        return image_library.make_image(`${direction}-pyramid`)
      }

      if (slot.i === 2 && slot.j == 1) {
        return image_library.make_image(`${direction}-cone`)
      }

      return Group.EMPTY
    },
  })

  return group(wallpaper, TradingCard.BLANK)
}

function by_light_dir_pages(image_library: ImageLibraryPDF): PrintablePage[] {
  const monogram = image_library.make_image('monogram')

  const zine = new Zine({
    pages: {
      front: make_title_page('By Light Direction', [
        light_diagram('top-face'),
        light_diagram('left-corner'),
      ]),
      page1: make_light_dir_page(image_library, 'top-face'),
      page2: make_light_dir_page(image_library, 'left-face'),
      page3: make_light_dir_page(image_library, 'top-front-edge'),
      page4: make_light_dir_page(image_library, 'left-edge'),
      page5: make_light_dir_page(image_library, 'front-corner'),
      page6: make_light_dir_page(image_library, 'left-corner'),
      back: group(monogram, style(STYLE_OUTLINE, TradingCard.BLANK, LABEL_PLACEHOLDER)),
    },
  })
  return [
    {
      scene: zine,
      dimensions: PRINT_AREA,
    },
  ]
}

function by_light_direction(): Printable {
  return {
    filename: 'lighting-ref-by-light-dir.pdf',
    pixels_per_inch: PPI,
    page_size_inches: US_LETTER_INCHES.transpose().dimensions,
    pages: {
      images: IMAGES,
      make_pages: by_light_dir_pages,
    },
  }
}

// Since I'm going to be fitting several screenshots on a page, make a small square
const DIMENSIONS = new Direction2P(200, 200)

export const WEBGPU_SKETCHES = {
  template: make_shape_sketch(DIMENSIONS, new LightingRef()),
}

export const PRINTABLES = {
  by_shape: by_shape(),
  by_light_dir: by_light_direction(),
}
