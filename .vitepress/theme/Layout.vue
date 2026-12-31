<script setup lang="ts">
import ArticleLayout from './ArticleLayout.vue'
import ArtworkLayout from './ArtworkLayout.vue'
import MusicAlbumLayout from './MusicAlbumLayout.vue'
import ProjectLayout from './ProjectLayout.vue'

import { Content, useData } from 'vitepress'
import StereoPhotoLayout from './StereoPhotoLayout.vue'
import WebsiteBanner from './WebsiteBanner.vue'
import NavLinks from './NavLinks.vue'
import BurgerIcon from './BurgerIcon.vue'

// https://vitepress.dev/reference/runtime-api#usedata
const { frontmatter } = useData()

if (frontmatter.value.layout === undefined) {
  console.log('missing layout', frontmatter.value)
}

function toggle_menu() {
  document.querySelector('#menu')?.classList.toggle('collapsed')
}
</script>

<template>
  <div class="wrapper">
    <header class="banner">
      <button class="burger" @click="toggle_menu">
        <BurgerIcon /></button
      ><WebsiteBanner />
    </header>
    <nav id="menu" class="sidebar collapsed">
      <NavLinks />
    </nav>
    <main class="main">
      <div class="main-inner">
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
      </div>
    </main>
    <footer class="footer">More about me</footer>
  </div>
</template>

<style scoped>
/** Div that wraps everything */
.wrapper {
  display: grid;
  width: 100%;
}

/** Banner at the top with my logo and social buttons*/
.banner {
  grid-area: banner;
  height: 60px;
  background-color: var(--color-main-dark);
  display: flex;
  flex-direction: row;
  align-items: center;
}

/** Burger button that only shows up on small screens */
.burger {
  background-color: var(--color-accent1-med-dark);
  border: 2px solid var(--color-accent1-dark);
  border-radius: 4px;
}

/** Sidebar nav that collapses on mobile */
.sidebar {
  grid-area: sidebar;
  background-color: var(--color-main-med-dark);
  width: 256px;
  box-sizing: border-box;
  padding: 16px;
}

.collapsed {
  display: none;
}

.main {
  grid-area: main;
  background-color: var(--color-accent1-dark);
}

.main-inner {
  max-width: 1024px;
  margin: 0 auto;
  padding-top: 16px;
  background-color: var(--color-main-med);
}

.footer {
  /** TODO */
  grid-area: footer;
  background-color: var(--color-main-dark);
  display: none; /**flex */
  flex-direction: row;
  justify-items: center;
  align-items: center;
}

/** for narrow screens (like a phone), stack everything vertically */
@media screen and (width < 768px) {
  .wrapper {
    grid-template-columns: auto;
    grid-template-areas:
      'banner'
      'sidebar'
      'main'
      'footer';
  }
}

/** For larger screens, put the sidebar on the left and give the rest of the width to the content area */
@media screen and (width >= 768px) {
  .wrapper {
    grid-template-columns: var(--col-half) auto;
    grid-template-areas:
      'banner banner'
      'sidebar main'
      'footer footer';
  }

  .burger {
    display: none;
  }

  /** navbar is always shown on large screens */
  .collapsed {
    display: block;
  }
}
</style>
