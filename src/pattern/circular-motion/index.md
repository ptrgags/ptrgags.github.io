---
layout: article
title: Circular Motion
status: stub
# URL relative to BACKBLAZE assets root
thumbnail: pattern/circular-motion/thumbnail.png
description: Motion around a circle at a constant rate.
---

<script setup lang="ts">
import SketchP5 from '../../components/SketchP5.vue'
import {SKETCHES} from './circular-motion'
</script>

<!-- sketch for generating the thumbnail -->
<!--<SketchP5 :sketch="SKETCHES.thumbnail" />-->

<SketchP5 :sketch="SKETCHES.template" />
