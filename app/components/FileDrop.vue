<script setup lang="ts">
const props = defineProps<{ accept: string, multiple?: boolean, label?: string }>()
const emit = defineEmits<{ (e: 'files', files: File[]): void }>()

const over = ref(false)
const input = ref<HTMLInputElement>()

function matches(file: File) {
  const rules = props.accept.split(',').map(s => s.trim().toLowerCase())
  const name = file.name.toLowerCase()
  return rules.some(r => r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? file.type.startsWith(r.slice(0, -1)) : file.type === r)
}

function handle(list: FileList | null) {
  if (!list) return
  const files = Array.from(list).filter(matches)
  if (files.length) emit('files', props.multiple ? files : files.slice(0, 1))
}
</script>

<template>
  <div
    class="drop"
    :class="{ over }"
    @click="input?.click()"
    @dragover.prevent="over = true"
    @dragleave.prevent="over = false"
    @drop.prevent="over = false; handle($event.dataTransfer?.files ?? null)"
  >
    {{ label || 'Drop files here or click to choose' }}
    <input ref="input" type="file" hidden :accept="accept" :multiple="multiple" @change="handle(($event.target as HTMLInputElement).files); ($event.target as HTMLInputElement).value = ''">
  </div>
</template>
