---
layout: article
title: Wave
# URL relative to BACKBLAZE assets root
thumbnail: pattern/wave/thumbnail.png
description: A signal that repeats in time.
status: stub
---
<script setup lang="ts">
import SketchP5 from '../../components/SketchP5.vue'
import {SKETCHES} from './wave'
</script>


<SketchP5 :sketch="SKETCHES.thumbnail" />
