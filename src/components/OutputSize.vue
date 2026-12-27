<script setup>
import { ref, useTemplateRef } from 'vue'
import { IconArrowsExchange, IconDimensions } from '@tabler/icons-vue'
import { S } from '../store'
import NumberField from './NumberField.vue'

const PRESETS = [
  ['Full HD 16:9', 1920, 1080],
  ['Proyektor 16:10', 1920, 1200],
  ['Proyektor 4:3', 1024, 768],
  ['Ultrawide 21:9', 2560, 1080],
  ['LED wall 3:1', 3072, 1024],
  ['Square 1:1', 1080, 1080],
  ['Portrait 9:16', 1080, 1920],
]

const dialog = useTemplateRef('dialog')
const w = ref(0)
const h = ref(0)
function open() {
  w.value = S.outW
  h.value = S.outH
  dialog.value.showModal()
}
function apply() {
  S.outW = w.value
  S.outH = h.value
  dialog.value.close()
}
const shape = (pw, ph) => ({ aspectRatio: pw / ph, [pw > ph ? 'width' : 'height']: '28px' })
</script>

<template>
  <button class="btn tabular-nums" title="Output size" @click="open"><IconDimensions />{{ S.outW }} × {{ S.outH }}</button>

  <dialog
    ref="dialog"
    class="m-auto w-[min(560px,94vw)] rounded-lg border border-line bg-panel p-5 text-ink backdrop:bg-black/60"
  >
    <h2 class="mb-1 text-lg font-bold">Output size</h2>
    <p class="mb-4 text-mute">Samakan dengan resolusi proyektor atau LED. Kalau rasionya berbeda, sisa layar akan hitam.</p>

    <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      <button
        v-for="[name, pw, ph] in PRESETS"
        :key="name"
        class="btn h-14 justify-start"
        :class="w === pw && h === ph && 'bg-hover ring-2 ring-ctl'"
        :aria-pressed="w === pw && h === ph"
        @click="((w = pw), (h = ph))"
      >
        <span class="grid w-7 shrink-0 place-items-center"><i class="rounded-xs border-2 border-current" :style="shape(pw, ph)" /></span>
        <span class="text-left leading-tight">{{ name }}<br /><small class="text-mute">{{ pw }} × {{ ph }}</small></span>
      </button>
    </div>

    <div class="mt-4 flex items-end gap-2">
      <label class="flex-1"><span class="label">Width (px)</span><NumberField v-model="w" class="w-full" :min="100" :max="16384" /></label>
      <button class="btn btn-icon w-9" title="Tukar width dan height" aria-label="Tukar width dan height" @click="[w, h] = [h, w]">
        <IconArrowsExchange />
      </button>
      <label class="flex-1"><span class="label">Height (px)</span><NumberField v-model="h" class="w-full" :min="100" :max="16384" /></label>
    </div>

    <div class="mt-5 flex justify-end gap-2">
      <button class="btn" @click="dialog.close()">Batal</button>
      <button class="btn bg-ink font-bold text-bg hover:bg-white" @click="apply">Apply</button>
    </div>
  </dialog>
</template>
