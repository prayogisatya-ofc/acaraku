<script setup>
import { IconPlayerPlayFilled, IconPlayerStopFilled, IconVolume } from '@tabler/icons-vue'
import { SLOTS, playSlot, playing, stopMusic } from '../audio'
import { S } from '../store'
import MusicSelect from './MusicSelect.vue'
import NumberField from './NumberField.vue'

const HOTKEY = { musIn: 1, musOut: 2 }
</script>

<template>
  <section class="panel">
    <h2 class="panel-head">
      Audio<span v-if="playing" class="ml-auto truncate text-[13px] font-medium text-ctl">Playing: {{ playing }}</span>
    </h2>
    <div class="panel-body grid content-start gap-3">
      <div v-for="(text, slot) in SLOTS" :key="slot">
        <span class="label">{{ text }}</span>
        <div class="flex gap-1.5">
          <button class="btn" :aria-label="'Play ' + text" :title="'Play ' + text" @click="playSlot(slot)">
            <IconPlayerPlayFilled /><kbd>{{ HOTKEY[slot] }}</kbd>
          </button>
          <MusicSelect v-model="S[slot]" :options="{ '': 'No music' }" :aria-label="text" />
        </div>
      </div>
      <button class="btn h-11" :class="playing && 'bg-ink text-bg hover:bg-white'" :disabled="!playing" @click="stopMusic()">
        <IconPlayerStopFilled />Stop audio<kbd :class="playing && 'bg-black/15'">0</kbd>
      </button>
      <label>
        <span class="label flex justify-between">Master volume<b class="text-ink tabular-nums">{{ S.vol }}%</b></span>
        <span class="flex h-9 items-center gap-2">
          <IconVolume class="icon" /><input v-model.number="S.vol" type="range" min="0" max="100" class="min-w-0 flex-1" />
        </span>
      </label>
      <label class="flex items-center gap-2">
        <span class="mr-auto text-mute">Fade out setelah</span>
        <NumberField v-model="S.musLen" :min="3" :max="600" />detik
      </label>
    </div>
  </section>
</template>
