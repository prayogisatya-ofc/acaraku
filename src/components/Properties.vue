<script setup>
import { computed } from 'vue'
import { IconArrowDown, IconArrowUp, IconCopy, IconTrash, IconTypography } from '@tabler/icons-vue'
import { S, TRANSITIONS, TYPES, applyTextStyle, canvas, cur as s, duplicateScene, moveScene, previewCue, removeScene } from '../store'
import MediaPicker from './MediaPicker.vue'
import MusicSelect from './MusicSelect.vue'
import NumberField from './NumberField.vue'
import Segmented from './Segmented.vue'
import TextStyle from './TextStyle.vue'

const index = computed(() => S.scenes.indexOf(s.value))

const TEXTS = {
  orang: { name: 'Nama speaker', role: 'Jabatan / instansi', kicker: 'Session' },
  judul: { name: 'Title', role: 'Subtitle', kicker: 'Teks atas' },
  mundur: { kicker: 'Teks atas', clock: 'Durasi countdown (menit), mulai saat TAKE' },
}
const POSITIONS = { kiri: 'Kiri', tengah: 'Tengah', kanan: 'Kanan' }
const FRAMES = { kotak: 'Kotak', bulat: 'Lingkaran', polos: 'PNG' }
const FITS = { cover: 'Fill (crop)', contain: 'Fit (utuh)' }
const ANIMATIONS = { tirai: 'Reveal', geser: 'Slide in', zoom: 'Zoom in', naik: 'Slide up', tanpa: 'No animation' }
const BACKGROUNDS = { kawung: 'Motif kawung', sinar: 'Sunburst', sorot: 'Spotlight', polos: 'Solid color', media: 'Custom media' }

const musicOptions = computed(
  () =>
    ({
      orang: { auto: 'Auto: entrance music', none: 'No music' },
      media: { auto: 'No music' },
    })[s.value.type] || { auto: 'Auto: exit music setelah speaker', none: 'No music' },
)

function set(key, value) {
  s.value[key] = value
  previewCue.value = { scene: s.value, trans: key === 'trans' ? value : 'cut' }
}
</script>

<template>
  <section class="panel @container">
    <h2 class="panel-head gap-1">
      <span class="mr-auto truncate">
        Properties<span v-if="s" class="ml-2 font-normal text-mute">Cue {{ index + 1 }}, {{ TYPES[s.type] }}</span>
      </span>
      <template v-if="s">
        <button class="btn btn-icon h-7" title="Naikkan urutan" aria-label="Naikkan urutan" :disabled="!index" @click="moveScene(index, index - 1)">
          <IconArrowUp />
        </button>
        <button
          class="btn btn-icon h-7"
          title="Turunkan urutan"
          aria-label="Turunkan urutan"
          :disabled="index === S.scenes.length - 1"
          @click="moveScene(index, index + 1)"
        >
          <IconArrowDown />
        </button>
        <button class="btn btn-icon h-7" title="Duplicate cue" aria-label="Duplicate cue" @click="duplicateScene(s)"><IconCopy /></button>
        <button class="btn btn-icon h-7" title="Delete cue" aria-label="Delete cue" @click="removeScene(s)"><IconTrash /></button>
      </template>
    </h2>

    <p v-if="!s" class="p-3 text-mute">Pilih atau tambahkan cue di Rundown.</p>
    <div v-else :key="s.id" class="panel-body grid grid-cols-1 content-start gap-x-4 gap-y-2 @md:grid-cols-2">
      <label v-if="s.type === 'media'" class="@md:col-span-2">
        <span class="label">Nama cue</span><textarea v-model="s.name" rows="1" class="field field-lines" />
      </label>
      <template v-else>
        <TextStyle v-for="(text, part) in TEXTS[s.type]" :key="part" :scene="s" :part :label="text">
          <NumberField v-if="part === 'clock'" v-model="s.minutes" class="w-full" :min="1" :max="600" :aria-label="text" />
          <textarea v-else v-model="s[part]" rows="1" class="field field-lines" title="Enter untuk baris baru" :aria-label="text" />
        </TextStyle>
        <button class="btn min-w-0 @md:col-span-2" title="Pakai font, ukuran, dan warna ini di semua cue sejenis" @click="applyTextStyle(s)">
          <IconTypography /><span class="truncate">Apply text style ke semua {{ TYPES[s.type] }}</span>
        </button>
      </template>

      <div>
        <label><span class="label">Music saat TAKE</span><MusicSelect v-model="s.mus" :options="musicOptions" /></label>
        <label v-if="!['auto', 'none'].includes(s.mus)" class="check"><input v-model="s.musLoop" type="checkbox" />Loop music</label>
      </div>

      <Segmented
        class="@md:col-span-2"
        label="Transition"
        :options="TRANSITIONS"
        :model-value="s.trans"
        @update:model-value="set('trans', $event)"
      />

      <template v-if="s.type === 'orang'">
        <MediaPicker v-model="s.photo" label="Photo / video" />
        <Segmented v-if="!canvas.portrait" label="Photo position" :options="POSITIONS" :model-value="s.pos" @update:model-value="set('pos', $event)" />
        <Segmented label="Photo frame" :options="FRAMES" :model-value="s.frame" @update:model-value="set('frame', $event)" />
        <label>
          <span class="label">Photo animation</span>
          <select class="field" :value="s.anim" @change="set('anim', $event.target.value)">
            <option v-for="(o, value) in ANIMATIONS" :key="value" :value>{{ o }}</option>
          </select>
        </label>
      </template>

      <template v-if="s.type === 'media'">
        <MediaPicker v-model="s.media" label="Gambar / video" />
        <Segmented label="Scaling" :options="FITS" :model-value="s.fit" @update:model-value="set('fit', $event)" />
        <label class="check"><input v-model="s.sound" type="checkbox" />Audio video on</label>
        <label class="check"><input v-model="s.loop" type="checkbox" />Loop video</label>
      </template>

      <template v-if="s.type !== 'media'">
        <label>
          <span class="label">Background</span>
          <select class="field" :value="s.bg" @change="set('bg', $event.target.value)">
            <option v-for="(o, value) in BACKGROUNDS" :key="value" :value>{{ o }}</option>
          </select>
        </label>
        <template v-if="s.bg === 'media'">
          <MediaPicker v-model="s.bgMedia" label="Background file" />
          <label>
            <span class="label">Background dim</span>
            <input v-model.number="s.shade" type="range" min="0" max="85" class="h-9 w-full" />
          </label>
        </template>
      </template>

    </div>
  </section>
</template>
