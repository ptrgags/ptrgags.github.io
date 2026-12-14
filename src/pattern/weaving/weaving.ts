import type p5 from 'p5'
import { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, xform } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import { ImageLibraryP5 } from '../../lib/p5-helpers/ImageLibraryP5.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { vec2 } from '../../lib/primitives/Vec2.ts'
import type { Dimensionlike } from '../../lib/primitives/Dimensionlike.ts'
import { LazyP5 } from '../../lib/p5-helpers/LazyP5.ts'
import { GridIndex } from '../../lib/data_structures/Grid.ts'
import { WallpaperP1 } from '../../lib/symmetry/wallpaper_groups.ts'
import { CRS2 } from '../../lib/math/vector/CRS2.ts'
import { mod } from '../../lib/math/mod.ts'

const IMAGES = new ImageLibraryP5({
  yarns: '/assets/tilesets/yarns4.png',
})

enum YarnDirection {
  HORIZONTAL,
  VERTICAL,
}

function weave_tile(
  horizontal_color: number,
  vertical_color: number,
  direction: YarnDirection,
): number {
  const row = horizontal_color
  const col = direction * 4 + vertical_color
  return row * 8 + col
}

const TILE_SIZE = new Direction2P(16, 16)

const WEAVE_TILESET = new LazyP5((p: p5) => {
  const tileset = IMAGES.make_tilemap(
    p,
    'yarns',
    TILE_SIZE,
    TILE_SIZE.mul_components(new Direction2P(8, 4)),
  )
  const patch_horizontal = [
    [0, 0, 0, 0],
    [2, 2, 2, 2],
    [4, 4, 4, 4],
    [6, 6, 6, 6],
  ]
  const patch_vertical = [
    [1, 3, 5, 7],
    [1, 3, 5, 7],
    [1, 3, 5, 7],
    [1, 3, 5, 7],
  ]

  // under strands
  tileset.blit_patch(new GridIndex(0, 0), patch_vertical)
  tileset.blit_patch(new GridIndex(0, 4), patch_horizontal)
  // over strands
  tileset.blit_patch(new GridIndex(0, 0), patch_horizontal)
  tileset.blit_patch(new GridIndex(0, 4), patch_vertical)

  return tileset
})

interface WeaveType {
  // in the first row, how many yarns long is the first horizontal segment
  horizontal_count: number
  // in the first row, how many vertical yarns cross the first horizontal segment
  vertical_count: number
  // how many yarns to shift the pattern to the right in each subsequent row
  shift: number
}

const PLAIN: WeaveType = {
  horizontal_count: 1,
  vertical_count: 1,
  shift: 1,
}

const TWILL_22: WeaveType = {
  horizontal_count: 2,
  vertical_count: 2,
  shift: 1,
}

const SATIN: WeaveType = {
  horizontal_count: 4,
  vertical_count: 1,
  shift: 2,
}

const HORIZONTAL_COLOR = 2
const VERTICAL_COLOR = 0

function rotate_right<T>(array: T[], places: number): T[] {
  const start_index = mod(places, array.length)
  if (start_index === 0) {
    return array
  }

  // lengths in the final result
  const right_length = array.length - start_index
  const left_length = array.length - right_length

  const right_section = array.slice(0, right_length)
  const left_section = array.slice(start_index, start_index + left_length)

  return [...left_section, ...right_section]
}

function make_weave(p: p5, images: ImageLibraryP5, weave_type: WeaveType): Drawable {
  const tileset = WEAVE_TILESET.get_value(p)

  // The unit of repeat will be a square of crossings given by the weave
  // settings. For some choices of shift this could potentially be smaller,
  // if it divides the width of the square, but a square will always work
  const repeat_size = weave_type.horizontal_count + weave_type.vertical_count

  const a = weave_tile(HORIZONTAL_COLOR, VERTICAL_COLOR, YarnDirection.HORIZONTAL)
  const b = weave_tile(HORIZONTAL_COLOR, VERTICAL_COLOR, YarnDirection.VERTICAL)

  // the first row has n horizontal tiles and m vertical tiles in that order
  // i.e. [n, n, ..., n, m, m, ..., m]
  const first_row = []
  for (let i = 0; i < weave_type.horizontal_count; i++) {
    first_row.push(a)
  }
  for (let i = 0; i < weave_type.vertical_count; i++) {
    first_row.push(b)
  }

  // Shift each subsequent row
  const rows = [first_row]
  for (let i = 0; i < repeat_size - 1; i++) {
    const next_row = rotate_right(rows[i], weave_type.shift)
    rows.push(next_row)
  }

  const tilemap = images.make_tilemap(
    p,
    tileset.map.image_id,
    TILE_SIZE,
    TILE_SIZE.scale(repeat_size),
  )
  tilemap.blit_all(rows)

  const repeats = Math.ceil(SWATCH.dimensions.width / (repeat_size * TILE_SIZE.x))

  const repeat = new WallpaperP1({
    crs: new CRS2(vec2(0, 0), vec2(2 * TILE_SIZE.x, 0), vec2(0, 2 * TILE_SIZE.y)),
    range: [vec2(0, 0), vec2(repeats - 1, repeats - 1)],
    children: tilemap,
  })

  return repeat
}

