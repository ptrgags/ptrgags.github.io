import type { PDFDocument, PDFImage } from 'pdf-lib'
import type { ImageManifest } from '../primitives/ImageManifest.ts'
import { Image } from '../pixel/Image.ts'

function get_extension(url: string): 'png' | 'jpg' {
  if (url.endsWith('png')) {
    return 'png'
  }

  if (url.endsWith('jpg') || url.endsWith('jpeg')) {
    return 'jpg'
  }

  throw new Error('only PNG and JPEG images are supported')
}

export class ImageLibraryPDF {
  manifest: ImageManifest
  images: { [id: string]: PDFImage }

  constructor(manifest: ImageManifest) {
    this.manifest = manifest
    this.images = {}
  }

  async preload(doc: PDFDocument) {
    const promises = []
    for (const [id, url] of Object.entries(this.manifest)) {
      const load_func = async () => {
        const extension = get_extension(url)

        const buffer = await fetch(url).then((res) => res.arrayBuffer())

        const image = extension === 'jpg' ? await doc.embedJpg(buffer) : await doc.embedPng(buffer)
        this.images[id] = image
      }
      promises.push(load_func())
    }
    await Promise.all(promises)
  }

  get_pdf_image(image_id: string): PDFImage {
    const img = this.images[image_id]
    if (!img) {
      throw new Error(`unknown image ID ${image_id}`)
    }
    return img
  }

  make_image(image_id: string): Image {
    const img = this.get_pdf_image(image_id)
    const dimensions = img.size()
    return new Image(image_id, dimensions)
  }

  static readonly EMPTY = new ImageLibraryPDF({})
}
