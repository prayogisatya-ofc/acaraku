<script setup>
// Panggung seukuran canvas yang diskalakan ke wadahnya. Dipakai untuk kedua monitor dan jendela proyektor.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { customFonts, loadCustom } from '../fonts'
import { M, S, black, canvas } from '../store'
import LogoSting from './LogoSting.vue'
import SceneLayer from './SceneLayer.vue'

const props = defineProps({ cue: Object, program: Boolean, audible: Boolean })

/* ---------- lapisan tampilan ---------- */
const layers = shallowRef([]) // yang terakhir adalah yang tampil, sebelumnya sedang keluar
const sting = shallowRef(null)
let key = 0
let timer
function put(scene, trans = 'cut', anim = true) {
  const top = { key: ++key, scene, trans, anim }
  clearTimeout(timer)
  layers.value = trans === 'cut' ? [top] : [...layers.value.slice(-1), top]
  if (trans !== 'cut') timer = setTimeout(() => (layers.value = [top]), 1000)
}
function show(cue) {
  sting.value = null
  if (!cue || cue.fresh) layers.value = []
  if (!cue) return
  if (cue.trans === 'logo') sting.value = { key: ++key, swap: () => put(cue.scene, 'cut', cue.anim) }
  else put(cue.scene, cue.trans, cue.anim)
}
if (props.cue) put(props.cue.scene)
watch(() => props.cue, show)

/* ---------- ukuran dan tema ---------- */
const box = useTemplateRef('box')
const size = ref([0, 0])
const transform = computed(() => {
  const [bw, bh] = size.value
  const { w, h } = canvas.value
  const k = Math.min(bw / w, bh / h)
  return `translate(${(bw - w * k) / 2}px,${(bh - h * k) / 2}px) scale(${k})`
})
let observer
onMounted(() => {
  const fit = () => (size.value = [box.value.clientWidth, box.value.clientHeight])
  fit()
  observer = new box.value.ownerDocument.defaultView.ResizeObserver(fit)
  observer.observe(box.value)
})
onBeforeUnmount(() => {
  observer.disconnect()
  clearTimeout(timer)
})

watch(customFonts, () => loadCustom(box.value.ownerDocument), { flush: 'post' })
onMounted(() => loadCustom(box.value.ownerDocument))

const theme = computed(() => {
  const n = parseInt(S.accent.slice(1), 16)
  const bright = (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 140
  return { '--w': canvas.value.w + 'px', '--h': canvas.value.h + 'px', '--base': S.base, '--accent': S.accent, '--onaccent': bright ? '#14161a' : '#fff' }
})
const logoLeft = computed(() => {
  const s = layers.value.at(-1)?.scene
  return !canvas.value.portrait && s?.type === 'orang' && s.pos === 'kanan'
})

const runEl = useTemplateRef('runEl')
watch(
  [runEl, canvas, () => S.runText],
  () => runEl.value?.style.setProperty('--dur', Math.round((canvas.value.w + runEl.value.offsetWidth) / 170) + 's'),
  { flush: 'post' },
)
</script>

<template>
  <div ref="box" class="stage-box">
    <div class="stage" :class="{ portrait: canvas.portrait }" :style="{ ...theme, transform }">
      <SceneLayer
        v-for="(l, i) in layers"
        :key="l.key"
        :scene="l.scene"
        :trans="l.trans"
        :anim="l.anim"
        :audible="audible && i === layers.length - 1"
      />
      <img v-if="S.logoOn && M.has(S.logo)" class="logo" :class="{ l: logoLeft }" :src="M.get(S.logo).url" alt="" />
      <div v-if="S.runOn && S.runText.trim()" class="run">
        <span ref="runEl">{{ S.runText.trim().replace(/\s*\n\s*/g, ' • ') }}</span>
      </div>
      <LogoSting v-if="sting" :key="sting.key" :audible @swap="sting.swap" @done="sting = null" />
      <div class="black" :class="{ on: program && black }" />
    </div>
  </div>
</template>
