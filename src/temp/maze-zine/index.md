---
layout: article
title: The Amazing Maze Zine
hide: true
# URL relative to BACKBLAZE assets root
thumbnail: pattern/TEMPLATE/thumbnail.png
---
<script setup lang="ts">
import SketchP5 from '../../components/SketchP5.vue'
import PDFPrintable from '../../components/PDFPrintable.vue'
import {PRINTABLES, SKETCHES} from './maze-zine'
</script>


<SketchP5 :sketch="SKETCHES.template" />

lorem ipsum blah blah blah

<PDFPrintable :printable="PRINTABLES.easy" />
<PDFPrintable :printable="PRINTABLES.medium" />
<PDFPrintable :printable="PRINTABLES.hard" />
