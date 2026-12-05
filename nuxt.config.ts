// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/main.css'],
  app: {
    head: {
      title: 'Nuxt PDF Tools Starter',
      meta: [
        { name: 'description', content: 'Open-source Nuxt starter with PDF tools that run in the browser: merge, split, compress, image to PDF and PDF to image.' }
      ]
    }
  },
  // Optional: persist files with NuxtHub Blob. See README ("NuxtHub Blob").
  // modules: ['@nuxthub/core'],
  // hub: { blob: true },
})
