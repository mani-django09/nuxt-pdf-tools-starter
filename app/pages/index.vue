<script setup lang="ts">
useHead({ title: 'Nuxt PDF Tools Starter' })
const tools = [
  { to: '/merge', title: 'Merge PDF', text: 'Combine several PDFs into one, in any order.' },
  { to: '/split', title: 'Split PDF', text: 'Extract pages or ranges, or one file per page.' },
  { to: '/compress', title: 'Compress PDF', text: 'Shrink scanned or image-heavy PDFs.' },
  { to: '/image-to-pdf', title: 'Image to PDF', text: 'JPG, PNG and WebP images into one PDF.' },
  { to: '/pdf-to-image', title: 'PDF to Image', text: 'Export every page as PNG or JPG, zipped.' }
]
</script>

<template>
  <div>
    <h1>PDF tools that run in your browser</h1>
    <p class="lead">An open-source Nuxt 4 starter. Nothing is uploaded: pdf-lib and pdf.js do the work on the client.</p>
    <div class="grid">
      <NuxtLink v-for="t in tools" :key="t.to" :to="t.to" class="tile">
        <h3>{{ t.title }}</h3>
        <p>{{ t.text }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
