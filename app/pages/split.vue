<script setup lang="ts">
useHead({ title: 'Split PDF | Nuxt PDF Tools Starter' })
const file = ref<File>()
const pages = ref(0)
const mode = ref<'ranges' | 'each'>('ranges')
const ranges = ref('1-2, 3')
const busy = ref(false)
const error = ref('')

async function pick(list: File[]) {
  error.value = ''
  file.value = list[0]
  pages.value = 0
  try {
    pages.value = await getPageCount(list[0]!)
  } catch {
    error.value = 'This PDF could not be read (it may be encrypted or damaged).'
    file.value = undefined
  }
}

async function run() {
  if (!file.value) return
  error.value = ''
  busy.value = true
  try {
    const out = await splitPdf(file.value, mode.value === 'each' ? null : ranges.value)
    if (out.length === 1) downloadBlob(out[0]!.blob, out[0]!.name)
    else downloadBlob(await zipFiles(out), `${baseName(file.value.name)}-split.zip`)
  } catch (e: any) {
    error.value = e?.message || 'Could not split this file'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <h1>Split PDF</h1>
    <p class="lead">Each comma separated range becomes its own PDF. Several results are downloaded as a ZIP.</p>
    <div class="card">
      <FileDrop accept=".pdf,application/pdf" label="Drop a PDF here or click to choose" @files="pick" />
      <p v-if="file" class="msg">{{ file.name }}: {{ pages }} pages</p>
      <div v-if="file && pages" class="row">
        <select v-model="mode">
          <option value="ranges">Custom ranges</option>
          <option value="each">One file per page</option>
        </select>
        <input v-if="mode === 'ranges'" v-model="ranges" type="text" placeholder="1-3, 5, 8-">
      </div>
      <div class="row"><button class="primary" :disabled="!file || !pages || busy" @click="run">{{ busy ? 'Splitting...' : 'Split and download' }}</button></div>
      <p v-if="error" class="msg err">{{ error }}</p>
    </div>
  </div>
</template>
