import type p5 from 'p5'
import type { DrawP5 } from '../../lib/p5-helpers/DrawP5.ts'
import { make_sketch, make_static_sketch, type SceneP5 } from '../../lib/p5-helpers/sketches.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { group, style, xform } from '../../lib/primitives/shorthand.ts'
import { SWATCH } from '../../core/dimensions.ts'
import {
  bone,
  candy_corn,
  chocolate_bar,
  ghost,
  peppermint,
  witch_hat,
} from '../../lib/motifs/halloween.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Color } from '../../lib/styling/Color.ts'
import { RepeatCyclic } from '../../lib/symmetry/RepeatCyclic.ts'
import { Complex } from '../../lib/math/complex/Complex.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { TravelingWave } from '../../lib/animation/TravellingWave.ts'
import { Rect } from '../../lib/primitives/Rect.ts'
import { range } from '../../lib/math/iteration/range.ts'
import { Point2P } from '../../lib/math/pga2d/Point2P.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { BONE_STYLE, skull, skull_jaw, tailbone, vertebra } from '../../lib/motifs/skull.ts'

const UNIT_CIRCLE = new Circle(SWATCH.center, 64)

function bone_stamp(): Drawable {
  return xform(
    Rigid.translation(SWATCH.center),
    style(
      Style.flat(Color.WHITE),
      new RepeatCyclic({ children: bone(20, new Circle(new Complex(48, 0), 64)), order: 5 }),
    ),
  )
}

function skull_stamp(): Drawable {
  const SKULL_CIRCLE = new Circle(new Complex(128, 64), 64)

  return group(
    style(Style.flat(Color.CYAN), SKULL_CIRCLE),
    skull(SKULL_CIRCLE),
    xform(Rigid.translation(new Direction2P(128, 128)), skull_jaw(SKULL_CIRCLE)),
    xform(
      Rigid.translation(new Direction2P(128, 128 + 32 + 8)),
      style(BONE_STYLE, vertebra(SKULL_CIRCLE)),
    ),
    xform(
      Rigid.translation(new Direction2P(128, 128 + 80 + 4)),
      style(BONE_STYLE, tailbone(SKULL_CIRCLE)),
    ),
  )
}

class SpineWaveProto implements SceneP5 {
  wave: TravelingWave
  vertebrae: Rect[]
  primitive: Drawable

  constructor(num_vertebrae: number) {
    this.wave = TravelingWave.sine({
      // center of screen - half width
      bias: 128 - 32,
      amp: 32,
      freq: 0.5,
    })

    // TODO: 5 should be passed in to the constructor to control spine length
    this.vertebrae = range(num_vertebrae)
      .map((i) => {
        return Rect.from_center(new Point2P(128, 10 + i * 32), new Direction2P(64, 16))
      })
      .toArray()

    this.primitive = style(Style.flat(Color.RED), ...this.vertebrae)
  }

  update(p: p5): void {
    const t = p.frameCount / 60

    const n = this.vertebrae.length
    this.vertebrae.forEach((rect, i) => {
      const u = i / (n - 1)
      const x = this.wave.bipolar(u, t)
      const y = rect.position.y
      rect.position = new Point2P(x, y)
    })
  }

  draw(lib: DrawP5): void {
    this.primitive.draw(lib)
  }
}

export const SKETCHES = {
  ghost: make_static_sketch(SWATCH.dimensions, ghost(UNIT_CIRCLE)),
  candy_corn: make_static_sketch(SWATCH.dimensions, candy_corn(UNIT_CIRCLE)),
  bone: make_static_sketch(SWATCH.dimensions, bone_stamp()),
  skull: make_static_sketch(SWATCH.dimensions, skull_stamp()),
  witch_hat: make_static_sketch(SWATCH.dimensions, witch_hat(UNIT_CIRCLE)),
  peppermint: make_static_sketch(SWATCH.dimensions, peppermint(new Circle(SWATCH.center, 64))),
  chocolate: make_static_sketch(SWATCH.dimensions, chocolate_bar(new Circle(SWATCH.center, 64))),

  spine: make_sketch(SWATCH.dimensions, new SpineWaveProto(7)),
}
