<script setup>
import { S } from '../store'
import Stage from './Stage.vue'

defineProps({ title: String, name: String, tally: String, cue: Object, program: Boolean })
</script>

<template>
  <section class="panel" :class="tally">
    <h2 class="flex h-9 shrink-0 items-center gap-3 px-3 text-white">
      <b class="text-[15px]">{{ title }}</b>
      <span class="min-w-0 flex-1 truncate">{{ name }}</span>
      <slot />
    </h2>
    <div class="grid min-h-0 flex-1 place-items-center overflow-hidden bg-black lg:m-0.5 lg:mt-0 lg:[container-type:size]">
      <div
        class="relative w-full overflow-hidden lg:w-[min(100cqw,calc(100cqh*var(--ratio)))]"
        :style="{ '--ratio': S.outW / S.outH, aspectRatio: 'var(--ratio)' }"
      >
        <Stage :cue :program />
      </div>
    </div>
  </section>
</template>
