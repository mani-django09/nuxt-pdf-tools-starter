<template>
  <div class="wrap">
    <header class="top">
      <NuxtLink to="/" class="logo">Nuxt PDF Tools Starter</NuxtLink>
      <nav>
        <NuxtLink to="/merge">Merge</NuxtLink>
        <NuxtLink to="/split">Split</NuxtLink>
        <NuxtLink to="/compress">Compress</NuxtLink>
        <NuxtLink to="/image-to-pdf">Image to PDF</NuxtLink>
        <NuxtLink to="/pdf-to-image">PDF to Image</NuxtLink>
      </nav>
    </header>
    <NuxtPage />
    <footer>
      Files are processed in your browser and never uploaded.
      Live example of a larger PDF toolkit: <a href="https://smallpdf.us" rel="noopener">smallpdf.us</a>
    </footer>
  </div>
</template>
