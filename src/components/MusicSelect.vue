<script setup>
import { TUNES, checkMusic } from '../audio'
import { M, chooseMedia } from '../store'

defineProps({ options: Object }) // pilihan tambahan di atas musik bawaan: {nilai: teks}
const model = defineModel({ type: String })

async function pick(e) {
  if (e.target.value !== '?') return (model.value = e.target.value)
  e.target.value = model.value
  const id = await chooseMedia('audio/*')
  if (!id) return
  model.value = id
  checkMusic(id)
}
</script>

<template>
  <select class="field" :value="model" @change="pick">
    <option v-for="(text, value) in options" :key="value" :value="value">{{ text }}</option>
    <option v-for="(text, tune) in TUNES" :key="tune" :value="'b:' + tune">Built-in: {{ text }}</option>
    <option v-if="M.has(model)" :value="model">{{ M.get(model).name }}</option>
    <option value="?">Pilih file audio…</option>
  </select>
</template>
