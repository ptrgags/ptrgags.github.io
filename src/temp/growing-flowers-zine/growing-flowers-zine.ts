import type { Printable, PrintablePage } from '../../lib/printables/Printable.ts'
import { US_LETTER_INCHES } from '../../lib/printables/dimensions.ts'
import { ImageLibraryPDF } from '../../lib/pdf/ImageLibraryPDF.ts'
import { Zine } from '../../lib/printables/Zine.ts'
import type { Drawable } from '../../lib/primitives/Drawable.ts'
import { Style } from '../../lib/styling/Style.ts'
import { Color } from '../../lib/styling/Color.ts'
import { TradingCard } from '../../lib/printables/TradingCard.ts'
import { group, style } from '../../lib/primitives/shorthand.ts'
import { Direction2P } from '../../lib/math/pga2d/Direction2P.ts'
import { ATC_SCREEN } from '../../core/dimensions.ts'
import { vec2 } from '../../lib/math/vector/Vec2.ts'
import { Text } from '../../lib/primitives/Text.ts'
import { TextStyle } from '../../lib/styling/TextStyle.ts'

const IMAGES = new ImageLibraryPDF({
  stage0: '/assets/local/growing-flowers/stage0.png',
  stage1: '/assets/local/growing-flowers/stage1.png',
  stage2: '/assets/local/growing-flowers/stage2.png',
  stage3: '/assets/local/growing-flowers/stage3.png',
  stage4: '/assets/local/growing-flowers/stage4.png',
  stage5: '/assets/local/growing-flowers/stage5.png',
  stage6: '/assets/local/growing-flowers/stage6.png',
  title: '/assets/local/growing-flowers/title.png',
  monogram: '/assets/local/growing-flowers/monogram.png',
})

const STYLE_OUTLINE = Style.lines(Color.BLACK, 1)

const PPI = 200
const LABEL_PLACEHOLDER_DIMENSIONS = new Direction2P(1, 2.75).scale(PPI)
const LABEL_PLACEHOLDER = ATC_SCREEN.align(LABEL_PLACEHOLDER_DIMENSIONS, 'right', 'top')

function outline_page(drawable: Drawable): Drawable {
  return group(drawable, style(STYLE_OUTLINE, TradingCard.BLANK))
}

function make_pages(image_library: ImageLibraryPDF): PrintablePage[] {
  const art_zine = new Text('An art zine', vec2(250, 450))
  const byline = new Text('by Peter Gagliardi', vec2(250, 500))
  const title = image_library.make_image('title')
  const front = group(
    image_library.make_image('stage0'),
    style(
      {
        style: Style.flat(Color.BLACK),
        text_style: new TextStyle(40, 'center', 'baseline'),
      },
      art_zine,
      byline,
    ),
    title,
  )

  const monogram = image_library.make_image('monogram')

  const zine = new Zine({
    pages: {
      front: outline_page(front),
      page1: outline_page(image_library.make_image('stage1')),
      page2: outline_page(image_library.make_image('stage2')),
      page3: outline_page(image_library.make_image('stage3')),
      page4: outline_page(image_library.make_image('stage4')),
      page5: outline_page(image_library.make_image('stage5')),
      page6: outline_page(image_library.make_image('stage6')),
      back: outline_page(group(style(STYLE_OUTLINE, LABEL_PLACEHOLDER), monogram)),
    },
  })

  return [zine.to_printable_page()]
}

const GROWING_FLOWERS_ZINE: Printable = {
  filename: 'growing-flowers-zine.pdf',
  pixels_per_inch: 200,
  page_size_inches: US_LETTER_INCHES.transpose().dimensions,
  pages: {
    images: IMAGES,
    make_pages,
  },
}

export const PRINTABLES = {
  growing_flowers: GROWING_FLOWERS_ZINE,
}