function plain_weave(p: p5, images: ImageLibraryP5): Drawable {
  const tileset = WEAVE_TILESET.get_value(p)

  const REPEAT_SIZE = 2
  const plain_weave = images.make_tilemap(
    p,
    tileset.map.image_id,
    TILE_SIZE,
    TILE_SIZE.scale(REPEAT_SIZE),
  )

  const a = weave_tile(0, 1, YarnDirection.HORIZONTAL)
  const b = weave_tile(0, 1, YarnDirection.VERTICAL)
  plain_weave.blit_all([
    [a, b],
    [b, a],
  ])

  const repeats = SWATCH.dimensions.width / (REPEAT_SIZE * TILE_SIZE.x)

  const repeat = new WallpaperP1({
    crs: new CRS2(vec2(0, 0), vec2(2 * TILE_SIZE.x, 0), vec2(0, 2 * TILE_SIZE.y)),
    range: [vec2(0, 0), vec2(repeats - 1, repeats - 1)],
    children: plain_weave,
  })

  return repeat
}

function twill22_weave(p: p5, images: ImageLibraryP5): Drawable {
  const tileset = WEAVE_TILESET.get_value(p)
  const REPEAT_SIZE = 4
  const twill22 = images.make_tilemap(
    p,
    tileset.map.image_id,
    TILE_SIZE,
    TILE_SIZE.scale(REPEAT_SIZE),
  )
  const c = weave_tile(2, 3, YarnDirection.HORIZONTAL)
  const d = weave_tile(2, 3, YarnDirection.VERTICAL)
  twill22.blit_all([
    [c, c, d, d],
    [d, c, c, d],
    [d, d, c, c],
    [c, d, d, c],
  ])

  const repeats = SWATCH.dimensions.width / (REPEAT_SIZE * TILE_SIZE.x)
  const repeat = new WallpaperP1({
    crs: new CRS2(
      vec2(0, 0),
      vec2(REPEAT_SIZE * TILE_SIZE.x, 0),
      vec2(0, REPEAT_SIZE * TILE_SIZE.y),
    ),
    range: [vec2(0, 0), vec2(repeats - 1, repeats - 1)],
    children: twill22,
  })

  return repeat
}

function satin_weave(p: p5, images: ImageLibraryP5): Drawable {
  const tileset = WEAVE_TILESET.get_value(p)

  const REPEAT_SIZE = 5
  const satin = images.make_tilemap(p, tileset.map.image_id, TILE_SIZE, TILE_SIZE.scale(5))
  const e = weave_tile(1, 3, YarnDirection.VERTICAL)
  const f = weave_tile(1, 3, YarnDirection.HORIZONTAL)
  satin.blit_all([
    [f, f, f, f, e],
    [f, e, f, f, f],
    [f, f, f, e, f],
    [e, f, f, f, f],
    [f, f, e, f, f],
  ])

  const repeats = Math.ceil(SWATCH.dimensions.width / (REPEAT_SIZE * TILE_SIZE.x))
  const repeat = new WallpaperP1({
    crs: new CRS2(
      vec2(0, 0),
      vec2(REPEAT_SIZE * TILE_SIZE.x, 0),
      vec2(0, REPEAT_SIZE * TILE_SIZE.y),
    ),
    range: [vec2(0, 0), vec2(repeats - 1, repeats - 1)],
    children: satin,
  })

  return repeat
}

function make_weaving_sketch(canvas_size: Dimensionlike, weave_type: WeaveType) {
  return (p: p5) => {
    const lib = new DrawP5(p, IMAGES)
    p.setup = async () => {
      await IMAGES.preload(p)

      const { width, height } = canvas_size
      p.createCanvas(width, height)
      p.pixelDensity(1)
      p.noSmooth()

      const scene = make_weave(p, IMAGES, weave_type)

      p.noLoop()
      p.background(0)
      scene.draw(lib)
    }
  }
}

export const SKETCHES = {
  plain: make_weaving_sketch(SWATCH.dimensions, PLAIN),
  twill22: make_weaving_sketch(SWATCH.dimensions, TWILL_22),
  satin: make_weaving_sketch(SWATCH.dimensions, SATIN),
}
