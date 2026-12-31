<script setup lang="ts">
import SiteGrid from './SiteGrid.vue'
import ArticleLayout from './ArticleLayout.vue'
import ArtworkLayout from './ArtworkLayout.vue'
import MusicAlbumLayout from './MusicAlbumLayout.vue'
import ProjectLayout from './ProjectLayout.vue'

import { useData } from 'vitepress'
import StereoPhotoLayout from './StereoPhotoLayout.vue'
import WebsiteBanner from './WebsiteBanner.vue'
import NavLinks from './NavLinks.vue'

// https://vitepress.dev/reference/runtime-api#usedata
const { frontmatter } = useData()

if (frontmatter.value.layout === undefined) {
  console.log('missing layout', frontmatter.value)
}
</script>

<template>
  <SiteGrid>
    <template v-slot:banner>
      <WebsiteBanner />
    </template>
    <template v-slot:sidebar>
      <NavLinks />
    </template>
    <template v-slot:main>
      <template v-if="frontmatter.layout === 'article'">
        <ArticleLayout></ArticleLayout>
      </template>
      <template v-else-if="frontmatter.layout === 'artwork'">
        <ArtworkLayout></ArtworkLayout>
      </template>
      <template v-else-if="frontmatter.layout === 'project'">
        <ProjectLayout></ProjectLayout>
      </template>
      <template v-else-if="frontmatter.layout === 'music-album'">
        <MusicAlbumLayout></MusicAlbumLayout>
      </template>
      <template v-else-if="frontmatter.layout === 'stereo-photo'">
        <StereoPhotoLayout></StereoPhotoLayout>
      </template>
      <template v-else>
        <h2>--- 404 Not Found ---</h2>
      </template>
    </template>
  </SiteGrid>
</template>
