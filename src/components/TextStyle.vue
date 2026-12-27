<script setup>
// Satu baris teks di Properties: isi (slot), font, ukuran, dan warna.
import { computed } from 'vue'
import { IconRestore } from '@tabler/icons-vue'
import { FONTS, customFonts, uploadFont } from '../fonts'
import { S } from '../store'
import NumberField from './NumberField.vue'

const props = defineProps({ scene: Object, part: String, label: String })
const s = computed(() => props.scene)
const keys = computed(() => ({ font: props.part + 'Font', size: props.part + 'Size', color: props.part + 'Color' }))
const color = computed(() => s.value[keys.value.color] || (props.part === 'kicker' ? S.accent : '#ffffff'))
const changed = computed(() => s.value[keys.value.font] || s.value[keys.value.size] !== 100 || s.value[keys.value.color])

async function pickFont(e) {
  if (e.target.value !== '?') return (s.value[keys.value.font] = e.target.value)
  e.target.value = s.value[keys.value.font]
  const target = s.value
  const id = await uploadFont()
  if (id) target[keys.value.font] = id
}
function reset() {
  Object.assign(s.value, { [keys.value.font]: '', [keys.value.size]: 100, [keys.value.color]: '' })
}
</script>

<template>
  <div role="group" :aria-label="label" class="@md:col-span-2">
    <div class="label flex justify-between">
      {{ label }}
      <button v-if="changed" class="flex cursor-pointer items-center gap-1 hover:text-ink" title="Kembalikan font, ukuran, dan warna" @click="reset">
        <IconRestore class="size-3.5" />Reset style
      </button>
    </div>
    <div class="grid grid-cols-[minmax(0,1fr)_74px_40px] gap-1.5 @md:grid-cols-[minmax(0,1fr)_130px_74px_40px]">
      <div class="@max-md:col-span-full"><slot /></div>
      <select class="field px-1.5" title="Font" :aria-label="'Font ' + label" :value="s[keys.font]" @change="pickFont">
        <option value="">{{ FONTS[0] }}</option>
        <option v-for="f in FONTS.slice(1)" :key="f" :value="f">{{ f }}</option>
        <option v-for="f in customFonts" :key="f.id" :value="f.id">{{ f.name.replace(/\.\w+$/, '') }}</option>
        <option value="?">Upload font…</option>
      </select>
      <span class="relative" title="Font size, 100% = ukuran default">
        <NumberField v-model="s[keys.size]" class="w-full pr-5" :min="20" :max="400" :step="5" :aria-label="'Font size ' + label" />
        <span class="pointer-events-none absolute top-2 right-1.5 text-mute">%</span>
      </span>
      <input
        type="color"
        class="swatch w-full"
        title="Font color"
        :aria-label="'Font color ' + label"
        :value="color"
        @input="s[keys.color] = $event.target.value"
      />
    </div>
  </div>
</template>
