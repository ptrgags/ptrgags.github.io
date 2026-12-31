<script setup lang="ts">
import NavLinks from './NavLinks.vue'
import BurgerIcon from './BurgerIcon.vue'

function toggle_menu() {
  document.querySelector('#menu')?.classList.toggle('collapsed')
}
</script>

<template>
  <div class="wrapper">
    <header class="banner">
      <button class="burger" @click="toggle_menu">
        <BurgerIcon />
      </button>
      <slot name="banner"></slot>
    </header>
    <nav id="menu" class="sidebar collapsed">
      <slot name="sidebar"></slot>
      <NavLinks />
    </nav>
    <main class="main">
      <div class="main-inner">
        <slot name="main"></slot>
      </div>
    </main>
    <footer class="footer">
      <slot name="footer"></slot>
    </footer>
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
  height: 64px;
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
    grid-template-columns: 256px auto;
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

/** Set breakpoints for the inner part of the content */

@media screen and (width < 512px) {
  .main-inner {
    width: 256px;
  }
}

@media screen and (512px <= width < 1280px) {
  .main-inner {
    width: 512px;
  }
}

@media screen and (1280px <= width) {
  .main-inner {
    width: 1024px;
  }
}
</style>
