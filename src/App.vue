<script setup>
import { computed, onMounted, useTemplateRef } from 'vue'
import {
  IconDeviceFloppy,
  IconDeviceProjector,
  IconDeviceTvOff,
  IconFolderOpen,
  IconKeyboard,
  IconLayoutDashboard,
  IconPlayerPlayFilled,
  IconRefresh,
} from '@tabler/icons-vue'
import logo from './assets/logo.svg'
import AudioPanel from './components/AudioPanel.vue'
import GraphicsPanel from './components/GraphicsPanel.vue'
import Monitor from './components/Monitor.vue'
import OutputSize from './components/OutputSize.vue'
import Properties from './components/Properties.vue'
import Rundown from './components/Rundown.vue'
import Split from './components/Split.vue'
import Stage from './components/Stage.vue'
import { layout, resetLayout } from './layout'
import { listenKeys, openOut, outBox, replay, take, typing } from './show'
import {
  S,
  black,
  cur,
  formatTime,
  isEdited,
  isLive,
  label,
  live,
  liveSince,
  now,
  openFile,
  previewCue,
  programCue,
  saveFile,
  toastMsg,
} from './store'

onMounted(() => listenKeys(document))

const time = computed(() => new Date(now.value).toLocaleTimeString('id-ID', { hour12: false }).replaceAll('.', ':'))
const takeText = computed(() => (!isLive.value ? 'TAKE' : isEdited.value ? 'UPDATE LIVE' : 'RE-TAKE'))
const status = computed(() => {
  if (black.value) return ['Blackout', 'bg-white text-black']
  if (!live.value) return ['Standby', 'bg-black/35']
  if (!outBox.value) return ['Output off', 'bg-warn text-black']
  return ['On air', 'bg-white text-live']
})

// Bawaan: area monitor setinggi gambar output yang paling lebar, jadi tidak ada ruang terbuang.
const monitorHeight = computed(() => {
  const wide = Math.max(layout.monitors ?? 0.5, 1 - (layout.monitors ?? 0.5))
  return `min(58%, calc(((100cqw - 6px) * ${wide} - 4px) * ${S.outH / S.outW} + 38px))`
})

const shortcuts = useTemplateRef('shortcuts')
const KEYS = {
  Space: 'TAKE cue di Preview ke Program',
  '↑ ↓': 'Pilih cue di Rundown',
  'PgDn PgUp': 'Langsung TAKE cue berikutnya atau sebelumnya (tombol clicker presentasi)',
  B: 'Blackout on/off',
  1: 'Play entrance music',
  2: 'Play exit music',
  0: 'Stop audio',
  Esc: 'Selesai mengetik, hotkey aktif lagi',
}
</script>

