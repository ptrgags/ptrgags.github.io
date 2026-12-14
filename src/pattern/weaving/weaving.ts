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

function make_weaving_sketch(
  canvas_size: Dimensionlike,
  scene_func: (p: p5, images: ImageLibraryP5) => Drawable,
) {
  return (p: p5) => {
    const lib = new DrawP5(p, IMAGES)
    p.setup = async () => {
      await IMAGES.preload(p)

      const { width, height } = canvas_size
      p.createCanvas(width, height)
      p.pixelDensity(1)
      p.noSmooth()

      const scene = scene_func(p, IMAGES)

      p.noLoop()
      p.background(0)
      scene.draw(lib)
    }
  }
}

export const SKETCHES = {
  plain: make_weaving_sketch(SWATCH.dimensions, plain_weave),
  twill22: make_weaving_sketch(SWATCH.dimensions, twill22_weave),
  satin: make_weaving_sketch(SWATCH.dimensions, satin_weave),
}
