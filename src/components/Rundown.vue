<script setup>
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { IconClipboardText, IconGripVertical, IconHeading, IconHourglass, IconMicrophone2, IconPhoto } from '@tabler/icons-vue'
import { take } from '../show'
import { S, TRANSITIONS, TYPES, addScenes, label, live, makeScene, moveScene, sel, toast } from '../store'

const ICONS = { orang: IconMicrophone2, judul: IconHeading, media: IconPhoto, mundur: IconHourglass }
const PRESETS = {
  orang: { kicker: 'Sambutan', name: 'Nama lengkap', role: 'Jabatan' },
  media: {},
  judul: { name: 'Judul baru', bg: 'sorot' },
  mundur: { kicker: 'Acara dimulai dalam', bg: 'sinar' },
}

const detail = (s) => [(s.type === 'orang' && s.kicker) || TYPES[s.type], TRANSITIONS[s.trans]].join(', ')

const list = useTemplateRef('list')
watch(sel, async () => {
  await nextTick()
  list.value.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
})

const dragFrom = ref(-1)
const dragOver = ref(-1)
function drop(i) {
  if (dragFrom.value >= 0 && dragFrom.value !== i) moveScene(dragFrom.value, i)
  dragFrom.value = dragOver.value = -1
}

const dialog = useTemplateRef('dialog')
const bulk = ref('')
function openBulk() {
  bulk.value = ''
  dialog.value.showModal()
}
function addBulk() {
  const people = bulk.value
    .split('\n')
    .map((line) => line.split(/\t|;/).map((x) => x.trim()))
    .filter(([name]) => name)
    .map(([name, role = '', kicker = 'Sambutan']) => makeScene('orang', { name, role, kicker }))
  dialog.value.close()
  if (!people.length) return
  addScenes(people)
  toast(people.length + ' speaker ditambahkan.')
}
</script>

<template>
  <section class="panel">
    <h2 class="panel-head">
      Rundown<span class="font-normal text-mute">{{ S.scenes.length }} cue</span>
      <button class="btn ml-auto h-7 px-2 text-[13px]" title="Tempel daftar speaker dari Excel atau teks" @click="openBulk">
        <IconClipboardText />Import speaker
      </button>
    </h2>

    <p v-if="!S.scenes.length" class="p-3 text-mute">Rundown masih kosong. Tambahkan cue pertama di bawah.</p>
    <ol ref="list" class="min-h-[120px] flex-1 overflow-auto p-1.5 max-lg:max-h-[50vh]">
      <li
        v-for="(s, i) in S.scenes"
        :key="s.id"
        draggable="true"
        :aria-current="s.id === sel || undefined"
        class="group relative mb-0.5 grid cursor-pointer grid-cols-[20px_18px_minmax(0,1fr)_auto] items-center gap-2.5 rounded px-2 py-2"
        :class="[
          s.id === live?.id ? 'bg-live text-white' : s.id === sel ? 'bg-raised text-mute' : 'text-mute hover:bg-raised/50',
          s.id === sel && 'ring-2 ring-[#2fb56b] ring-inset',
          dragOver === i && dragFrom !== i && 'outline-2 outline-ctl',
        ]"
        title="Klik untuk Preview, klik dua kali untuk TAKE"
        @click="sel = s.id"
        @dblclick="((sel = s.id), take())"
        @dragstart="dragFrom = i"
        @dragover.prevent="dragOver = i"
        @dragend="dragFrom = dragOver = -1"
        @drop.prevent="drop(i)"
      >
        <span class="text-right text-[15px] font-semibold tabular-nums group-hover:invisible">{{ i + 1 }}</span>
        <IconGripVertical class="icon invisible absolute left-2.5 cursor-grab group-hover:visible" />
        <component :is="ICONS[s.type]" class="icon" />
        <div class="min-w-0">
          <b class="block truncate text-[15px] font-semibold" :class="s.id !== live?.id && 'text-ink'">{{ label(s) }}</b>
          <span class="block truncate text-[13px]">{{ detail(s) }}</span>
        </div>
        <span v-if="s.id === live?.id" class="rounded-sm bg-white px-1.5 py-0.5 text-xs font-bold text-live">Live</span>
        <span v-else-if="s.id === sel" class="rounded-sm bg-prev px-1.5 py-0.5 text-xs font-bold text-white">Next</span>
      </li>
    </ol>

    <div class="grid grid-cols-4 gap-1 border-t border-line p-1.5">
      <span class="col-span-full px-1.5 text-[13px] text-mute">Add cue</span>
      <button
        v-for="(preset, type) in PRESETS"
        :key="type"
        class="btn h-13 min-w-0 flex-col gap-1 px-0 text-xs"
        :title="'Tambah cue ' + TYPES[type]"
        @click="addScenes([makeScene(type, preset)])"
      >
        <component :is="ICONS[type]" />{{ TYPES[type] }}
      </button>
    </div>

    <dialog
      ref="dialog"
      class="m-auto w-[min(560px,92vw)] rounded-lg border border-line bg-panel p-5 text-ink backdrop:bg-black/60"
    >
      <h2 class="mb-2 text-lg font-bold">Import speaker</h2>
      <p class="mb-3 text-mute">
        Satu speaker per baris dengan urutan: nama ; jabatan ; session. Bisa juga copy-paste langsung dari kolom Excel.
      </p>
      <textarea
        v-model="bulk"
        rows="8"
        aria-label="Daftar speaker"
        class="w-full resize-y rounded border border-line bg-field p-2.5"
        placeholder="Nama lengkap ; Ketua Panitia ; Sambutan"
      />
      <div class="mt-3.5 flex justify-end gap-2">
        <button class="btn" @click="dialog.close()">Batal</button>
        <button class="btn bg-ink font-bold text-bg hover:bg-white" @click="addBulk">Import</button>
      </div>
    </dialog>
  </section>
</template>
