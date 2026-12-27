<script setup>
import { IconPhoto, IconPlayerPlay, IconStack2, IconVideo, IconX } from '@tabler/icons-vue'
import { stingSound } from '../audio'
import { M, S, chooseMedia, cur, previewCue, toast } from '../store'
import NumberField from './NumberField.vue'

async function pickLogo() {
  const id = await chooseMedia('image/*')
  if (id) S.logo = id
  S.logoOn = !!S.logo
}
function toggleLogo() {
  if (S.logoOn && !S.logo) pickLogo()
}
async function pickSting() {
  const id = await chooseMedia('video/*')
  if (id) S.stVid = id
}
function testSting() {
  stingSound()
  previewCue.value = { scene: cur.value, trans: 'logo' }
}
function stingAll() {
  const before = S.scenes.map((s) => [s, s.trans])
  S.scenes.forEach((s) => (s.trans = 'logo'))
  toast('Logo stinger diterapkan ke semua cue.', () => before.forEach(([s, t]) => (s.trans = t)))
}
</script>

<template>
  <section class="panel">
    <h2 class="panel-head">Overlay</h2>
    <div class="panel-body grid content-start gap-2">
      <div>
        <label class="check"><input v-model="S.runOn" type="checkbox" />Running text</label>
        <textarea v-model="S.runText" rows="1" class="field field-lines" title="Enter untuk pesan berikutnya" aria-label="Isi running text" />
      </div>
      <div class="flex items-center gap-3">
        <label class="check"><input v-model="S.logoOn" type="checkbox" @change="toggleLogo" />Logo</label>
        <button class="btn min-w-0 flex-1" @click="pickLogo">
          <IconPhoto /><span class="truncate">{{ M.get(S.logo)?.name || 'Pilih logo' }}</span>
        </button>
      </div>
      <div class="flex flex-wrap gap-x-5">
        <label class="check"><input v-model="S.base" type="color" class="swatch" />Base color</label>
        <label class="check"><input v-model="S.accent" type="color" class="swatch" />Accent color</label>
      </div>

      <div class="mt-1 flex items-center justify-between border-t border-line pt-2">
        <h3 class="text-[15px] font-semibold">Logo stinger</h3>
        <label class="check"><input v-model="S.stSnd" type="checkbox" />Sound effect</label>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button class="btn flex-auto" title="Coba stinger di monitor Preview" :disabled="!cur" @click="testSting">
          <IconPlayerPlay />Test di Preview
        </button>
        <button class="btn flex-auto" title="Pakai stinger sebagai transition semua cue" @click="stingAll">
          <IconStack2 />Apply ke semua
        </button>
      </div>
      <div class="flex gap-1.5">
        <button class="btn min-w-0 flex-1" @click="pickSting">
          <IconVideo /><span class="truncate">{{ M.get(S.stVid)?.name || 'Custom video' }}</span>
        </button>
        <button
          v-if="M.has(S.stVid)"
          class="btn btn-icon"
          title="Kembali ke stinger default"
          aria-label="Kembali ke stinger default"
          @click="S.stVid = null"
        >
          <IconX />
        </button>
      </div>
      <label v-if="M.has(S.stVid)" class="flex items-center gap-2">
        <span class="mr-auto text-mute">Cut point</span>
        <NumberField v-model="S.stCut" :min="0" :max="20" :step="0.1" />detik
      </label>
    </div>
  </section>
</template>
