import { PDFDocument, type PDFFont, StandardFonts } from 'pdf-lib'
import { Direction2P } from '../math/pga2d/Direction2P.ts'
import type { Dimensionlike } from '../primitives/Dimensionlike.ts'
import type { Drawable } from '../primitives/Drawable.ts'
import { DrawPDF } from './DrawPDF.ts'
import { xform } from '../primitives/shorthand.ts'
import { Rigid } from '../primitives/Rigid.ts'
import { Rect } from '../primitives/Rect.ts'
import { ImageLibraryPDF } from './ImageLibraryPDF.ts'

export interface PDFDocOptions {
  page_size_inches: Dimensionlike
  pixels_per_inch: number
  image_library?: ImageLibraryPDF
}

const POINTS_PER_INCH = 72

export class PDFDoc {
  page_size_points: Dimensionlike
  bounds_px: Rect
  pixels_per_inch: number
  document?: PDFDocument
  font?: PDFFont
  image_library: ImageLibraryPDF
  constructor(options: PDFDocOptions) {
    const dimensions_inches = Direction2P.from_dimensions(options.page_size_inches)
    this.page_size_points = dimensions_inches.scale(POINTS_PER_INCH)
    this.pixels_per_inch = options.pixels_per_inch

    this.image_library = options.image_library ?? ImageLibraryPDF.EMPTY

    this.bounds_px = Rect.from_dimensions(dimensions_inches.scale(this.pixels_per_inch))
  }

  async init() {
    this.document = await PDFDocument.create()
    this.font = await this.document.embedFont(StandardFonts.Helvetica)

    await this.image_library.preload(this.document)
  }

  add_centered_page(scene: Drawable, dimensions: Dimensionlike) {
    const rect = this.bounds_px.align(dimensions, 'center', 'center')
    const centered = xform(Rigid.translation(rect.position), scene)
    this.add_page(centered)
  }

  add_page(scene: Drawable) {
    if (!this.document || !this.font) {
      throw new Error('remember to await init() before add_page')
    }

    const { width, height } = this.page_size_points
    const page = this.document.addPage([width, height])
    const lib = new DrawPDF(page, this.pixels_per_inch, this.font, this.image_library)

    scene.draw(lib)
  }

  async finish(filename: string): Promise<File> {
    if (!this.document) {
      throw new Error('remember to await init() before add_page')
    }

    const pdf_bytes = await this.document?.save()
    const owned = new Uint8Array([...pdf_bytes])
    return new File([owned], filename, {
      type: 'application/pdf',
    })
  }
}
