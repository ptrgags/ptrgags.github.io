---
layout: article
title: Lighting Reference
hide: true
# URL relative to Backblaze assets root
thumbnail: pattern/TEMPLATE/thumbnail.png
---
<script setup lang="ts">
import SketchWebGPU from "../../components/SketchWebGPU.vue"
import {WEBGPU_SKETCHES} from './LightingRef'
</script>

<SketchWebGPU :sketch="WEBGPU_SKETCHES.template" />

DESCRIPTION GOES HERE

TODO:

- The book 📗 _Artists' Master Series: Color and Light_ by Charlie Pickard et al. explains the exponential color scale
- See also a past shader [Meltaway](https://ptrgags.dev/webgpu-sketchbook/meltaway/) in `webgpu-sketchbook`
