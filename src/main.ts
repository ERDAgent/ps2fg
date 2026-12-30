import { createApp, createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { createLanding, landingKey, openOnFirstMove } from './utils/landing'
import './assets/styles/main.scss'

const root = document.getElementById('app')!
/** The address tools/prerender.mjs saved this page for. The home page also answers at `/`. */
const saved = root.dataset.landing
const here = window.location.pathname.replace(/\/$/, '') || '/home'

if (saved === here && !new URLSearchParams(window.location.search).has('system')) {
  // Vue takes over the HTML that is already there, so it has to know the address first.
  const app = createSSRApp(App).use(createPinia()).use(router)
  router.isReady().then(() => {
    const landing = createLanding(router.currentRoute.value)
    app.provide(landingKey, landing).mount(root)
    openOnFirstMove(landing, router)
  })
} else {
  // A saved page served at some other address: start over with the right one.
  delete root.dataset.landing
  root.replaceChildren()
  createApp(App).use(createPinia()).use(router).mount(root)
}
