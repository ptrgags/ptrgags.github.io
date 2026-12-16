<script setup lang="ts">
import { onMounted, ref, type Ref } from 'vue'
import type { Printable, PrintablePage } from '../lib/printables/Printable.ts'
import { PDFDoc } from '../lib/pdf/PDFDoc.ts'
import { ATC_SCREEN } from '../core/dimensions.ts'
import PDFViewer from './PDFViewer.vue'

const props = defineProps<{
  // dimensions of the preview window in pixels, NOT the document itself
  width?: number
  height?: number
  printable: Printable
}>()

// by default use a landscape ATC
const width = props.width ?? ATC_SCREEN.dimensions.height
const height = props.height ?? ATC_SCREEN.dimensions.width

const pdf_file: Ref<File | undefined> = ref(undefined)

onMounted(async () => {
  const printable = props.printable

  let doc: PDFDoc
  let pages: PrintablePage[]
  if (Array.isArray(printable.pages)) {
    // Simple case: pages do not need to wait for resources
    doc = new PDFDoc({
      pixels_per_inch: printable.pixels_per_inch,
      page_size_inches: printable.page_size_inches,
    })
    await doc.init()
    pages = printable.pages
  } else {
    // Printable depends on image resources, so we need to initialize the
    // document first (which in turn loads images). Then we can generate
    // the pages of the document.
    const image_library = printable.pages.images
    doc = new PDFDoc({
      pixels_per_inch: printable.pixels_per_inch,
      page_size_inches: printable.page_size_inches,
      image_library,
    })
    await doc.init()
    pages = printable.pages.make_pages(image_library)
  }

  for (const page of pages) {
    const { scene, dimensions } = page
    doc.add_centered_page(scene, dimensions)
  }

  pdf_file.value = await doc.finish(printable.filename)
})
</script>

<template>
  <PDFViewer v-if="pdf_file" :width="width" :height="height" :file="pdf_file"></PDFViewer>
</template>
