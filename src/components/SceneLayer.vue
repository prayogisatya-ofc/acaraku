<script setup>
import { computed, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { family } from '../fonts'
import { M, canvas, formatTime, now } from '../store'
import StageMedia from './StageMedia.vue'

const props = defineProps({ scene: Object, trans: String, anim: Boolean, audible: Boolean })
const s = computed(() => props.scene)

const BEAMS = [[8, -34, -6], [30, -16, 14], [52, -22, 12], [74, 8, 32]]
const beam = ([left, a, b], i) => ({ left: left + '%', '--a': a + 'deg', '--b': b + 'deg', animationDelay: `-${i * 3}s` })

const clock = computed(() => formatTime(s.value.end ? s.value.end - now.value + 999 : s.value.minutes * 60000))

const textStyle = (part) => {
  const font = s.value[part + 'Font']
  return { color: s.value[part + 'Color'] || null, fontFamily: font ? family(font) : null, letterSpacing: font ? 0 : null }
}

// Terapkan ukuran pilihan operator, lalu kecilkan sampai muat: nama yang panjang lebih dulu, baru semuanya.
// Kalau teks lain sengaja dibesarkan, semua mengecil bersama supaya proporsinya tetap.
const root = useTemplateRef('root')
const txt = useTemplateRef('txt')
function fit() {
  const t = txt.value
  if (!t) return
  const view = t.ownerDocument.defaultView
  const els = [...t.children]
  const sizes = els.map((e) => {
    e.style.fontSize = ''
    e.style.overflowWrap = 'normal' // kecilkan dulu sebelum terpaksa memotong kata
    return (parseFloat(view.getComputedStyle(e).fontSize) * s.value[e.dataset.part + 'Size']) / 100
  })
  const apply = (k) => els.forEach((e, i) => (e.style.fontSize = sizes[i] * k + 'px'))
  const over = () =>
    els.some((e) => e.scrollWidth > e.clientWidth + 1) ||
    els.reduce((sum, e) => sum + e.offsetHeight, 0) > t.clientHeight - 90
  apply(1)
  const n = els.findIndex((e) => e.dataset.part === 'name')
  const maxLines = Math.max(3, s.value.name.split('\n').length) * 1.07
  const nameFirst = n >= 0 && s.value.kickerSize <= 100 && s.value.roleSize <= 100
  while (nameFirst && sizes[n] > 44 && (over() || els[n].offsetHeight > sizes[n] * maxLines)) {
    sizes[n] -= 4
    apply(1)
  }
  for (let k = 0.95; k > 0.2 && over(); k -= 0.05) apply(k)
  els.forEach((e) => (e.style.overflowWrap = ''))
}
let fonts
onMounted(() => {
  fit()
  fonts = root.value.ownerDocument.fonts
  fonts.addEventListener('loadingdone', fit)
})
onBeforeUnmount(() => fonts.removeEventListener('loadingdone', fit))
watch(() => [JSON.stringify(s.value), canvas.value], fit, { flush: 'post' })
</script>

<template>
  <div
    ref="root"
    class="layer"
    :class="[`t-${s.type}`, s.type === 'orang' && s.pos, anim && 'go', `a-${s.anim}`, `in-${trans}`]"
    :style="s.type === 'media' && { background: '#000' }"
  >
    <template v-if="s.type === 'media'">
      <StageMedia
        v-if="M.has(s.media)"
        :id="s.media"
        class="full"
        :class="s.fit"
        :loop="s.loop"
        :sound="audible && s.sound"
      />
      <div v-else-if="!audible" class="txt" style="left: 160px; right: 160px; text-align: center">
        <div class="role">Pilih gambar atau video di panel Properties</div>
      </div>
    </template>
    <template v-else>
      <div class="bg">
        <template v-if="s.bg === 'media' && M.has(s.bgMedia)">
          <StageMedia :id="s.bgMedia" loop />
          <div class="shade" :style="{ opacity: s.shade / 100 }" />
        </template>
        <div v-else-if="s.bg === 'sorot'" class="sorot">
          <i v-for="(b, i) in BEAMS" :key="i" :style="beam(b, i)" />
        </div>
        <div v-else-if="s.bg === 'kawung' || s.bg === 'sinar'" :class="s.bg" />
      </div>
      <div v-if="s.type === 'orang'" class="photo" :class="s.frame">
        <StageMedia v-if="M.has(s.photo)" :id="s.photo" loop />
        <div v-else>
          <svg viewBox="0 0 74 90" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
            <g fill="#000" opacity=".22">
              <circle cx="37" cy="36" r="15" />
              <path d="M7 92c0-22 12-34 30-34s30 12 30 34z" />
            </g>
          </svg>
        </div>
      </div>
      <div ref="txt" class="txt">
        <div v-if="s.kicker" class="kicker" data-part="kicker" :style="textStyle('kicker')">{{ s.kicker }}</div>
        <div v-if="s.type === 'mundur'" class="clock" data-part="clock" :style="textStyle('clock')">{{ clock }}</div>
        <template v-else>
          <div v-if="s.name" class="name" data-part="name" :style="textStyle('name')">{{ s.name }}</div>
          <div v-if="s.role" class="role" data-part="role" :style="textStyle('role')">{{ s.role }}</div>
        </template>
      </div>
    </template>
  </div>
</template>
