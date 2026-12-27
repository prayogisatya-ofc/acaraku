<script setup>
import { IconUpload, IconX } from '@tabler/icons-vue'
import { M, chooseMedia } from '../store'

defineProps({ label: String })
const model = defineModel({ type: String })

async function pick() {
  const id = await chooseMedia('image/*,video/*')
  if (id) model.value = id
}
</script>

<template>
  <div>
    <span class="label">{{ label }}</span>
    <div class="flex gap-1.5">
      <button class="btn min-w-0 flex-1 justify-start" :aria-label="`${label}: pilih file`" @click="pick">
        <IconUpload /><span class="truncate">{{ M.get(model)?.name || 'Pilih file' }}</span>
      </button>
      <button v-if="model" class="btn btn-icon" title="Remove file" aria-label="Remove file" @click="model = null"><IconX /></button>
    </div>
  </div>
</template>
