<script setup lang="ts">
useHead({ title: 'Merge PDF | Nuxt PDF Tools Starter' })
const files = ref<File[]>([])
const busy = ref(false)
const error = ref('')

function add(list: File[]) { files.value.push(...list) }
function remove(i: number) { files.value.splice(i, 1) }
function move(i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= files.value.length) return
  const a = files.value
  ;[a[i], a[j]] = [a[j]!, a[i]!]
}

async function run() {
  error.value = ''
  busy.value = true
  try {
    downloadBlob(await mergePdfs(files.value), 'merged.pdf')
  } catch (e: any) {
    error.value = e?.message || 'Could not merge these files'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <h1>Merge PDF</h1>
    <p class="lead">Add two or more PDFs, reorder them, then merge.</p>
    <div class="card">
      <FileDrop accept=".pdf,application/pdf" multiple label="Drop PDF files here or click to choose" @files="add" />
      <ul class="files">
        <li v-for="(f, i) in files" :key="f.name + i">
          <span class="name">{{ f.name }}</span><span class="size">{{ formatSize(f.size) }}</span>
          <button class="ghost" :disabled="i === 0" @click="move(i, -1)">Up</button>
          <button class="ghost" :disabled="i === files.length - 1" @click="move(i, 1)">Down</button>
          <button class="ghost" @click="remove(i)">Remove</button>
        </li>
      </ul>
      <div class="row"><button class="primary" :disabled="files.length < 2 || busy" @click="run">{{ busy ? 'Merging...' : 'Merge and download' }}</button></div>
      <p v-if="error" class="msg err">{{ error }}</p>
    </div>
  </div>
</template>
