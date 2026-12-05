<script setup lang="ts">
useHead({ title: 'Compress PDF | Nuxt PDF Tools Starter' })
const file = ref<File>()
const quality = ref(0.6)
const scale = ref(1.2)
const busy = ref(false)
const progress = ref('')
const error = ref('')
const result = ref<{ before: number, after: number }>()

function pick(list: File[]) { file.value = list[0]; result.value = undefined; error.value = '' }

async function run() {
  if (!file.value) return
  error.value = ''
  result.value = undefined
  busy.value = true
  try {
    const blob = await compressPdf(file.value, { quality: quality.value, scale: scale.value }, (d, t) => { progress.value = `Page ${d} of ${t}` })
    result.value = { before: file.value.size, after: blob.size }
    if (blob.size < file.value.size) downloadBlob(blob, `${baseName(file.value.name)}-compressed.pdf`)
  } catch (e: any) {
    error.value = e?.message || 'Could not compress this file'
  } finally {
    busy.value = false
    progress.value = ''
  }
}
</script>

<template>
  <div>
    <h1>Compress PDF</h1>
    <p class="lead">Pages are re-rendered as JPEG images. This works well for scans and photos, but text stops being selectable.</p>
    <div class="card">
      <FileDrop accept=".pdf,application/pdf" label="Drop a PDF here or click to choose" @files="pick" />
      <p v-if="file" class="msg">{{ file.name }} ({{ formatSize(file.size) }})</p>
      <div class="row">
        <label>JPEG quality
          <select v-model.number="quality"><option :value="0.4">Small (0.4)</option><option :value="0.6">Balanced (0.6)</option><option :value="0.8">High (0.8)</option></select>
        </label>
        <label>Resolution
          <select v-model.number="scale"><option :value="1">Low</option><option :value="1.2">Medium</option><option :value="1.6">High</option></select>
        </label>
      </div>
      <div class="row"><button class="primary" :disabled="!file || busy" @click="run">{{ busy ? progress || 'Working...' : 'Compress' }}</button></div>
      <p v-if="result" class="msg">
        {{ formatSize(result.before) }} to {{ formatSize(result.after) }}.
        <span v-if="result.after >= result.before">No smaller than the original, so nothing was downloaded. Try lower quality.</span>
        <span v-else>Downloaded.</span>
      </p>
      <p v-if="error" class="msg err">{{ error }}</p>
    </div>
  </div>
</template>
