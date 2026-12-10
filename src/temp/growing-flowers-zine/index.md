---
layout: article
title: Growing Flowers Zine
hide: true
# URL relative to BACKBLAZE assets root
thumbnail: pattern/TEMPLATE/thumbnail.png
---
<script setup lang="ts">
import SketchP5 from '../../components/SketchP5.vue'
import PDFPrintable from '../../components/PDFPrintable.vue'
import {PRINTABLES} from './growing-flowers-zine'
</script>


<PDFPrintable :printable="PRINTABLES.growing_flowers" />
