---
layout: article
title: Basic Weaving Patterns
thumbnail: pattern/weaving/thumbnail.png
status: partial
description: Common patterns for weaving yarns into a rectangular fabric.
---
<script setup lang="ts">
import SketchP5 from '../../components/SketchP5.vue'
import {SKETCHES} from './weaving'
</script>


Plain weave: `(n=1, m=1, s=1)`

<SketchP5 :sketch="SKETCHES.plain" />

2/2 twill weave: `(n=2, m=2, s=1)`

<SketchP5 :sketch="SKETCHES.twill22" />

Satin weave: `(n=4, m=1, s=2)`

<SketchP5 :sketch="SKETCHES.satin" />
