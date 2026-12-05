<script setup lang="ts">
useHead({ title: 'PDF to Image | Nuxt PDF Tools Starter' })
const file = ref<File>()
const format = ref<'png' | 'jpeg'>('png')
const scale = ref(2)
const busy = ref(false)
const progress = ref('')
const error = ref('')

function pick(list: File[]) { file.value = list[0]; error.value = '' }

async function run() {
  if (!file.value) return
  error.value = ''
  busy.value = true
  try {
    const out = await pdfToImages(file.value, { format: format.value, scale: scale.value }, (d, t) => { progress.value = `Page ${d} of ${t}` })
    if (out.length === 1) downloadBlob(out[0]!.blob, out[0]!.name)
    else downloadBlob(await zipFiles(out), `${baseName(file.value.name)}-images.zip`)
  } catch (e: any) {
    error.value = e?.message || 'Could not render this PDF'
  } finally {
    busy.value = false
    progress.value = ''
  }
}
</script>

<template>
  <div>
    <h1>PDF to Image</h1>
    <p class="lead">Every page is rendered to an image. Multiple pages download as a ZIP.</p>
    <div class="card">
      <FileDrop accept=".pdf,application/pdf" label="Drop a PDF here or click to choose" @files="pick" />
      <p v-if="file" class="msg">{{ file.name }} ({{ formatSize(file.size) }})</p>
      <div class="row">
        <select v-model="format"><option value="png">PNG</option><option value="jpeg">JPG</option></select>
        <select v-model.number="scale"><option :value="1">Standard (72 dpi)</option><option :value="2">High (144 dpi)</option><option :value="3">Very high (216 dpi)</option></select>
      </div>
      <div class="row"><button class="primary" :disabled="!file || busy" @click="run">{{ busy ? progress || 'Working...' : 'Convert' }}</button></div>
      <p v-if="error" class="msg err">{{ error }}</p>
    </div>
  </div>
</template>