<template>
  <div class="flex min-h-screen flex-col gap-1.5 p-1.5 lg:h-screen">
    <header class="flex flex-wrap items-center gap-1.5">
      <img :src="logo" alt="Acaraku" class="mr-1 h-9" />
      <input
        v-model="S.title"
        aria-label="Nama event"
        title="Nama event"
        spellcheck="false"
        class="h-9 min-w-0 flex-[1_1_200px] rounded border border-transparent px-2 text-lg font-bold hover:border-line sm:max-w-sm"
      />
      <button class="btn" title="Buka show file (.acara)" @click="openFile"><IconFolderOpen />Open</button>
      <button class="btn" title="Simpan show file (.acara)" @click="saveFile"><IconDeviceFloppy />Save</button>
      <time class="mx-auto px-3 text-2xl font-semibold tabular-nums" title="Jam sekarang">{{ time }}</time>
      <button class="btn" :class="typing && 'text-warn'" title="Daftar hotkey" @click="shortcuts.showModal()">
        <IconKeyboard />{{ typing ? 'Hotkey off, tekan Esc' : 'Hotkey' }}
      </button>
      <button class="btn max-lg:hidden" title="Reset layout: kembalikan ukuran semua panel" aria-label="Reset layout" @click="resetLayout">
        <IconLayoutDashboard /><span class="max-xl:hidden">Reset layout</span>
      </button>
      <OutputSize />
      <button class="btn font-bold" :class="!outBox && 'bg-ink text-bg hover:bg-white'" @click="openOut">
        <IconDeviceProjector />{{ outBox ? 'Output aktif' : 'Open Output' }}
      </button>
    </header>

    <main class="min-h-0 flex-1 max-lg:flex max-lg:flex-col max-lg:gap-1.5">
      <Split id="rundown" label="Lebar panel Rundown" initial="310px" :min-a="230" :min-b="700">
        <template #a><Rundown class="max-lg:order-3" /></template>
        <template #b>
          <div class="size-full max-lg:contents lg:@container">
            <Split id="deck" label="Tinggi area monitor" vertical :initial="monitorHeight" :min-a="150" :min-b="240">
              <template #a>
                <Split id="monitors" label="Lebar Preview dan Program" keep :min-a="140" :min-b="140" class="max-lg:order-1">
                  <template #a>
                    <Monitor title="Preview" :name="cur && label(cur)" tally="bg-prev" :cue="previewCue" />
                  </template>
                  <template #b>
                    <Monitor
                      title="Program"
                      :name="live && label(live)"
                      :tally="live ? 'bg-live' : 'bg-raised'"
                      :cue="programCue"
                      program
                    >
                      <span v-if="live" class="font-semibold tabular-nums max-sm:hidden" title="Durasi tayang">
                        {{ formatTime(now - liveSince) }}
                      </span>
                      <span class="rounded-sm px-2 py-0.5 text-[13px] font-bold whitespace-nowrap" :class="status[1]">
                        {{ status[0] }}
                      </span>
                    </Monitor>
                  </template>
                </Split>
              </template>
              <template #b>
                <div class="flex h-full flex-col gap-1.5 max-lg:contents">
                  <div class="flex shrink-0 gap-1.5 bg-bg max-lg:sticky max-lg:top-0 max-lg:z-10 max-lg:order-2 max-lg:py-1">
                    <button
                      class="btn h-14 min-w-0 flex-1 gap-3 text-2xl font-extrabold"
                      :class="
                        isEdited
                          ? 'bg-warn text-black hover:bg-[#ffc45c]'
                          : 'bg-live text-white hover:bg-[#ea403c] disabled:hover:bg-live'
                      "
                      :disabled="!cur"
                      @click="take"
                    >
                      <IconPlayerPlayFilled />{{ takeText }}<kbd class="max-sm:hidden">Space</kbd>
                    </button>
                    <button class="btn h-14 sm:px-5" title="Ulangi animasi di Program" :disabled="!live" @click="replay">
                      <IconRefresh /><span class="max-sm:hidden">Replay</span>
                    </button>
                    <button
                      class="btn h-14 sm:px-5"
                      :class="black && 'bg-white text-black hover:bg-white'"
                      title="Hitamkan layar output"
                      :aria-pressed="black"
                      @click="black = !black"
                    >
                      <IconDeviceTvOff /><span class="max-sm:hidden">Blackout</span><kbd class="max-sm:hidden">B</kbd>
                    </button>
                  </div>
                  <div class="min-h-0 flex-1 max-lg:contents">
                    <Split id="properties" label="Lebar panel Properties" initial="46%" :min-a="240" :min-b="430">
                      <template #a><Properties class="max-lg:order-4" /></template>
                      <template #b>
                        <Split id="audio" label="Lebar panel Audio" initial="46%" :min-a="200" :min-b="220">
                          <template #a><AudioPanel class="max-lg:order-5" /></template>
                          <template #b><GraphicsPanel class="max-lg:order-6" /></template>
                        </Split>
                      </template>
                    </Split>
                  </div>
                </div>
              </template>
            </Split>
          </div>
        </template>
      </Split>
    </main>

    <div
      v-if="toastMsg"
      role="status"
      class="fixed bottom-5 left-1/2 z-20 flex w-max max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-md bg-ink px-3.5 py-2.5 font-medium text-bg shadow-lg shadow-black/50"
    >
      {{ toastMsg.text }}
      <button v-if="toastMsg.undo" class="btn text-ink" @click="(toastMsg.undo(), (toastMsg = null))">Undo</button>
    </div>

    <dialog
      ref="shortcuts"
      class="m-auto w-[min(520px,92vw)] rounded-lg border border-line bg-panel p-5 text-ink backdrop:bg-black/60"
    >
      <h2 class="mb-3 text-lg font-bold">Hotkey</h2>
      <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2.5">
        <template v-for="(text, key) in KEYS" :key="key">
          <dt><kbd class="bg-raised">{{ key }}</kbd></dt>
          <dd>{{ text }}</dd>
        </template>
      </dl>
      <form method="dialog" class="mt-4 flex justify-end"><button class="btn">Tutup</button></form>
    </dialog>

    <Teleport v-if="outBox" :to="outBox">
      <Stage :cue="programCue" program audible />
    </Teleport>
  </div>
</template>
