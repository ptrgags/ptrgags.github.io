<script setup lang="ts">
import { type Ref, ref, onMounted } from 'vue'
import { Direction2P } from '../../lib/math/pga2d/Direction2P'
import { group, style, xform } from '../../lib/primitives/shorthand'
import { Style } from '../../lib/styling/Style'
import { Color } from '../../lib/styling/Color'
import { Rect } from '../../lib/primitives/Rect'
import { Point2P } from '../../lib/math/pga2d/Point2P'
import SketchP5 from '../../components/SketchP5.vue'
import { make_static_sketch } from '../../lib/p5-helpers/sketches'
import { ATC_SCREEN } from '../../core/dimensions'
import { Path } from '../../lib/primitives/Path.ts'
import { BezierCurve } from '../../lib/primitives/BezierCurve.ts'
import { Zine } from '../../lib/printables/Zine.ts'
import PDFViewer from '../../components/PDFViewer.vue'
import { PDFDoc } from '../../lib/pdf/PDFDoc.ts'
import { Circle } from '../../lib/primitives/Circle.ts'
import { Text } from '../../lib/primitives/Text.ts'
import { LineSegment } from '../../lib/primitives/LineSegment.ts'
import { TradingCard } from '../../lib/printables/TradingCard.ts'
import { TextStyle } from '../../lib/styling/TextStyle.ts'
import { ATC3x3 } from '../../lib/printables/ATC3x3.ts'
import { ImageLibraryPDF } from '../../lib/pdf/ImageLibraryPDF.ts'
import { Similarity } from '../../lib/math/Similarity.ts'
import { Rigid } from '../../lib/primitives/Rigid.ts'
import { vec2 } from '../../lib/math/vector/Vec2.ts'
import { Polyline } from '../../lib/primitives/Polyline.ts'

const pdf_file: Ref<File | undefined> = ref(undefined)

const TEST_SCENE = group(
  Zine.BLANK,
  style(Style.lines(Color.RED, 2), new Rect(new Point2P(10, 10), new Direction2P(100, 200))),
  style(
    Style.flat(Color.BLUE),
    new Path({
      parts: [
        new BezierCurve(
          new Point2P(0, 0),
          new Point2P(128, 64),
          new Point2P(128, 192),
          new Point2P(0, 256),
        ),
      ],
      closed: true,
    }),
  ),
)

const TEST_CIRCLE = group(
  Zine.BLANK,
  style(
    new Style({ stroke: Color.RED, width: 4, fill: Color.YELLOW }),
    new Circle(ATC_SCREEN.center, 100),
  ),
)

const TEST_TEXT = group(
  Zine.BLANK,
  style(
    Style.lines(Color.CYAN, 2),
    new LineSegment(new Point2P(250, 0), new Point2P(250, 700)),
    new LineSegment(new Point2P(0, 350), new Point2P(500, 350)),
  ),
  style(
    { text_style: new TextStyle(48, 'center', 'center'), style: Style.flat(Color.BLUE) },
    new Text('ABCDE', new Direction2P(250, 350)),
  ),
)

const TRADING_CARD_TEST = new TradingCard({
  body: style(Style.flat(Color.CYAN), new Circle(new Point2P(100, 100), 100)),
  swatch: style(
    Style.flat(Color.RED),
    new Circle(new Point2P(200, 200), 0.5 * TradingCard.BOUNDS_SWATCH.dimensions.x),
  ),
  caption: 'Trading Card Test',
})

const DEFAULT_ZINE = new Zine({
  pages: {
    page1: TEST_SCENE,
    page2: TEST_CIRCLE,
    page3: TEST_TEXT,
    page4: TradingCard.BLANK_WITH_CAPTION_BOX,
    page5: TEST_TEXT,
    page6: TRADING_CARD_TEST,
  },
})

const POLYGON = new Polyline({
  vertices: [vec2(25, 0), vec2(50, 50), vec2(-50, 50), vec2(-25, 0), vec2(-50, -50), vec2(50, -50)],
  closed: true,
})
const SPIRAL = Similarity.spiral(1.5, Math.PI / 4)
const SPIRAL2 = SPIRAL.compose(SPIRAL)
const SPIRAL3 = SPIRAL2.compose(SPIRAL)

const SIMILARITY_TEST = group(
  TradingCard.BLANK,
  xform(
    Rigid.translation(ATC_SCREEN.center),
    style(
      Style.lines(Color.RED, 4),
      POLYGON,
      xform(SPIRAL, POLYGON),
      xform(SPIRAL2, POLYGON),
      xform(SPIRAL3, POLYGON),
    ),
  ),
)

const sketch = make_static_sketch(ATC_SCREEN.dimensions, TRADING_CARD_TEST)

const IMAGES = new ImageLibraryPDF({
  dungeon: '/assets/kenney/tiny-dungeon-2x.png',
})

const PDF = new PDFDoc({
  page_size_inches: new Direction2P(10, 7),
  pixels_per_inch: 200,
  image_library: IMAGES,
})

const PDF2 = new PDFDoc({
  page_size_inches: new Direction2P(8.5, 11),
  pixels_per_inch: 200,
})

onMounted(async () => {
  await PDF.init()
  PDF.add_page(DEFAULT_ZINE)

  const img = IMAGES.make_image('dungeon')
  PDF.add_page(
    new Zine({
      pages: {
        page5: img,
        page6: SIMILARITY_TEST,
      },
    }),
  )

  await PDF2.init()
  PDF2.add_centered_page(ATC3x3.BLANK, ATC3x3.DIMENSIONS)

  pdf_file.value = await PDF.finish('test-multipage.pdf')
})
</script>

<template>
  <div class="vertical">
    <SketchP5 :sketch="sketch"></SketchP5>
    <br />
    <PDFViewer v-if="pdf_file" :width="700" :height="500" :file="pdf_file"></PDFViewer>
  </div>
</template>
